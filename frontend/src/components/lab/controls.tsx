import type { ReactNode } from "react";
import { RefreshCw, Server } from "lucide-react";
import type { LabQuery } from "../../api/useLabQuery";

export const AXIS_TEXT = "fill-[var(--text-muted)] font-mono-tabular text-[13px] sm:text-[11px]";

export function Slider({
  label,
  value,
  display,
  min,
  max,
  step,
  accent = "accent-amber-500",
  onChange,
}: {
  label: string
  value: number
  display?: string
  min: number
  max: number
  step: number
  accent?: string
  onChange: (value: number) => void
}) {
  return (
    <label className="block text-xs text-[var(--text-secondary)]">
      <span className="flex justify-between gap-2">
        <span>{label}</span>
        <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">{display ?? value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`w-full cursor-pointer ${accent}`}
      />
    </label>
  );
}

export function ToggleGroup<T extends string>({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string
  options: { id: T; label: string }[]
  selected: T[]
  onToggle: (id: T) => void
}) {
  return (
    <div role="group" aria-label={label}>
      <div className="text-xs font-semibold mb-2">{label}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected.includes(option.id)}
            onClick={() => onToggle(option.id)}
            className={`min-h-10 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              selected.includes(option.id)
                ? "border-amber-500/70 bg-amber-500/15 text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-amber-500/50 hover:text-[var(--text-primary)]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ControlCard({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3.5 space-y-3">{children}</div>
  );
}

export function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <div className="text-[11px] text-[var(--text-muted)]">{label}</div>
      <div className="font-mono-tabular text-sm font-semibold" style={{ color }}>
        {value}
      </div>
    </div>
  );
}

export function LegendItem({ color, dashed, children }: { color: string; dashed?: boolean; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`w-3.5 border-t-2 inline-block ${dashed ? "border-dashed" : ""}`} style={{ borderColor: color }} />
      {children}
    </span>
  );
}

export function LabLayout<T>({
  query,
  headline,
  controls,
  children,
  note,
}: {
  query: LabQuery<T>
  headline: string
  controls: ReactNode
  children: ReactNode
  note: ReactNode
}) {
  const { result, loading, failed, retry } = query;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
      <div className="order-1 lg:order-2 lg:col-span-8 min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 p-3.5 sm:p-5">
        <div className="flex items-start justify-between gap-3 mb-4">
          <p aria-live="polite" className="text-sm sm:text-base font-semibold">
            {failed ? "The API did not answer." : headline}
          </p>
          <span className="shrink-0 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 font-mono-tabular text-[11px] text-[var(--text-secondary)]">
            {loading ? (
              <RefreshCw className="h-3 w-3 animate-spin text-[var(--accent-amber)]" />
            ) : (
              <Server className={`h-3 w-3 ${failed ? "text-[var(--accent-amber)]" : "text-[var(--accent-emerald)]"}`} />
            )}
            {failed ? "Offline" : result ? `FastAPI · ${result.durationMs} ms` : "Computing"}
          </span>
        </div>
        {failed && (
          <button
            type="button"
            onClick={retry}
            className="mb-4 min-h-10 rounded-xl border border-amber-500/60 bg-amber-500/15 px-3.5 text-xs font-semibold cursor-pointer"
          >
            Try again
          </button>
        )}
        {result ? (
          <div className={`transition-opacity ${loading || failed ? "opacity-50" : ""}`}>{children}</div>
        ) : (
          <div className="h-72 rounded-xl bg-[var(--bg-subtle)]/50" />
        )}
      </div>
      <div className="order-2 lg:order-1 lg:col-span-4 min-w-0 space-y-3.5">
        {controls}
        <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">{note}</p>
      </div>
    </div>
  );
}
