import { useState } from "react";
import { runBenchmark } from "../../api/client";
import type { BenchmarkRequest, BenchmarkResponse, CalibrationBin, League } from "../../api/types";
import { useLabQuery } from "../../api/useLabQuery";
import { AXIS_TEXT, ControlCard, LabLayout, LegendItem, Slider, Stat, ToggleGroup } from "./controls";

const MODEL_COLOR = "var(--accent-amber)";
const MARKET_COLOR = "var(--accent-cyan)";
const LEAGUES: { id: League; label: string }[] = [
  { id: "I1", label: "Serie A" },
  { id: "I2", label: "Serie B" },
  { id: "E0", label: "Premier League" },
  { id: "B1", label: "Belgian Pro League" },
];
const HEADLINES: Record<BenchmarkResponse["verdict"], string> = {
  benchmark_better: "The benchmark wins: its draw forecasts are measurably better than the model's.",
  inconclusive: "No clear winner: this selection does not show the model beating the benchmark.",
  model_better: "The model wins on this selection. Check that it holds on the other seasons and leagues.",
};

const seasonLabel = (season: number) => `${season}/${String((season + 1) % 100).padStart(2, "0")}`;
const signed = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(4)}`;

function SeasonChart({ data }: { data: BenchmarkResponse }) {
  const W = 400;
  const H = 280;
  const left = 62;
  const rows = [
    ...data.seasons.map((s) => ({ ...s, label: seasonLabel(s.season), total: false })),
    { ...data.overall, label: "All", total: true },
  ];
  const limit = Math.max(...rows.flatMap((r) => [Math.abs(r.ci_low), Math.abs(r.ci_high)])) * 1.05;
  const x = (v: number) => left + ((v + limit) / (2 * limit)) * (W - left - 8);
  const y = (i: number) => 30 + ((i + 0.5) / rows.length) * (H - 40);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Score difference between model and benchmark by season, with 95% intervals" className="w-full h-auto">
      <text x={x(0) - 8} y={14} textAnchor="end" className={AXIS_TEXT}>Model better</text>
      <text x={x(0) + 8} y={14} className={AXIS_TEXT}>Benchmark better</text>
      <line x1={x(0)} x2={x(0)} y1={22} y2={H - 6} stroke="currentColor" strokeOpacity={0.4} strokeDasharray="4 4" />
      {rows.map((row, i) => (
        <g key={row.label}>
          <text x={left - 8} y={y(i) + 4} textAnchor="end" className={AXIS_TEXT}>{row.label}</text>
          <line x1={x(row.ci_low)} x2={x(row.ci_high)} y1={y(i)} y2={y(i)} stroke={MODEL_COLOR} strokeOpacity={row.total ? 1 : 0.55} strokeWidth={row.total ? 4 : 2.5} strokeLinecap="round" />
          <circle cx={x(row.difference)} cy={y(i)} r={row.total ? 6 : 4.5} fill={MODEL_COLOR}>
            <title>{`${row.label}: ${signed(row.difference)} [${signed(row.ci_low)}, ${signed(row.ci_high)}], ${row.matches} matches`}</title>
          </circle>
        </g>
      ))}
    </svg>
  );
}

function CalibrationChart({ data }: { data: BenchmarkResponse }) {
  const W = 320;
  const H = 280;
  const pad = 38;
  const [min, max] = [0.05, 0.5];
  const x = (v: number) => pad + ((v - min) / (max - min)) * (W - pad - 10);
  const y = (v: number) => H - pad - ((v - min) / (max - min)) * (H - pad - 10);
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const path = (bins: CalibrationBin[]) =>
    bins.map((b, i) => `${i === 0 ? "M" : "L"}${x(clamp(b.mean_predicted)).toFixed(1)},${y(clamp(b.observed_rate)).toFixed(1)}`).join(" ");
  const series = [
    { bins: data.benchmark_calibration, color: MARKET_COLOR, name: "Benchmark" },
    { bins: data.model_calibration, color: MODEL_COLOR, name: "Model" },
  ];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Predicted draw probability against observed draw rate" className="w-full h-auto">
      <path d={`M${pad},10 V${H - pad} H${W - 10}`} fill="none" stroke="currentColor" strokeOpacity={0.22} />
      <line x1={x(min)} y1={y(min)} x2={x(max)} y2={y(max)} stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 4" />
      {[0.1, 0.3, 0.5].map((v) => (
        <g key={v}>
          <text x={x(v)} y={H - pad + 16} textAnchor="middle" className={AXIS_TEXT}>{v * 100}%</text>
          <text x={pad - 5} y={y(v) + 4} textAnchor="end" className={AXIS_TEXT}>{v * 100}%</text>
        </g>
      ))}
      {series.map(({ bins, color, name }) => (
        <g key={name}>
          <path d={path(bins)} fill="none" stroke={color} strokeWidth={2} />
          {bins.map((b) => (
            <circle key={b.mean_predicted} cx={x(clamp(b.mean_predicted))} cy={y(clamp(b.observed_rate))} r={3.5} fill={color}>
              <title>{`${name}: predicted ${(b.mean_predicted * 100).toFixed(1)}%, observed ${(b.observed_rate * 100).toFixed(1)}%, ${b.matches} matches`}</title>
            </circle>
          ))}
        </g>
      ))}
      <text x={(pad + W) / 2} y={H - 6} textAnchor="middle" className={AXIS_TEXT}>Predicted draw probability</text>
    </svg>
  );
}

export function BenchmarkLab() {
  const [params, setParams] = useState<BenchmarkRequest>({
    leagues: ["I1", "I2", "E0", "B1"],
    season_from: 2019,
    season_to: 2025,
    benchmark: "closing",
    metric: "log_loss",
  });
  const patch = (next: Partial<BenchmarkRequest>) => setParams((prev) => ({ ...prev, ...next }));
  const query = useLabQuery(runBenchmark, params);
  const data = query.result?.data;

  const toggleLeague = (id: League) => {
    const next = params.leagues.includes(id) ? params.leagues.filter((l) => l !== id) : [...params.leagues, id];
    if (next.length > 0) patch({ leagues: next });
  };

  return (
    <LabLayout
      query={query}
      headline={data ? HEADLINES[data.verdict] : "Scoring the model…"}
      controls={
        <>
          <ControlCard>
            <ToggleGroup label="Leagues" options={LEAGUES} selected={params.leagues} onToggle={toggleLeague} />
            <Slider
              label="From season"
              value={params.season_from}
              display={seasonLabel(params.season_from)}
              min={2019}
              max={2025}
              step={1}
              onChange={(v) => patch({ season_from: v, season_to: Math.max(v, params.season_to) })}
            />
            <Slider
              label="To season"
              value={params.season_to}
              display={seasonLabel(params.season_to)}
              min={2019}
              max={2025}
              step={1}
              onChange={(v) => patch({ season_to: v, season_from: Math.min(v, params.season_from) })}
            />
          </ControlCard>
          <ControlCard>
            <ToggleGroup
              label="Benchmark"
              options={[
                { id: "closing", label: "Closing market" },
                { id: "pre_closing", label: "Market days earlier" },
              ]}
              selected={[params.benchmark]}
              onToggle={(benchmark) => patch({ benchmark })}
            />
            <ToggleGroup
              label="Score"
              options={[
                { id: "log_loss", label: "Log loss" },
                { id: "brier", label: "Brier" },
              ]}
              selected={[params.metric]}
              onToggle={(metric) => patch({ metric })}
            />
          </ControlCard>
        </>
      }
      note="Draw forecasts from a gradient boosting model, trained only on earlier seasons and tested on the next one. The benchmark is the draw probability implied by market prices, with the margin removed. Lower scores are better. Source: football-data.co.uk."
    >
      {data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-5">
            <div className="sm:col-span-3 min-w-0">
              <div className="text-xs font-semibold mb-2">Score difference by season, 95% interval</div>
              <SeasonChart data={data} />
            </div>
            <div className="sm:col-span-2 min-w-0">
              <div className="flex flex-wrap gap-3 text-xs text-[var(--text-secondary)] mb-2">
                <LegendItem color={MODEL_COLOR}>Model</LegendItem>
                <LegendItem color={MARKET_COLOR}>Benchmark</LegendItem>
                <LegendItem color="var(--text-muted)" dashed>Perfect</LegendItem>
              </div>
              <CalibrationChart data={data} />
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[var(--border-subtle)]">
            <Stat label="Out-of-sample matches" value={data.overall.matches.toLocaleString("en-US")} />
            <Stat label="Model score" value={data.overall.model_score.toFixed(4)} color={MODEL_COLOR} />
            <Stat label="Benchmark score" value={data.overall.benchmark_score.toFixed(4)} color={MARKET_COLOR} />
            <Stat label="Difference, 95% interval" value={`${signed(data.overall.difference)} [${signed(data.overall.ci_low)}, ${signed(data.overall.ci_high)}]`} />
          </div>
        </>
      )}
    </LabLayout>
  );
}
