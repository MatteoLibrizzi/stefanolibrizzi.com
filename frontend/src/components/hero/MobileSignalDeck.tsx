import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

type SlideId = "simplex" | "conformal" | "backtest";

interface SlideMeta {
  id: SlideId
  shortLabel: string
  badge: string
  caption: string
  stat: string
}

const SLIDES: SlideMeta[] = [
  {
    id: "simplex",
    shortLabel: "K=3 Simplex",
    badge: "Ternary K-Means · IPF Study",
    caption: "Compositional Squat, Bench & Deadlift shares separate into three archetypes",
    stat: "35.6% SQ · 22.3% BP · 42.0% DL",
  },
  {
    id: "conformal",
    shortLabel: "Conformal UQ",
    badge: "Pruned PyTorch Nets · UniPD",
    caption: "Split conformal prediction restores calibrated 95% coverage on compressed models",
    stat: "P(Y ∈ C(X)) ≥ 1 - α",
  },
  {
    id: "backtest",
    shortLabel: "10k Audit",
    badge: "Out-of-Sample Benchmark Gate",
    caption: "Walk-forward evaluation on 10,040 unseen matches held back a non-beating model",
    stat: "n = 10,040 · Benchmark Held",
  },
];

function SimplexVisual() {
  return (
    <svg viewBox="0 0 300 175" className="w-full h-44 overflow-visible">
      <polygon
        points="150,16 54,154 246,154"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      <polygon
        points="150,52 92,136 208,136"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.09"
        strokeDasharray="3 3"
      />
      <line x1="150" y1="16" x2="150" y2="154" stroke="currentColor" strokeOpacity="0.08" />
      <line x1="54" y1="154" x2="198" y2="85" stroke="currentColor" strokeOpacity="0.08" />
      <line x1="246" y1="154" x2="102" y2="85" stroke="currentColor" strokeOpacity="0.08" />

      <motion.g
        animate={{ x: [0, 4, -3, 0], y: [0, -4, 2, 0], scale: [1, 1.07, 0.97, 1] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <circle cx="146" cy="76" r="24" fill="rgba(248, 113, 113, 0.22)" />
        <circle cx="146" cy="76" r="11" fill="rgba(248, 113, 113, 0.68)" />
        <circle cx="136" cy="69" r="3" fill="#FCA5A5" />
        <circle cx="156" cy="81" r="2.6" fill="#FCA5A5" />
      </motion.g>

      <motion.g
        animate={{ x: [0, -5, 3, 0], y: [0, 3, -3, 0], scale: [1, 0.96, 1.08, 1] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <circle cx="129" cy="112" r="25" fill="rgba(52, 211, 153, 0.2)" />
        <circle cx="129" cy="112" r="11.5" fill="rgba(52, 211, 153, 0.72)" />
        <circle cx="117" cy="121" r="2.8" fill="#6EE7B7" />
        <circle cx="137" cy="124" r="2.5" fill="#6EE7B7" />
      </motion.g>

      <motion.g
        animate={{ x: [0, 4, -2, 0], y: [0, 4, -2, 0], scale: [1, 1.06, 0.96, 1] }}
        transition={{ duration: 5.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <circle cx="169" cy="109" r="22" fill="rgba(56, 189, 248, 0.22)" />
        <circle cx="169" cy="109" r="10.5" fill="rgba(56, 189, 248, 0.76)" />
        <circle cx="180" cy="116" r="2.8" fill="#7DD3FC" />
      </motion.g>

      <text x="150" y="10" textAnchor="middle" className="fill-[var(--accent-cyan)] font-mono-tabular text-[10px]">
        % DL
      </text>
      <text x="44" y="164" textAnchor="end" className="fill-[var(--accent-emerald)] font-mono-tabular text-[10px]">
        % BP
      </text>
      <text x="256" y="164" textAnchor="start" className="fill-[var(--accent-amber)] font-mono-tabular text-[10px]">
        % SQ
      </text>
    </svg>
  );
}

function ConformalVisual() {
  return (
    <svg viewBox="0 0 300 175" className="w-full h-44 overflow-visible">
      <motion.path
        d="M16 120 C72 108, 118 42, 176 58 C222 70, 252 34, 286 28 L286 84 C252 88, 222 114, 176 102 C118 86, 72 146, 16 154 Z"
        fill="rgba(56, 189, 248, 0.2)"
        animate={{ opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d="M16 137 C72 127, 118 64, 176 80 C222 92, 252 61, 286 56"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="2.5"
        initial={{ pathLength: 0.2 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: "easeOut" }}
      />
      {[
        { cx: 44, cy: 131, delay: 0.1 },
        { cx: 92, cy: 102, delay: 0.25 },
        { cx: 142, cy: 73, delay: 0.4 },
        { cx: 194, cy: 86, delay: 0.55 },
        { cx: 244, cy: 69, delay: 0.7 },
      ].map((pt, idx) => (
        <motion.circle
          key={idx}
          cx={pt.cx}
          cy={pt.cy}
          r="4"
          fill="#F59E0B"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [1, 1.28, 1], opacity: 1 }}
          transition={{
            scale: { duration: 2.6, delay: pt.delay, repeat: Infinity, ease: "easeInOut" },
            opacity: { duration: 0.35, delay: pt.delay },
          }}
        />
      ))}
      <text x="20" y="28" className="fill-[var(--accent-cyan)] font-mono-tabular text-[10px]">
        95% Conformal Band C(X)
      </text>
    </svg>
  );
}

function BacktestVisual() {
  return (
    <svg viewBox="0 0 300 175" className="w-full h-44 overflow-visible">
      <line
        x1="18"
        y1="76"
        x2="284"
        y2="76"
        stroke="#34D399"
        strokeWidth="1.8"
        strokeDasharray="5 4"
      />
      <motion.path
        d="M18 118 L52 96 L86 104 L120 71 L154 85 L188 79 L222 91 L254 83 L284 88"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="2.5"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, ease: "easeOut" }}
      />
      <motion.circle
        cx="284"
        cy="88"
        r="4.5"
        fill="#F59E0B"
        animate={{ scale: [1, 1.4, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      <text x="22" y="66" className="fill-[var(--accent-emerald)] font-mono-tabular text-[10px]">
        Market / Baseline Benchmark
      </text>
      <text x="180" y="116" className="fill-[var(--accent-amber)] font-mono-tabular text-[10px]">
        Candidate Model Δ &lt; 0
      </text>
      <text x="18" y="160" className="fill-[var(--text-muted)] font-mono-tabular text-[10px]">
        t = 0
      </text>
      <text x="284" y="160" textAnchor="end" className="fill-[var(--text-muted)] font-mono-tabular text-[10px]">
        10,040 matches
      </text>
    </svg>
  );
}

export function MobileSignalDeck() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [pausedUntil, setPausedUntil] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      if (Date.now() < pausedUntil) return;
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [pausedUntil]);

  const activeSlide = SLIDES[activeIndex];

  const selectSlide = (idx: number) => {
    setActiveIndex(idx);
    // Pause auto-advance after a manual tap so the user can inspect the chosen card.
    setPausedUntil(Date.now() + 10000);
  };

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/85 p-4 backdrop-blur-xs space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)]/85 px-3 py-1 font-mono-tabular text-[11px] text-[var(--text-secondary)]">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
          <span>{activeSlide.badge}</span>
        </span>
        <span className="font-mono-tabular text-[10px] text-[var(--text-muted)]">Tap to switch</span>
      </div>

      <div className="relative rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/65 px-3 py-2 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
          >
            {activeSlide.id === "simplex" && <SimplexVisual />}
            {activeSlide.id === "conformal" && <ConformalVisual />}
            {activeSlide.id === "backtest" && <BacktestVisual />}
          </motion.div>
        </AnimatePresence>

        <div className="mt-1 pt-2 border-t border-[var(--border-subtle)] flex flex-col gap-0.5">
          <p className="text-xs text-[var(--text-secondary)] leading-snug">{activeSlide.caption}</p>
          <p className="font-mono-tabular text-[11px] font-medium text-[var(--accent-amber)]">{activeSlide.stat}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[var(--bg-subtle)] p-1 border border-[var(--border-subtle)]">
        {SLIDES.map((slide, idx) => {
          const selected = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => selectSlide(idx)}
              className={`relative min-h-10 rounded-xl px-2 py-1.5 font-mono-tabular text-[11px] font-medium transition-colors cursor-pointer ${
                selected ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
              }`}
            >
              {selected && (
                <motion.span
                  layoutId="mobile-signal-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] shadow-xs"
                />
              )}
              <span className="relative z-10">{slide.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
