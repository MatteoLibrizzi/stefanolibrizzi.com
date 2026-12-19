import type { BayesianABRequest, BayesianABResponse, DensityPoint } from "../api/types";

export type PopulationId = "bimodal" | "right_skewed" | "uniform" | "exponential";

export interface PopulationSpec {
  id: PopulationId
  name: string
  formula: string
  mean: number
  std: number
  domain: [number, number]
  sampleOne: () => number
  densityAt: (x: number) => number
}

function boxMullerNormal(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

export function normalPdf(x: number, mean: number, std: number): number {
  if (std <= 1e-9) return 0;
  const z = (x - mean) / std;
  return Math.exp(-0.5 * z * z) / (std * Math.sqrt(2 * Math.PI));
}

export const POPULATIONS: Record<PopulationId, PopulationSpec> = {
  bimodal: {
    id: "bimodal",
    name: "Bimodal Gaussian Mixture",
    formula: "0.5 N(-1.6, 0.55²) + 0.5 N(1.6, 0.55²)",
    mean: 0,
    std: Math.sqrt(1.6 * 1.6 + 0.55 * 0.55),
    domain: [-3.6, 3.6],
    sampleOne: () => (Math.random() < 0.5 ? -1.6 : 1.6) + 0.55 * boxMullerNormal(),
    densityAt: (x: number) => 0.5 * normalPdf(x, -1.6, 0.55) + 0.5 * normalPdf(x, 1.6, 0.55),
  },
  right_skewed: {
    id: "right_skewed",
    name: "Right-Skewed Gamma(k=2, θ=1)",
    formula: "f(x) = x · exp(-x), x > 0",
    mean: 2.0,
    std: Math.SQRT2,
    domain: [0, 7.5],
    sampleOne: () => -Math.log(1 - Math.random()) - Math.log(1 - Math.random()),
    densityAt: (x: number) => (x <= 0 ? 0 : x * Math.exp(-x)),
  },
  exponential: {
    id: "exponential",
    name: "Exponential(λ=1)",
    formula: "f(x) = exp(-x), x ≥ 0",
    mean: 1.0,
    std: 1.0,
    domain: [0, 6.0],
    sampleOne: () => -Math.log(1 - Math.random()),
    densityAt: (x: number) => (x < 0 ? 0 : Math.exp(-x)),
  },
  uniform: {
    id: "uniform",
    name: "Continuous Uniform(-2, 2)",
    formula: "f(x) = 1/4 on [-2, 2]",
    mean: 0,
    std: 4 / Math.sqrt(12),
    domain: [-2.6, 2.6],
    sampleOne: () => -2 + 4 * Math.random(),
    densityAt: (x: number) => (x >= -2 && x <= 2 ? 0.25 : 0),
  },
};

function logGamma(z: number): number {
  const coeffs = [
    676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406,
    12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
  }
  let x = 0.9999999999998099;
  const shifted = z - 1;
  for (let i = 0; i < coeffs.length; i += 1) {
    x += coeffs[i] / (shifted + i + 1);
  }
  const t = shifted + coeffs.length - 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (shifted + 0.5) * Math.log(t) - t + Math.log(x);
}

export function betaPdf(x: number, alpha: number, beta: number): number {
  if (x <= 0 || x >= 1) return 0;
  const logNorm = logGamma(alpha + beta) - logGamma(alpha) - logGamma(beta);
  return Math.exp(logNorm + (alpha - 1) * Math.log(x) + (beta - 1) * Math.log(1 - x));
}

function sampleGamma(shape: number): number {
  if (shape < 1) {
    return sampleGamma(shape + 1) * Math.pow(Math.random(), 1 / shape);
  }
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x = 0;
    let v = 0;
    do {
      x = boxMullerNormal();
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = Math.random();
    if (u < 1 - 0.0331 * x * x * x * x) return d * v;
    if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}

function sampleBeta(alpha: number, beta: number): number {
  const ga = sampleGamma(alpha);
  const gb = sampleGamma(beta);
  return ga / (ga + gb);
}

function quantile(sorted: number[], q: number): number {
  const pos = q * (sorted.length - 1);
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] * (1 - (pos - lo)) + sorted[hi] * (pos - lo);
}

export function evaluateLocalBayesianAB(req: BayesianABRequest): BayesianABResponse {
  const alphaA = req.prior_alpha + req.successes_a;
  const betaA = req.prior_beta + (req.trials_a - req.successes_a);
  const alphaB = req.prior_alpha + req.successes_b;
  const betaB = req.prior_beta + (req.trials_b - req.successes_b);
  const draws = req.draws ?? 8000;

  const drawsA: number[] = [];
  const drawsB: number[] = [];
  const diffs: number[] = [];
  let winsB = 0;
  let liftSum = 0;
  let liftCount = 0;
  let lossSum = 0;

  for (let i = 0; i < draws; i += 1) {
    const a = sampleBeta(alphaA, betaA);
    const b = sampleBeta(alphaB, betaB);
    drawsA.push(a);
    drawsB.push(b);
    const diff = b - a;
    diffs.push(diff);
    if (diff > 0) winsB += 1;
    else lossSum += -diff;
    if (a > 1e-9) {
      liftSum += diff / a;
      liftCount += 1;
    }
  }

  drawsA.sort((x, y) => x - y);
  drawsB.sort((x, y) => x - y);
  diffs.sort((x, y) => x - y);

  let gridMin = Math.max(0.001, Math.min(drawsA[0], drawsB[0]) * 0.55);
  let gridMax = Math.min(0.999, Math.max(drawsA[drawsA.length - 1], drawsB[drawsB.length - 1]) * 1.25 + 0.03);
  if (gridMax - gridMin < 0.08) {
    const mid = 0.5 * (gridMin + gridMax);
    gridMin = Math.max(0.001, mid - 0.05);
    gridMax = Math.min(0.999, mid + 0.05);
  }

  const steps = 120;
  const step = (gridMax - gridMin) / (steps - 1);
  const density_grid: DensityPoint[] = [];
  for (let i = 0; i < steps; i += 1) {
    const x = gridMin + i * step;
    density_grid.push({
      x: Number(x.toFixed(5)),
      prior: Number(betaPdf(x, req.prior_alpha, req.prior_beta).toFixed(4)),
      posterior_a: Number(betaPdf(x, alphaA, betaA).toFixed(4)),
      posterior_b: Number(betaPdf(x, alphaB, betaB).toFixed(4)),
    });
  }

  return {
    prob_b_beats_a: Number((winsB / draws).toFixed(5)),
    expected_relative_lift: liftCount > 0 ? Number((liftSum / liftCount).toFixed(5)) : 0,
    expected_loss_choosing_b: Number((lossSum / draws).toFixed(6)),
    diff_ci_low: Number(quantile(diffs, 0.025).toFixed(5)),
    diff_ci_high: Number(quantile(diffs, 0.975).toFixed(5)),
    variant_a: {
      alpha: alphaA,
      beta: betaA,
      mean: Number((alphaA / (alphaA + betaA)).toFixed(5)),
      ci_low: Number(quantile(drawsA, 0.025).toFixed(5)),
      ci_high: Number(quantile(drawsA, 0.975).toFixed(5)),
    },
    variant_b: {
      alpha: alphaB,
      beta: betaB,
      mean: Number((alphaB / (alphaB + betaB)).toFixed(5)),
      ci_low: Number(quantile(drawsB, 0.025).toFixed(5)),
      ci_high: Number(quantile(drawsB, 0.975).toFixed(5)),
    },
    density_grid,
  };
}
