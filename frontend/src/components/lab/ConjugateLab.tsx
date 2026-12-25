import { useId, useMemo, useState, type PointerEvent } from "react";
import {
  inverseGammaPdf,
  nigContour,
  nigLogDrop,
  nigMarginalMuPdf,
  nigMuInterval,
  nigRegionDrops,
  nigVarianceInterval,
  updateNig,
  updateNormalNormal,
  type ContourPoint,
  type NigParams,
} from "../../simulations/conjugate";
import { normalPdf } from "../../simulations/distributions";

type Model = "normal-normal" | "nig";
type NigView = "joint" | "mu" | "variance";

interface Curve {
  label: string
  symbol: string
  color: string
  dashed?: boolean
  filled?: boolean
  density: (x: number) => number
}

const MU_DOMAIN: [number, number] = [-6, 6];
const REGION_MASSES = [0.95, 0.8, 0.5];
const PRIOR_COLOR = "var(--accent-emerald)";
const DATA_COLOR = "var(--accent-cyan)";
const POSTERIOR_COLOR = "var(--accent-amber)";

const W = 680;
const H = 300;
const PAD = { left: 40, right: 18, top: 16, bottom: 36 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;
const AXIS_TEXT = "fill-[var(--text-muted)] font-mono-tabular text-[13px] sm:text-[11px]";

const DEFAULTS = { mu0: -2, tau0: 1.5, sigma: 2, kappa0: 2, alpha0: 3, beta0: 4, n: 8, mean: 1.5, sd: 1.5 };

const fmtInterval = ([lo, hi]: [number, number]) => `[${lo.toFixed(2)}, ${hi.toFixed(2)}]`;

function usePlotPointer(xDomain: [number, number], yMax: number) {
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - box.left) / box.width) * W;
    const py = ((event.clientY - box.top) / box.height) * H;
    const fx = Math.min(1, Math.max(0, (px - PAD.left) / PLOT_W));
    const fy = Math.min(1, Math.max(0, (PAD.top + PLOT_H - py) / PLOT_H));
    setPoint({ x: xDomain[0] + fx * (xDomain[1] - xDomain[0]), y: fy * yMax });
  };
  return { point, handlers: { onPointerMove, onPointerDown: onPointerMove, onPointerLeave: () => setPoint(null) } };
}

function ReadoutBar({ children }: { children: string }) {
  return <p className="mt-2 min-h-9 font-mono-tabular text-[11px] text-[var(--text-secondary)]">{children}</p>;
}

