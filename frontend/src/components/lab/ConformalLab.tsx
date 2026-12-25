import { useState } from "react";
import { runConformal } from "../../api/client";
import type { ConformalModelResult, ConformalRequest } from "../../api/types";
import { useLabQuery } from "../../api/useLabQuery";
import { AXIS_TEXT, ControlCard, LabLayout, LegendItem, Slider, Stat, ToggleGroup } from "./controls";

const W = 680;
const H = 190;
const PAD = { left: 34, right: 8, top: 8, bottom: 10 };
const HIT_COLOR = "var(--accent-cyan)";
const MISS_COLOR = "var(--accent-amber)";
const MODEL_LABELS = { dense: "Dense network", pruned: "Pruned network" };

const percent = (value: number, digits = 1) => `${(value * 100).toFixed(digits)}%`;

function IntervalChart({ model, yMax }: { model: ConformalModelResult; yMax: number }) {
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + ((i + 0.5) / model.examples.length) * plotW;
  const y = (v: number) => PAD.top + plotH - (v / yMax) * plotH;
  const missed = model.examples.filter((e) => !e.covered).length;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${MODEL_LABELS[model.model]}: ${missed} of ${model.examples.length} sampled proteins fall outside their interval`}
      className="w-full h-auto"
    >
      {[0, 10, 20].filter((v) => v <= yMax).map((v) => (
        <g key={v}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity={0.12} />
          <text x={PAD.left - 6} y={y(v) + 4} textAnchor="end" className={AXIS_TEXT}>{v} Å</text>
        </g>
      ))}
      {model.examples.map((e, i) => {
        const color = e.covered ? HIT_COLOR : MISS_COLOR;
        return (
          <g key={i}>
            <line x1={x(i)} x2={x(i)} y1={y(e.low)} y2={y(e.high)} stroke={color} strokeWidth={7} strokeOpacity={0.3} strokeLinecap="round" />
            <line x1={x(i) - 4} x2={x(i) + 4} y1={y(e.predicted)} y2={y(e.predicted)} stroke={color} strokeWidth={2} />
            <circle cx={x(i)} cy={y(e.observed)} r={3.2} fill={e.covered ? "currentColor" : MISS_COLOR} />
          </g>
        );
      })}
    </svg>
  );
}

export function ConformalLab() {
  const [params, setParams] = useState<ConformalRequest>({
    target_coverage: 0.9,
    method: "constant",
    calibration_size: 1000,
    seed: 42,
  });
  const patch = (next: Partial<ConformalRequest>) => setParams((prev) => ({ ...prev, ...next }));
  const query = useLabQuery(runConformal, params);
  const data = query.result?.data;
  const pruned = data?.models.find((m) => m.model === "pruned");
  const yMax = Math.max(21, ...(data?.models.flatMap((m) => m.examples.map((e) => Math.max(e.high, e.observed))) ?? []));

  return (
    <LabLayout
      query={query}
      headline={
        data && pruned
          ? `With ${percent(1 - pruned.active_weights / pruned.total_weights, 0)} of its weights removed, the network covers ${percent(pruned.empirical_coverage)} of unseen proteins. Target: ${percent(data.target_coverage, 0)}.`
          : "Calibrating both networks…"
      }
      controls={
        <>
          <ControlCard>
            <Slider
              label="Target coverage"
              value={params.target_coverage}
              display={percent(params.target_coverage, 0)}
              min={0.5}
              max={0.99}
              step={0.01}
              onChange={(target_coverage) => patch({ target_coverage })}
            />
            <Slider
              label="Calibration proteins"
              value={params.calibration_size}
              min={100}
              max={2700}
              step={100}
              accent="accent-sky-600"
              onChange={(calibration_size) => patch({ calibration_size })}
            />
          </ControlCard>
          <ControlCard>
            <ToggleGroup
              label="Interval width"
              options={[
                { id: "constant", label: "Constant" },
                { id: "adaptive", label: "Adapts to difficulty" },
              ]}
              selected={[params.method]}
              onToggle={(method) => patch({ method })}
            />
            <button
              type="button"
              onClick={() => patch({ seed: Math.floor(Math.random() * 1_000_000) })}
              className="w-full min-h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 text-xs font-medium hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              Draw new proteins
            </button>
          </ControlCard>
        </>
      }
      note={
        <>
          Split conformal prediction of protein structure error (RMSD, in ångström). Coverage is measured on{" "}
          {data?.test_size.toLocaleString("en-US") ?? "held-out"} test proteins, and the charts show 40 of them. Data: UCI CASP
          protein dataset, CC BY 4.0. Networks retrained from the team project's code and pruning mask.
        </>
      }
    >
      <div className="flex flex-wrap gap-4 text-xs text-[var(--text-secondary)] mb-3">
        <LegendItem color={HIT_COLOR}>Interval contains the truth</LegendItem>
        <LegendItem color={MISS_COLOR}>Interval misses</LegendItem>
        <span>● True value</span>
      </div>
      <div className="space-y-5">
        {data?.models.map((model) => (
          <div key={model.model}>
            <div className="text-xs font-semibold mb-1">
              {MODEL_LABELS[model.model]}{" "}
              <span className="font-mono-tabular font-normal text-[var(--text-muted)]">
                {model.active_weights.toLocaleString("en-US")} weights
              </span>
            </div>
            <IntervalChart model={model} yMax={yMax} />
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Stat label="Actual coverage" value={percent(model.empirical_coverage)} color="var(--accent-cyan)" />
              <Stat label="Mean interval width" value={`${model.mean_width.toFixed(2)} Å`} color="var(--accent-amber)" />
              <Stat label="Test RMSE" value={`${model.test_rmse.toFixed(2)} Å`} />
              <Stat
                label="Coverage, low to high prediction"
                value={model.coverage_groups.map((g) => Math.round(g.coverage * 100)).join(" · ") + "%"}
              />
            </div>
          </div>
        ))}
      </div>
    </LabLayout>
  );
}
