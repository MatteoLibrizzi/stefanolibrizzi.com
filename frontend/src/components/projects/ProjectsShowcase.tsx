import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ExternalLink, X } from "lucide-react";
import type { ChartMotif, ProjectCategory, ProjectItem } from "../../content/schema";

interface ProjectsShowcaseProps {
  projects: ProjectItem[]
}

const CATEGORIES: ("All" | ProjectCategory)[] = [
  "All",
  "Bayesian & Inference",
  "Time Series & Econometrics",
  "Statistical Learning",
  "Simulation",
];

function MotifGraphic({ motif }: { motif: ChartMotif }) {
  if (motif === "posterior") {
    return (
      <svg viewBox="0 0 180 56" className="h-12 w-36 overflow-visible">
        <path d="M4 50 C35 50, 48 12, 74 12 C100 12, 112 50, 174 50" fill="none" stroke="#38BDF8" strokeWidth="2" />
        <path d="M4 50 C52 50, 74 6, 106 6 C138 6, 150 50, 176 50" fill="none" stroke="#F59E0B" strokeWidth="2.2" />
      </svg>
    );
  }
  if (motif === "timeseries") {
    return (
      <svg viewBox="0 0 180 56" className="h-12 w-36 overflow-visible">
        <path
          d="M4 36 L22 30 L38 40 L54 18 L70 44 L86 12 L104 34 L122 24 L142 29 L160 16 L176 22"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M4 46 L176 20"
          fill="none"
          stroke="#34D399"
          strokeWidth="1.3"
          strokeDasharray="3 3"
        />
      </svg>
    );
  }
  if (motif === "regression") {
    return (
      <svg viewBox="0 0 180 56" className="h-12 w-36 overflow-visible">
        <polygon points="8,44 172,10 172,24 8,52" fill="rgba(56, 189, 248, 0.16)" />
        <line x1="8" y1="48" x2="172" y2="17" stroke="#38BDF8" strokeWidth="2" />
        {[
          [22, 43],
          [48, 36],
          [74, 38],
          [98, 28],
          [126, 29],
          [152, 19],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="2.6" fill="#F59E0B" />
        ))}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 56" className="h-12 w-36 overflow-visible">
      <path d="M6 10 Q56 44 174 48" fill="none" stroke="#34D399" strokeWidth="2" />
      <path d="M6 26 Q62 46 174 49" fill="none" stroke="#F59E0B" strokeWidth="1.8" strokeDasharray="4 3" />
    </svg>
  );
}

export function ProjectsShowcase({ projects }: ProjectsShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<"All" | ProjectCategory>("All");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const visibleProjects = useMemo(
    () => (activeCategory === "All" ? projects : projects.filter((p) => p.category === activeCategory)),
    [activeCategory, projects],
  );

  return (
    <section id="projects" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-amber-500">
              02 · Selected Research & Case Studies
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              Empirical models &{" "}
              <span className="font-serif-display italic font-normal text-[var(--text-secondary)]">methodology</span>
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">
              Click any study to inspect the statistical formulation, diagnostics, and empirical outcomes.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5">
            {CATEGORIES.map((category) => {
              const selected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`relative rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    selected ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="project-filter-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project) => (
              <motion.article
                layout
                key={project.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25 }}
                onClick={() => setSelectedProject(project)}
                className="group rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-6 flex flex-col justify-between gap-6 hover:border-[var(--border-strong)] transition-colors cursor-pointer"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[11px] text-[var(--text-muted)]">
                        <span className="text-amber-500">{project.year}</span>
                        <span>·</span>
                        <span>{project.category}</span>
                      </div>
                      <span className="inline-block rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono-tabular text-[10px] text-[var(--text-muted)]">
                        {project.status}
                      </span>
                    </div>
                    <MotifGraphic motif={project.motif} />
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold tracking-tight group-hover:text-amber-500 transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-xs font-medium text-[var(--text-muted)] mt-1">{project.subtitle}</p>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed mt-3">{project.summary}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-3">
                    {project.metrics.map((metric) => (
                      <div key={metric.label}>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">{metric.label}</div>
                        <div className="font-mono-tabular text-xs sm:text-sm font-semibold text-[var(--text-primary)] mt-0.5">
                          {metric.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tools.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2.5 py-1 font-mono-tabular text-[11px] text-[var(--text-secondary)]"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-500 shrink-0">
                      <span>Details</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", stiffness: 340, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-2xl space-y-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono-tabular text-xs text-amber-500">
                    {selectedProject.year} · {selectedProject.category}
                  </p>
                  <h3 className="text-2xl font-semibold tracking-tight mt-1">{selectedProject.title}</h3>
                  <p className="text-sm text-[var(--text-muted)] mt-1">{selectedProject.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close modal"
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-4">
                {selectedProject.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="text-xs text-[var(--text-muted)]">{m.label}</div>
                    <div className="font-mono-tabular text-base font-semibold text-amber-500 mt-0.5">{m.value}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-4 text-sm leading-relaxed">
                <div>
                  <h4 className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Problem Statement
                  </h4>
                  <p className="text-[var(--text-secondary)]">{selectedProject.problem}</p>
                </div>
                <div>
                  <h4 className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Statistical Methodology
                  </h4>
                  <p className="text-[var(--text-secondary)]">{selectedProject.methodology}</p>
                </div>
                <div>
                  <h4 className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Empirical Outcome
                  </h4>
                  <p className="text-[var(--text-secondary)]">{selectedProject.outcome}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--border-subtle)]">
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono-tabular text-xs text-[var(--text-secondary)]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
                {selectedProject.repoUrl && (
                  <a
                    href={selectedProject.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
                  >
                    <span>Source Repository</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
