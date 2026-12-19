import { useEffect, useState } from "react";
import { Code2, RefreshCw, Server } from "lucide-react";
import { runBayesianAB } from "../../api/client";
import type { BayesianABRequest, BayesianABResponse } from "../../api/types";
import { evaluateLocalBayesianAB } from "../../simulations/distributions";

const PRESETS: { label: string; params: BayesianABRequest }[] = [
  {
    label: "Lift Detection",
    params: { prior_alpha: 2, prior_beta: 8, trials_a: 180, successes_a: 25, trials_b: 180, successes_b: 41, draws: 12000, seed: 42 },
  },
  {
    label: "Noisy Early Read",
    params: { prior_alpha: 3, prior_beta: 12, trials_a: 35, successes_a: 6, trials_b: 35, successes_b: 9, draws: 12000, seed: 42 },
  },
  {
    label: "High-Power Winner",
    params: { prior_alpha: 2, prior_beta: 8, trials_a: 600, successes_a: 72, trials_b: 600, successes_b: 108, draws: 12000, seed: 42 },
  },
];

export function BayesianApiLab() {
  const [params, setParams] = useState<BayesianABRequest>(PRESETS[0].params);
  const [result, setResult] = useState<BayesianABResponse>(() => evaluateLocalBayesianAB(PRESETS[0].params));
  const [source, setSource] = useState<"live-api" | "local-fallback">("local-fallback");
  const [latencyMs, setLatencyMs] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [showContract, setShowContract] = useState<boolean>(false);

  useEffect(() => {
    const abortController = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const outcome = await runBayesianAB(params, abortController.signal);
        if (!abortController.signal.aborted) {
          setResult(outcome.data);
          setSource(outcome.source);
          setLatencyMs(outcome.durationMs);
          setLoading(false);
        }
      } catch {
        // Superseded in-flight requests are aborted intentionally on rapid slider moves.
      }
    }, 140);

    return () => {
      window.clearTimeout(timer);
      abortController.abort();
    };
  }, [params]);

  const updateCounts = (patch: Partial<BayesianABRequest>) => {
    setParams((prev) => {
      const next = { ...prev, ...patch };
      next.successes_a = Math.min(next.successes_a, next.trials_a);
      next.successes_b = Math.min(next.successes_b, next.trials_b);
      setResult(evaluateLocalBayesianAB(next));
      return next;
    });
  };

  const applyPreset = (presetParams: BayesianABRequest) => {
    setParams(presetParams);
    setResult(evaluateLocalBayesianAB(presetParams));
  };

  const grid = result.density_grid;
  const minX = grid[0]?.x ?? 0;
  const maxX = grid[grid.length - 1]?.x ?? 1;
  const maxY = Math.max(1, ...grid.map((g) => Math.max(g.prior, g.posterior_a, g.posterior_b))) * 1.1;

  const svgW = 680;
  const svgH = 270;
  const padL = 28;
  const padR = 18;
  const padT = 16;
  const padB = 32;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const sx = (x: number) => padL + ((x - minX) / Math.max(1e-6, maxX - minX)) * plotW;
  const sy = (y: number) => padT + plotH - (y / maxY) * plotH;

  const linePath = (selector: (d: (typeof grid)[number]) => number) =>
    grid.map((d, idx) => `${idx === 0 ? "M" : "L"}${sx(d.x).toFixed(1)},${sy(selector(d)).toFixed(1)}`).join(" ");

  const areaPath = (selector: (d: (typeof grid)[number]) => number) =>
    `${linePath(selector)} L${sx(maxX).toFixed(1)},${(padT + plotH).toFixed(1)} L${sx(minX).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => {
          const isCurrent =
            params.trials_a === preset.params.trials_a &&
            params.successes_b === preset.params.successes_b &&
            params.prior_alpha === preset.params.prior_alpha;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset.params)}
              className={`min-h-10 rounded-xl border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                isCurrent
                  ? "border-amber-500/70 bg-amber-500/15 text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-amber-500/50 hover:text-[var(--text-primary)]"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        <div className="order-1 lg:order-2 lg:col-span-8 min-w-0 flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3.5 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500 inline-block" />
                Posterior θ_A
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500 inline-block" />
                Posterior θ_B
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                <span className="h-0.5 w-3.5 border-t border-dashed border-emerald-500 inline-block" />
                Prior
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 font-mono-tabular text-[11px] text-[var(--text-secondary)]">
                {loading ? (
                  <RefreshCw className="h-3 w-3 animate-spin text-[var(--accent-amber)]" />
                ) : (
                  <Server
                    className={`h-3 w-3 ${
                      source === "live-api" ? "text-[var(--accent-emerald)]" : "text-[var(--accent-amber)]"
                    }`}
                  />
                )}
                <span>{source === "live-api" ? `FastAPI · ${latencyMs} ms` : `Local · ${latencyMs} ms`}</span>
              </span>
              <button
                type="button"
                aria-expanded={showContract}
                onClick={() => setShowContract((v) => !v)}
                className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 font-mono-tabular text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Code2 className="h-3 w-3" />
                <span>JSON</span>
              </button>
            </div>
          </div>

          <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto overflow-visible">
            <line x1={padL} y1={padT + plotH} x2={svgW - padR} y2={padT + plotH} stroke="currentColor" strokeOpacity={0.22} />
            <path d={areaPath((d) => d.posterior_a)} fill="rgba(2, 132, 199, 0.18)" />
            <path d={areaPath((d) => d.posterior_b)} fill="rgba(245, 158, 11, 0.2)" />
            <path d={linePath((d) => d.prior)} fill="none" stroke="var(--accent-emerald)" strokeWidth={1.6} strokeDasharray="4 4" />
            <path d={linePath((d) => d.posterior_a)} fill="none" stroke="var(--accent-cyan)" strokeWidth={2.4} />
            <path d={linePath((d) => d.posterior_b)} fill="none" stroke="var(--accent-amber)" strokeWidth={2.6} />

            <text x={padL} y={svgH - 6} className="fill-[var(--text-muted)] font-mono-tabular text-[13px] sm:text-[11px]">
              {(minX * 100).toFixed(1)}%
            </text>
            <text x={svgW / 2} y={svgH - 6} textAnchor="middle" className="fill-[var(--text-muted)] font-mono-tabular text-[13px] sm:text-[11px]">
              Conversion Rate θ
            </text>
            <text x={svgW - padR} y={svgH - 6} textAnchor="end" className="fill-[var(--text-muted)] font-mono-tabular text-[13px] sm:text-[11px]">
              {(maxX * 100).toFixed(1)}%
            </text>
          </svg>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[var(--border-subtle)]">
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">P(θ_B &gt; θ_A | y)</div>
              <div className="font-mono-tabular text-sm sm:text-base font-semibold text-[var(--accent-amber)]">
                {(result.prob_b_beats_a * 100).toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Expected Lift</div>
              <div className="font-mono-tabular text-sm sm:text-base font-semibold">
                {result.expected_relative_lift >= 0 ? "+" : ""}
                {(result.expected_relative_lift * 100).toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">95% Credible Δ</div>
              <div className="font-mono-tabular text-xs sm:text-sm font-semibold text-[var(--accent-cyan)]">
                [{(result.diff_ci_low * 100).toFixed(1)}%, {(result.diff_ci_high * 100).toFixed(1)}%]
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--text-muted)]">Expected Loss</div>
              <div className="font-mono-tabular text-sm font-semibold text-[var(--accent-emerald)]">
                {(result.expected_loss_choosing_b * 100).toFixed(2)} pp
              </div>
            </div>
          </div>
        </div>

        <div className="order-2 lg:order-1 lg:col-span-4 min-w-0 space-y-3.5">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3.5 space-y-2.5">
            <div className="text-xs font-semibold text-[var(--text-primary)]">Conjugate Prior Beta(α₀, β₀)</div>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-[var(--text-secondary)]">
                α₀ = <span className="font-mono-tabular font-semibold">{params.prior_alpha}</span>
                <input
                  type="range"
                  min={1}
                  max={25}
                  value={params.prior_alpha}
                  onChange={(e) => updateCounts({ prior_alpha: Number(e.target.value) })}
                  className="w-full accent-emerald-600 mt-1 cursor-pointer"
                />
              </label>
              <label className="text-xs text-[var(--text-secondary)]">
                β₀ = <span className="font-mono-tabular font-semibold">{params.prior_beta}</span>
                <input
                  type="range"
                  min={1}
                  max={40}
                  value={params.prior_beta}
                  onChange={(e) => updateCounts({ prior_beta: Number(e.target.value) })}
                  className="w-full accent-emerald-600 mt-1 cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3.5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-[var(--accent-cyan)]">Control A</span>
              <span className="font-mono-tabular text-[var(--text-secondary)]">
                {params.successes_a}/{params.trials_a} ({((params.successes_a / params.trials_a) * 100).toFixed(1)}%)
              </span>
            </div>
            <label className="block text-xs text-[var(--text-muted)]">
              Trials n_A
              <input
                type="range"
                min={20}
                max={800}
                step={5}
                value={params.trials_a}
                onChange={(e) => updateCounts({ trials_a: Number(e.target.value) })}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </label>
            <label className="block text-xs text-[var(--text-muted)]">
              Conversions k_A
              <input
                type="range"
                min={0}
                max={params.trials_a}
                value={params.successes_a}
                onChange={(e) => updateCounts({ successes_a: Number(e.target.value) })}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </label>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3.5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-[var(--accent-amber)]">Treatment B</span>
              <span className="font-mono-tabular text-[var(--text-secondary)]">
                {params.successes_b}/{params.trials_b} ({((params.successes_b / params.trials_b) * 100).toFixed(1)}%)
              </span>
            </div>
            <label className="block text-xs text-[var(--text-muted)]">
              Trials n_B
              <input
                type="range"
                min={20}
                max={800}
                step={5}
                value={params.trials_b}
                onChange={(e) => updateCounts({ trials_b: Number(e.target.value) })}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </label>
            <label className="block text-xs text-[var(--text-muted)]">
              Conversions k_B
              <input
                type="range"
                min={0}
                max={params.trials_b}
                value={params.successes_b}
                onChange={(e) => updateCounts({ successes_b: Number(e.target.value) })}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </label>
          </div>
        </div>
      </div>

      {showContract && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/80 p-4 font-mono-tabular text-xs overflow-x-auto">
          <div className="text-[var(--text-muted)] mb-2">
            POST /api/v1/stats/bayesian-ab (defined in backend/app/routes/stats.py)
          </div>
          <pre className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
            {JSON.stringify(
              {
                request: params,
                response_summary: {
                  prob_b_beats_a: result.prob_b_beats_a,
                  expected_relative_lift: result.expected_relative_lift,
                  variant_a: result.variant_a,
                  variant_b: result.variant_b,
                },
              },
              null,
              2,
            )}
          </pre>
        </div>
      )}
    </div>
  );
}
