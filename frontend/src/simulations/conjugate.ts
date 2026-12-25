import { logGamma } from "./distributions";

export interface SampleSummary {
  n: number
  mean: number
  sd: number
}

export interface NormalParams {
  mean: number
  sd: number
}

export interface NigParams {
  mu: number
  kappa: number
  alpha: number
  beta: number
}

export interface ContourPoint {
  mu: number
  variance: number
}

export function updateNormalNormal(prior: NormalParams, knownSigma: number, n: number, sampleMean: number): NormalParams {
  const priorPrecision = 1 / (prior.sd * prior.sd);
  const dataPrecision = n / (knownSigma * knownSigma);
  const precision = priorPrecision + dataPrecision;
  return {
    mean: (priorPrecision * prior.mean + dataPrecision * sampleMean) / precision,
    sd: Math.sqrt(1 / precision),
  };
}

export function updateNig(prior: NigParams, data: SampleSummary): NigParams {
  const kappa = prior.kappa + data.n;
  const sumOfSquares = Math.max(0, data.n - 1) * data.sd * data.sd;
  const shift = data.mean - prior.mu;
  return {
    mu: (prior.kappa * prior.mu + data.n * data.mean) / kappa,
    kappa,
    alpha: prior.alpha + data.n / 2,
    beta: prior.beta + 0.5 * sumOfSquares + (prior.kappa * data.n * shift * shift) / (2 * kappa),
  };
}

export function studentTPdf(x: number, df: number, location: number, scale: number): number {
  const z = (x - location) / scale;
  const logNorm = logGamma((df + 1) / 2) - logGamma(df / 2) - 0.5 * Math.log(df * Math.PI) - Math.log(scale);
  return Math.exp(logNorm - ((df + 1) / 2) * Math.log1p((z * z) / df));
}

export function inverseGammaPdf(x: number, alpha: number, beta: number): number {
  if (x <= 0) return 0;
  return Math.exp(alpha * Math.log(beta) - logGamma(alpha) - (alpha + 1) * Math.log(x) - beta / x);
}

// Marginally, mu follows a Student t with 2 * alpha degrees of freedom.
export function nigMarginalMuPdf(mu: number, p: NigParams): number {
  return studentTPdf(mu, 2 * p.alpha, p.mu, Math.sqrt(p.beta / (p.alpha * p.kappa)));
}

function interpolatedQuantiles(from: number, to: number, density: (t: number) => number, probs: number[]): number[] {
  const steps = 4000;
  const h = (to - from) / steps;
  const cumulative = [0];
  let previous = density(from);
  for (let i = 1; i <= steps; i += 1) {
    const current = density(from + i * h);
    cumulative.push(cumulative[i - 1] + 0.5 * h * (previous + current));
    previous = current;
  }
  const total = cumulative[steps];
  return probs.map((prob) => {
    const target = prob * total;
    const i = Math.max(1, cumulative.findIndex((c) => c >= target));
    const width = cumulative[i] - cumulative[i - 1];
    return from + (i - 1 + (width > 0 ? (target - cumulative[i - 1]) / width : 0)) * h;
  });
}

export function nigMuInterval(p: NigParams): [number, number] {
  const scale = Math.sqrt(p.beta / (p.alpha * p.kappa));
  // The sinh substitution resolves both the centre and the heavy tails.
  const [upper] = interpolatedQuantiles(-14, 14, (s) => studentTPdf(Math.sinh(s), 2 * p.alpha, 0, 1) * Math.cosh(s), [0.975]);
  const half = Math.sinh(upper) * scale;
  return [p.mu - half, p.mu + half];
}

export function nigVarianceInterval(p: NigParams): [number, number] {
  const center = -Math.log(p.alpha);
  const [lo, hi] = interpolatedQuantiles(
    center - 6,
    center + 14,
    (t) => inverseGammaPdf(Math.exp(t), p.alpha, 1) * Math.exp(t),
    [0.025, 0.975],
  );
  return [Math.exp(lo) * p.beta, Math.exp(hi) * p.beta];
}

// Drop in log joint density from its mode, invariant to mu, kappa, and beta after rescaling.
export function nigLogDrop(mu: number, variance: number, p: NigParams): number {
  if (variance <= 0) return Infinity;
  const a = p.alpha + 1.5;
  const u = variance / p.beta;
  const quadratic = (p.kappa * (mu - p.mu) * (mu - p.mu)) / (2 * variance);
  return a * Math.log(u) + 1 / u + quadratic + a * Math.log(a) - a;
}

function erf(x: number): number {
  const t = 1 / (1 + 0.3275911 * x);
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return 1 - poly * Math.exp(-x * x);
}

// Finds the log-density drop whose superlevel set holds the requested joint probability mass.
export function nigRegionDrops(alpha: number, masses: number[]): number[] {
  const unit: NigParams = { mu: 0, kappa: 1, alpha, beta: 1 };
  const center = -Math.log(alpha);
  const steps = 1200;
  const h = 14 / steps;
  const nodes = Array.from({ length: steps + 1 }, (_, i) => {
    const u = Math.exp(center - 4 + i * h);
    return { weight: inverseGammaPdf(u, alpha, 1) * u * h, drop: nigLogDrop(0, u, unit) };
  });
  const massWithin = (drop: number) =>
    nodes.reduce((acc, node) => (node.drop < drop ? acc + node.weight * erf(Math.sqrt(drop - node.drop)) : acc), 0);

  return masses.map((mass) => {
    let lo = 0;
    let hi = 40;
    for (let i = 0; i < 40; i += 1) {
      const mid = (lo + hi) / 2;
      if (massWithin(mid) < mass) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  });
}

export function nigContour(p: NigParams, drop: number): ContourPoint[] {
  const mode = p.beta / (p.alpha + 1.5);
  const edge = (direction: 1 | -1) => {
    let inside = 0;
    let outside = 1;
    while (nigLogDrop(p.mu, mode * Math.exp(direction * outside), p) < drop) outside *= 2;
    for (let i = 0; i < 50; i += 1) {
      const mid = (inside + outside) / 2;
      if (nigLogDrop(p.mu, mode * Math.exp(direction * mid), p) < drop) inside = mid;
      else outside = mid;
    }
    return Math.log(mode) + direction * inside;
  };
  const low = edge(-1);
  const high = edge(1);
  const steps = 90;
  const right: ContourPoint[] = [];
  for (let i = 0; i <= steps; i += 1) {
    // Cosine spacing keeps the contour smooth where it closes at the top and bottom.
    const variance = Math.exp(low + ((high - low) * (1 - Math.cos((Math.PI * i) / steps))) / 2);
    const slack = Math.max(0, drop - nigLogDrop(p.mu, variance, p));
    right.push({ mu: p.mu + Math.sqrt((2 * variance * slack) / p.kappa), variance });
  }
  const left = right.map((pt) => ({ mu: 2 * p.mu - pt.mu, variance: pt.variance })).reverse();
  return [...right, ...left];
}
