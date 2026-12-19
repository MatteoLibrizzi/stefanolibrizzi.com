import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Pause, Play, Plus, RotateCcw } from "lucide-react";
import { normalPdf, POPULATIONS, type PopulationId } from "../../simulations/distributions";

const BIN_COUNT = 28;

export function CltPlayground() {
  const [popId, setPopId] = useState<PopulationId>("bimodal");
  const [sampleSize, setSampleSize] = useState<number>(12);
  const [means, setMeans] = useState<number[]>([]);
  const [streaming, setStreaming] = useState<boolean>(false);

  const population = POPULATIONS[popId];

  const drawSamples = useCallback(
    (batches: number) => {
      const added: number[] = [];
      for (let b = 0; b < batches; b += 1) {
        let sum = 0;
        for (let i = 0; i < sampleSize; i += 1) {
          sum += population.sampleOne();
        }
        added.push(sum / sampleSize);
      }
      setMeans((prev) => [...prev.slice(-2400), ...added]);
    },
    [population, sampleSize],
  );

  useEffect(() => {
    setStreaming(false);
    const initial: number[] = [];
    for (let b = 0; b < 60; b += 1) {
      let sum = 0;
      for (let i = 0; i < sampleSize; i += 1) {
        sum += population.sampleOne();
      }
      initial.push(sum / sampleSize);
    }
    setMeans(initial);
  }, [popId, sampleSize, population]);

  useEffect(() => {
    if (!streaming) return;
    const id = window.setInterval(() => {
      drawSamples(8);
    }, 110);
    return () => window.clearInterval(id);
  }, [streaming, drawSamples]);

  const chartData = useMemo(() => {
    const [minX, maxX] = population.domain;
    const width = (maxX - minX) / BIN_COUNT;
    const counts = new Array<number>(BIN_COUNT).fill(0);

    for (const val of means) {
      if (val < minX || val > maxX) continue;
      const idx = Math.min(BIN_COUNT - 1, Math.max(0, Math.floor((val - minX) / width)));
      counts[idx] += 1;
    }

    const densities = means.length > 0 ? counts.map((c) => c / (means.length * width)) : counts.map(() => 0);
    const theoreticalStd = population.std / Math.sqrt(sampleSize);

    const curvePoints: { x: number; y: number; popY: number }[] = [];
    const steps = 100;
    for (let i = 0; i <= steps; i += 1) {
      const x = minX + (i / steps) * (maxX - minX);
      curvePoints.push({
        x,
        y: normalPdf(x, population.mean, theoreticalStd),
        popY: population.densityAt(x),
      });
    }

    const maxDensity = Math.max(
      0.4,
      ...densities,
      ...curvePoints.map((p) => p.y),
      ...curvePoints.map((p) => p.popY),
    );

    const empiricalMean = means.length > 0 ? means.reduce((a, b) => a + b, 0) / means.length : null;
    const empiricalStd =
      means.length > 1 && empiricalMean !== null
        ? Math.sqrt(means.reduce((acc, v) => acc + (v - empiricalMean) * (v - empiricalMean), 0) / (means.length - 1))
        : null;

    return {
      minX,
      maxX,
      width,
      densities,
      curvePoints,
      maxDensity: maxDensity * 1.12,
      theoreticalStd,
      empiricalMean,
      empiricalStd,
    };
  }, [means, population, sampleSize]);

  const svgWidth = 680;
  const svgHeight = 275;
  const padLeft = 28;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 34;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const toSvgX = (x: number) => padLeft + ((x - chartData.minX) / (chartData.maxX - chartData.minX)) * plotW;
  const toSvgY = (d: number) => padTop + plotH - (d / chartData.maxDensity) * plotH;

  const normalPath = chartData.curvePoints
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${toSvgX(pt.x).toFixed(1)},${toSvgY(pt.y).toFixed(1)}`)
    .join(" ");

  const popPath = chartData.curvePoints
    .map((pt, idx) => `${idx === 0 ? "M" : "L"}${toSvgX(pt.x).toFixed(1)},${toSvgY(pt.popY).toFixed(1)}`)
    .join(" ");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
      <div className="order-1 lg:order-2 lg:col-span-8 min-w-0 flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3.5 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span className="h-2.5 w-2.5 rounded-xs bg-sky-500/80 inline-block" />
              Empirical X̄ₙ ({means.length})
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
              <span className="h-0.5 w-3.5 bg-amber-500 inline-block" />
              CLT N(μ, σ²/n)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
              <span className="h-0.5 w-3.5 border-t border-dashed border-[var(--text-muted)] inline-block" />
              Parent f(x)
            </span>
          </div>
          <span className="hidden sm:inline font-mono-tabular text-[11px] text-[var(--text-muted)]">
            Client-side simulation
          </span>
        </div>

        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto overflow-visible">
          <line
            x1={padLeft}
            y1={padTop + plotH}
            x2={svgWidth - padRight}
            y2={padTop + plotH}
            stroke="currentColor"
            strokeOpacity={0.22}
          />
          {chartData.densities.map((density, i) => {
            const x0 = chartData.minX + i * chartData.width;
            const barX = toSvgX(x0);
            const barW = Math.max(2, plotW / BIN_COUNT - 2);
            const barY = toSvgY(density);
            const barH = Math.max(0, padTop + plotH - barY);
            return (
              <motion.rect
                key={i}
                x={barX + 1}
                width={barW}
                animate={{ y: barY, height: barH }}
                initial={false}
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
                rx={2}
                fill="rgba(2, 132, 199, 0.42)"
                stroke="var(--accent-cyan)"
                strokeWidth={0.9}
              />
            );
          })}
          <path d={popPath} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={1.5} strokeDasharray="4 4" />
          <path d={normalPath} fill="none" stroke="var(--accent-amber)" strokeWidth={2.5} />
          {means.length === 0 && (
            <text
              x={svgWidth / 2}
              y={padTop + plotH * 0.45}
              textAnchor="middle"
              className="fill-[var(--text-secondary)] font-mono-tabular text-[13px]"
            >
              0 samples · Tap +1 Mean, +100 Means, or Stream
            </text>
          )}
          <text x={padLeft} y={svgHeight - 6} className="fill-[var(--text-muted)] font-mono-tabular text-[13px] sm:text-[11px]">
            {chartData.minX.toFixed(1)}
          </text>
          <text
            x={toSvgX(population.mean)}
            y={svgHeight - 6}
            textAnchor="middle"
            className="fill-[var(--accent-amber)] font-mono-tabular text-[13px] sm:text-[11px]"
          >
            μ = {population.mean.toFixed(2)}
          </text>
          <text
            x={svgWidth - padRight}
            y={svgHeight - 6}
            textAnchor="end"
            className="fill-[var(--text-muted)] font-mono-tabular text-[13px] sm:text-[11px]"
          >
            {chartData.maxX.toFixed(1)}
          </text>
        </svg>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => drawSamples(1)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
            <span>+1 Mean</span>
          </button>
          <button
            type="button"
            onClick={() => drawSamples(100)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
            <span>+100 Means</span>
          </button>
          <button
            type="button"
            onClick={() => setStreaming((s) => !s)}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
              streaming
                ? "bg-amber-500 text-slate-950"
                : "border border-amber-500/60 bg-amber-500/15 text-[var(--accent-amber)] hover:bg-amber-500/25"
            }`}
          >
            {streaming ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{streaming ? "Pause" : "Stream"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setStreaming(false);
              setMeans([]);
            }}
            aria-label="Reset samples"
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[var(--border-subtle)]">
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Sampled Means (K)</div>
            <div className="font-mono-tabular text-sm font-semibold">{means.length}</div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Empirical Mean</div>
            <div className="font-mono-tabular text-sm font-semibold">
              {chartData.empiricalMean !== null ? chartData.empiricalMean.toFixed(3) : "--"}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Empirical SE(X̄ₙ)</div>
            <div className="font-mono-tabular text-sm font-semibold text-[var(--accent-cyan)]">
              {chartData.empiricalStd !== null ? chartData.empiricalStd.toFixed(3) : "--"}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Theoretical σ / √n</div>
            <div className="font-mono-tabular text-sm font-semibold text-[var(--accent-amber)]">
              {chartData.theoreticalStd.toFixed(3)}
            </div>
          </div>
        </div>
      </div>

      <div className="order-2 lg:order-1 lg:col-span-4 min-w-0 space-y-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-4 space-y-2">
          <label className="block text-xs">
            <span className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)] font-medium">Observations per mean (n)</span>
              <span className="font-mono-tabular font-semibold text-[var(--accent-amber)]">n = {sampleSize}</span>
            </span>
            <input
              type="range"
              min={1}
              max={40}
              value={sampleSize}
              onChange={(e) => setSampleSize(Number(e.target.value))}
              className="w-full accent-amber-500 mt-1 cursor-pointer"
            />
          </label>
          <div className="flex justify-between font-mono-tabular text-[10px] text-[var(--text-muted)]">
            <span>n=1 (Parent)</span>
            <span>n=15</span>
            <span>n=40 (Gaussian)</span>
          </div>
        </div>

        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)] mb-2">
            Parent Population Distribution
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
            {(Object.keys(POPULATIONS) as PopulationId[]).map((id) => {
              const spec = POPULATIONS[id];
              const selected = id === popId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPopId(id)}
                  className={`min-h-12 text-left rounded-xl border px-3.5 py-2.5 transition-colors cursor-pointer ${
                    selected
                      ? "border-amber-500/70 bg-amber-500/10 text-[var(--text-primary)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="text-xs font-semibold">{spec.name}</div>
                  <div className="font-mono-tabular text-[11px] text-[var(--text-muted)] mt-0.5">{spec.formula}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
