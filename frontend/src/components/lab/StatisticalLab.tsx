import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Dumbbell, Scale, Target } from "lucide-react";
import { BenchmarkLab } from "./BenchmarkLab";
import { ConformalLab } from "./ConformalLab";
import { PowerliftingLab } from "./PowerliftingLab";

type LabTab = "conformal" | "football" | "powerlifting";

export function StatisticalLab() {
  const [activeTab, setActiveTab] = useState<LabTab>("conformal");

  return (
    <section id="lab" className="scroll-mt-20 py-12 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-6 sm:mb-8">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-[var(--accent-amber)]">
              01 · Interactive Laboratory
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              Results you can{" "}
              <span className="font-serif-display italic font-normal text-[var(--text-secondary)]">interrogate</span>
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">
              Three of my projects, running live on a Python API. Test whether prediction intervals survive neural network
              pruning, check a football model against the market, or find your own powerlifting profile.
            </p>
          </div>

          <div className="w-full sm:w-auto shrink-0 grid grid-cols-3 sm:inline-flex self-start lg:self-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5">
            {[
              { id: "conformal" as const, label: "Conformal Intervals", icon: Target },
              { id: "football" as const, label: "Beat the Benchmark", icon: Scale },
              { id: "powerlifting" as const, label: "Lifter Profile", icon: Dumbbell },
            ].map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative min-h-11 inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl px-2 sm:px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    selected ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="lab-tab-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)]"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5 text-[var(--accent-amber)] shrink-0 hidden sm:block" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-4 sm:p-7 shadow-sm">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
            >
              {activeTab === "conformal" && <ConformalLab />}
              {activeTab === "football" && <BenchmarkLab />}
              {activeTab === "powerlifting" && <PowerliftingLab />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