function CurveChart({
  curves,
  domain,
  axisLabel,
  symbol,
}: {
  curves: Curve[]
  domain: [number, number]
  axisLabel: string
  symbol: string
}) {
  const [min, max] = domain;
  const sampled = curves.map((curve) =>
    Array.from({ length: 401 }, (_, i) => {
      const x = min + (i / 400) * (max - min);
      return { x, y: curve.density(x) };
    }),
  );
  const yMax = Math.max(1e-6, ...sampled.flat().map((p) => p.y)) * 1.1;
  const { point, handlers } = usePlotPointer(domain, yMax);
  const sx = (x: number) => PAD.left + ((x - min) / (max - min)) * PLOT_W;
  const sy = (y: number) => PAD.top + PLOT_H - (y / yMax) * PLOT_H;
  const base = PAD.top + PLOT_H;

  return (
    <>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Densities over ${axisLabel}: ${curves.map((c) => c.label).join(", ")}`}
        className="w-full h-auto cursor-crosshair"
        style={{ touchAction: "pan-y" }}
        {...handlers}
      >
        <line x1={PAD.left} y1={base} x2={W - PAD.right} y2={base} stroke="currentColor" strokeOpacity={0.22} />
        {curves.map((curve, idx) => {
          const line = sampled[idx].map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(" ");
          return (
            <g key={curve.label}>
              {curve.filled && <path d={`${line} L${sx(max)},${base} L${sx(min)},${base} Z`} fill={curve.color} fillOpacity={0.16} />}
              <path
                d={line}
                fill="none"
                stroke={curve.color}
                strokeWidth={curve.filled ? 2.6 : 1.8}
                strokeDasharray={curve.dashed ? "4 4" : undefined}
              />
            </g>
          );
        })}
        {point && (
          <g pointerEvents="none">
            <line x1={sx(point.x)} y1={PAD.top} x2={sx(point.x)} y2={base} stroke="currentColor" strokeOpacity={0.35} />
            {curves.map((curve) => (
              <circle key={curve.label} cx={sx(point.x)} cy={sy(curve.density(point.x))} r={4} fill={curve.color} />
            ))}
          </g>
        )}
        <text x={PAD.left} y={H - 8} className={AXIS_TEXT}>{min.toFixed(1)}</text>
        <text x={PAD.left + PLOT_W / 2} y={H - 8} textAnchor="middle" className={AXIS_TEXT}>{axisLabel}</text>
        <text x={W - PAD.right} y={H - 8} textAnchor="end" className={AXIS_TEXT}>{max.toFixed(1)}</text>
      </svg>
      <ReadoutBar>
        {point
          ? `${symbol} = ${point.x.toFixed(2)} · ${curves.map((c) => `${c.symbol} ${c.density(point.x).toFixed(3)}`).join(" · ")}`
          : "Hover or tap the chart to read the densities."}
      </ReadoutBar>
    </>
  );
}

function JointChart({ prior, posterior }: { prior: NigParams; posterior: NigParams }) {
  const clipId = useId();
  const priorDrops = useMemo(() => nigRegionDrops(prior.alpha, REGION_MASSES), [prior.alpha]);
  const posteriorDrops = useMemo(() => nigRegionDrops(posterior.alpha, REGION_MASSES), [posterior.alpha]);
  const priorContours = priorDrops.map((drop) => nigContour(prior, drop));
  const posteriorContours = posteriorDrops.map((drop) => nigContour(posterior, drop));
  const top = (contour: ContourPoint[]) => Math.max(...contour.map((p) => p.variance));
  const yMax = Math.max(top(posteriorContours[0]) * 1.15, Math.min(top(priorContours[1]) * 1.1, top(posteriorContours[0]) * 2.5));

  const { point, handlers } = usePlotPointer(MU_DOMAIN, yMax);
  const [min, max] = MU_DOMAIN;
  const sx = (x: number) => PAD.left + ((x - min) / (max - min)) * PLOT_W;
  const sy = (y: number) => PAD.top + PLOT_H - (y / yMax) * PLOT_H;
  const path = (contour: ContourPoint[]) =>
    `${contour.map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.mu).toFixed(1)},${sy(p.variance).toFixed(1)}`).join(" ")} Z`;

  const regionAt = (p: NigParams, drops: number[]) => {
    if (!point) return "";
    const drop = nigLogDrop(point.x, point.y, p);
    const inside = REGION_MASSES.filter((_, i) => drop <= drops[i]);
    return inside.length > 0 ? `inside ${Math.min(...inside) * 100}% region` : "outside 95% region";
  };

  return (
    <>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Prior and posterior joint density contours for mean and variance at 50, 80, and 95 percent"
        className="w-full h-auto cursor-crosshair"
        style={{ touchAction: "pan-y" }}
        {...handlers}
      >
        <clipPath id={clipId}>
          <rect x={PAD.left} y={PAD.top} width={PLOT_W} height={PLOT_H} />
        </clipPath>
        <path
          d={`M${PAD.left},${PAD.top} V${PAD.top + PLOT_H} H${W - PAD.right}`}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.22}
        />
        <g clipPath={`url(#${clipId})`}>
          {priorContours.map((contour, i) => (
            <path key={REGION_MASSES[i]} d={path(contour)} fill="none" stroke={PRIOR_COLOR} strokeWidth={1.5} strokeDasharray="4 4" />
          ))}
          {posteriorContours.map((contour, i) => (
            <path key={REGION_MASSES[i]} d={path(contour)} fill={POSTERIOR_COLOR} fillOpacity={0.16} stroke={POSTERIOR_COLOR} strokeWidth={1.8} />
          ))}
          {point && (
            <g pointerEvents="none" stroke="currentColor" strokeOpacity={0.35}>
              <line x1={sx(point.x)} y1={PAD.top} x2={sx(point.x)} y2={PAD.top + PLOT_H} />
              <line x1={PAD.left} y1={sy(point.y)} x2={W - PAD.right} y2={sy(point.y)} />
            </g>
          )}
        </g>
        <text x={PAD.left - 6} y={PAD.top + 10} textAnchor="end" className={AXIS_TEXT}>{yMax.toFixed(1)}</text>
        <text x={PAD.left - 6} y={PAD.top + PLOT_H / 2} textAnchor="end" className={AXIS_TEXT}>σ²</text>
        <text x={PAD.left - 6} y={PAD.top + PLOT_H} textAnchor="end" className={AXIS_TEXT}>0</text>
        <text x={PAD.left} y={H - 8} className={AXIS_TEXT}>{min.toFixed(1)}</text>
        <text x={PAD.left + PLOT_W / 2} y={H - 8} textAnchor="middle" className={AXIS_TEXT}>Mean μ</text>
        <text x={W - PAD.right} y={H - 8} textAnchor="end" className={AXIS_TEXT}>{max.toFixed(1)}</text>
      </svg>
      <ReadoutBar>
        {point
          ? `μ = ${point.x.toFixed(2)}, σ² = ${point.y.toFixed(2)} · Posterior: ${regionAt(posterior, posteriorDrops)} · Prior: ${regionAt(prior, priorDrops)}`
          : "Contours hold 50%, 80%, and 95% of the joint probability. Hover or tap to inspect a point."}
      </ReadoutBar>
    </>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  accent,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  accent: string
  onChange: (value: number) => void
}) {
  return (
    <label className="block text-xs text-[var(--text-secondary)]">
      {label} = <span className="font-mono-tabular font-semibold">{value}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`w-full cursor-pointer ${accent}`}
      />
    </label>
  );
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={`min-h-10 rounded-xl border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
            value === option.id
              ? "border-amber-500/70 bg-amber-500/15 text-[var(--text-primary)]"
              : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-amber-500/50 hover:text-[var(--text-primary)]"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function ConjugateLab() {
  const [model, setModel] = useState<Model>("normal-normal");
  const [view, setView] = useState<NigView>("joint");
  const [params, setParams] = useState(DEFAULTS);
  const set = (key: keyof typeof DEFAULTS) => (value: number) => setParams((prev) => ({ ...prev, [key]: value }));

  const isNig = model === "nig";
  const { mu0, tau0, sigma, kappa0, alpha0, beta0, n, mean, sd } = params;

  const nnPrior = { mean: mu0, sd: tau0 };
  const nnPosterior = updateNormalNormal(nnPrior, sigma, n, mean);
  const priorWeight = (nnPosterior.sd / tau0) ** 2;

  const nigPrior: NigParams = { mu: mu0, kappa: kappa0, alpha: alpha0, beta: beta0 };
  const nigPosterior = updateNig(nigPrior, { n, mean, sd });
  const muInterval = nigMuInterval(nigPosterior);
  const varianceInterval = nigVarianceInterval(nigPosterior);

  const priorCurve = { label: "Prior", symbol: "prior", color: PRIOR_COLOR, dashed: true };
  const posteriorCurve = { label: "Posterior", symbol: "posterior", color: POSTERIOR_COLOR, filled: true };

  const nnCurves: Curve[] = [
    { ...priorCurve, density: (x) => normalPdf(x, mu0, tau0) },
    ...(n > 0
      ? [{ label: "Likelihood (scaled)", symbol: "likelihood", color: DATA_COLOR, density: (x: number) => normalPdf(x, mean, sigma / Math.sqrt(n)) }]
      : []),
    { ...posteriorCurve, density: (x) => normalPdf(x, nnPosterior.mean, nnPosterior.sd) },
  ];
  const muCurves: Curve[] = [
    { ...priorCurve, density: (x) => nigMarginalMuPdf(x, nigPrior) },
    { ...posteriorCurve, density: (x) => nigMarginalMuPdf(x, nigPosterior) },
  ];
  const varianceCurves: Curve[] = [
    { ...priorCurve, density: (x) => inverseGammaPdf(x, alpha0, beta0) },
    { ...posteriorCurve, density: (x) => inverseGammaPdf(x, nigPosterior.alpha, nigPosterior.beta) },
  ];

  const legend = isNig ? muCurves : nnCurves;
  const stats = isNig
    ? [
        { label: "E[μ | y]", value: nigPosterior.mu.toFixed(3), color: POSTERIOR_COLOR },
        { label: "95% Credible μ", value: fmtInterval(muInterval), color: DATA_COLOR },
        { label: "E[σ² | y]", value: (nigPosterior.beta / (nigPosterior.alpha - 1)).toFixed(3), color: POSTERIOR_COLOR },
        { label: "95% Credible σ²", value: fmtInterval(varianceInterval), color: DATA_COLOR },
      ]
    : [
        { label: "E[μ | y]", value: nnPosterior.mean.toFixed(3), color: POSTERIOR_COLOR },
        { label: "SD[μ | y]", value: nnPosterior.sd.toFixed(3), color: undefined },
        {
          label: "95% Credible μ",
          value: fmtInterval([nnPosterior.mean - 1.959964 * nnPosterior.sd, nnPosterior.mean + 1.959964 * nnPosterior.sd]),
          color: DATA_COLOR,
        },
        { label: "Prior Weight", value: `${(priorWeight * 100).toFixed(1)}%`, color: PRIOR_COLOR },
      ];

  return (
    <div className="space-y-5">
      <Segmented
        label="Conjugate model"
        value={model}
        onChange={setModel}
        options={[
          { id: "normal-normal", label: "Normal-Normal (σ known)" },
          { id: "nig", label: "Normal-Inverse-Gamma (μ, σ² unknown)" },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        <div className="order-1 lg:order-2 lg:col-span-8 min-w-0 flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3.5 sm:p-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs text-[var(--text-secondary)]">
                {legend.map((curve) => (
                  <span key={curve.label} className="inline-flex items-center gap-1.5">
                    <span
                      className={`w-3.5 border-t-2 inline-block ${curve.dashed ? "border-dashed" : ""}`}
                      style={{ borderColor: curve.color }}
                    />
                    {curve.label}
                  </span>
                ))}
              </div>
              {isNig && (
                <Segmented
                  label="Chart view"
                  value={view}
                  onChange={setView}
                  options={[
                    { id: "joint", label: "Joint" },
                    { id: "mu", label: "Marginal μ" },
                    { id: "variance", label: "Marginal σ²" },
                  ]}
                />
              )}
            </div>

            {!isNig && <CurveChart curves={nnCurves} domain={MU_DOMAIN} axisLabel="Mean μ" symbol="μ" />}
            {isNig && view === "joint" && <JointChart prior={nigPrior} posterior={nigPosterior} />}
            {isNig && view === "mu" && <CurveChart curves={muCurves} domain={MU_DOMAIN} axisLabel="Mean μ (Student t)" symbol="μ" />}
            {isNig && view === "variance" && (
              <CurveChart
                curves={varianceCurves}
                domain={[0, Math.max(varianceInterval[1] * 1.5, (beta0 / (alpha0 + 1)) * 2)]}
                axisLabel="Variance σ² (Inverse-Gamma)"
                symbol="σ²"
              />
            )}
          </div>

          <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[var(--border-subtle)]">
            {stats.map((stat) => (
              <div key={stat.label}>
                <div className="text-[11px] text-[var(--text-muted)]">{stat.label}</div>
                <div className="font-mono-tabular text-sm font-semibold" style={{ color: stat.color }}>{stat.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="order-2 lg:order-1 lg:col-span-4 min-w-0 space-y-3.5">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3.5 space-y-2">
            <div className="text-xs font-semibold text-[var(--accent-emerald)]">
              {isNig ? "Prior NIG(μ₀, κ₀, α₀, β₀)" : "Prior N(μ₀, τ₀²)"}
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              <Slider label="μ₀" value={mu0} min={-4} max={4} step={0.1} accent="accent-emerald-600" onChange={set("mu0")} />
              {isNig ? (
                <>
                  <Slider label="κ₀" value={kappa0} min={0.5} max={20} step={0.5} accent="accent-emerald-600" onChange={set("kappa0")} />
                  <Slider label="α₀" value={alpha0} min={1.5} max={15} step={0.5} accent="accent-emerald-600" onChange={set("alpha0")} />
                  <Slider label="β₀" value={beta0} min={0.5} max={20} step={0.5} accent="accent-emerald-600" onChange={set("beta0")} />
                </>
              ) : (
                <Slider label="τ₀" value={tau0} min={0.2} max={4} step={0.1} accent="accent-emerald-600" onChange={set("tau0")} />
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3.5 space-y-2">
            <div className="text-xs font-semibold text-[var(--accent-cyan)]">Observed data</div>
            <Slider label="Sample size n" value={n} min={0} max={100} step={1} accent="accent-sky-600" onChange={set("n")} />
            <Slider label="Sample mean ȳ" value={mean} min={-4} max={4} step={0.1} accent="accent-sky-600" onChange={set("mean")} />
            {isNig ? (
              <Slider label="Sample SD s" value={sd} min={0.2} max={4} step={0.1} accent="accent-sky-600" onChange={set("sd")} />
            ) : (
              <Slider label="Known σ" value={sigma} min={0.5} max={4} step={0.1} accent="accent-sky-600" onChange={set("sigma")} />
            )}
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3.5 space-y-1.5">
            <div className="text-xs font-semibold text-[var(--accent-amber)]">
              {isNig ? "Posterior NIG(μₙ, κₙ, αₙ, βₙ)" : "Posterior N(μₙ, τₙ²)"}
            </div>
            <div className="font-mono-tabular text-[11px] leading-relaxed text-[var(--text-secondary)]">
              {isNig ? (
                <>
                  <div>κₙ = κ₀ + n = {nigPosterior.kappa}</div>
                  <div>μₙ = (κ₀μ₀ + nȳ) / κₙ = {nigPosterior.mu.toFixed(3)}</div>
                  <div>αₙ = α₀ + n/2 = {nigPosterior.alpha}</div>
                  <div>βₙ = β₀ + ½(n-1)s² + κ₀n(ȳ-μ₀)² / 2κₙ = {nigPosterior.beta.toFixed(3)}</div>
                </>
              ) : (
                <>
                  <div>1/τₙ² = 1/τ₀² + n/σ² = {(1 / nnPosterior.sd ** 2).toFixed(3)}</div>
                  <div>μₙ = τₙ²(μ₀/τ₀² + nȳ/σ²) = {nnPosterior.mean.toFixed(3)}</div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
