import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ExternalLink, FileText, Github, X } from "lucide-react";
import type { ChartMotif, ProjectCategory, ProjectItem } from "../../content/schema";

interface ProjectsShowcaseProps {
  projects: ProjectItem[]
  githubProfileUrl: string
}

function MotifGraphic({ motif }: { motif: ChartMotif }) {
  if (motif === "ternary") {
    return (
      <svg viewBox="0 0 120 64" aria-hidden="true" className="h-11 w-24 sm:h-12 sm:w-28 overflow-visible shrink-0">
        <polygon points="60,6 16,58 104,58" fill="none" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.5" />
        <circle cx="58" cy="27" r="6" fill="rgba(248, 113, 113, 0.72)" />
        <circle cx="51" cy="40" r="6.5" fill="rgba(52, 211, 153, 0.72)" />
        <circle cx="67" cy="39" r="5.5" fill="rgba(56, 189, 248, 0.75)" />
      </svg>
    );
  }
  if (motif === "conformal") {
    return (
      <svg viewBox="0 0 160 56" aria-hidden="true" className="h-11 w-28 sm:h-12 sm:w-32 overflow-visible shrink-0">
        <path
          d="M8 42 C42 38, 84 14, 152 10 L152 28 C84 30, 42 48, 8 52 Z"
          fill="rgba(2, 132, 199, 0.2)"
        />
        <path d="M8 47 C42 43, 84 22, 152 19" fill="none" stroke="var(--accent-cyan)" strokeWidth="2.2" />
        <circle cx="44" cy="41" r="2.5" fill="var(--accent-amber)" />
        <circle cx="88" cy="26" r="2.5" fill="var(--accent-amber)" />
        <circle cx="130" cy="21" r="2.5" fill="var(--accent-amber)" />
      </svg>
    );
  }
  if (motif === "marl") {
    return (
      <svg viewBox="0 0 160 56" aria-hidden="true" className="h-11 w-28 sm:h-12 sm:w-32 overflow-visible shrink-0">
        <line x1="28" y1="16" x2="82" y2="42" stroke="var(--accent-amber)" strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1="82" y1="42" x2="134" y2="18" stroke="var(--accent-cyan)" strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1="28" y1="16" x2="134" y2="18" stroke="var(--accent-emerald)" strokeWidth="1.4" strokeOpacity="0.6" />
        <circle cx="28" cy="16" r="6" fill="var(--accent-amber)" />
        <circle cx="82" cy="42" r="6" fill="var(--accent-cyan)" />
        <circle cx="134" cy="18" r="6" fill="var(--accent-emerald)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 56" aria-hidden="true" className="h-11 w-28 sm:h-12 sm:w-32 overflow-visible shrink-0">
      <line x1="6" y1="26" x2="154" y2="26" stroke="var(--accent-emerald)" strokeWidth="1.8" strokeDasharray="4 3" />
      <path
        d="M6 34 L26 28 L44 32 L64 23 L84 29 L104 27 L126 31 L154 28"
        fill="none"
        stroke="var(--accent-amber)"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ProjectsShowcase({ projects, githubProfileUrl }: ProjectsShowcaseProps) {
  const categories = useMemo(() => {
    const present = Array.from(new Set(projects.map((p) => p.category)));
    return ["All" as const, ...present];
  }, [projects]);

  const [activeCategory, setActiveCategory] = useState<"All" | ProjectCategory>("All");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!selectedProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProject(null);
        lastTriggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedProject]);

  const openProject = (project: ProjectItem, trigger: HTMLElement | null) => {
    lastTriggerRef.current = trigger;
    setSelectedProject(project);
  };

  const closeProject = () => {
    setSelectedProject(null);
    window.setTimeout(() => lastTriggerRef.current?.focus(), 0);
  };

  const visibleProjects = useMemo(
    () => (activeCategory === "All" ? projects : projects.filter((p) => p.category === activeCategory)),
    [activeCategory, projects],
  );

  return (
    <section id="projects" className="scroll-mt-20 py-12 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-7 sm:mb-10">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-[var(--accent-amber)]">
              02 · Research & Empirical Projects
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              Models tested against{" "}
              <span className="font-serif-display italic font-normal text-[var(--text-secondary)]">strong baselines</span>
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">
              Tap or press Enter on any card to read the problem formulation, statistical pipeline, and conclusions.
            </p>
          </div>

          <div className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar">
            <div className="inline-flex sm:flex sm:flex-wrap gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5">
              {categories.map((category) => {
                const selected = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`relative min-h-10 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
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
        </div>

        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project) => {
              const isFeatured = Boolean(project.featured && project.imageUrl);
              return (
                <motion.article
                  layout
                  key={project.id}
                  tabIndex={0}
                  role="button"
                  aria-label={`Open details for ${project.title}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  onClick={(e) => openProject(project, e.currentTarget)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      if (e.target !== e.currentTarget) return;
                      e.preventDefault();
                      openProject(project, e.currentTarget);
                    }
                  }}
                  className={`group min-w-0 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-5 sm:p-7 hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-[var(--accent-amber)] transition-colors cursor-pointer ${
                    isFeatured
                      ? "md:col-span-2 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-center"
                      : "flex flex-col justify-between gap-5 sm:gap-6"
                  }`}
                >
                  <div className={isFeatured ? "lg:col-span-7 min-w-0 space-y-4 sm:space-y-5" : "min-w-0 space-y-4"}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[11px] text-[var(--text-muted)]">
                          <span className="text-[var(--accent-amber)] font-semibold">{project.year}</span>
                          <span>·</span>
                          <span>{project.category}</span>
                        </div>
                        <span className="inline-block rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono-tabular text-[10px] font-medium text-[var(--accent-amber)]">
                          {project.status}
                        </span>
                      </div>
                      {!isFeatured && <MotifGraphic motif={project.motif} />}
                    </div>

                    <div>
                      <h3 className="text-xl sm:text-2xl font-semibold tracking-tight group-hover:text-[var(--accent-amber)] transition-colors">
                        {project.title}
                      </h3>
                      <p className="text-xs sm:text-sm font-medium text-[var(--text-muted)] mt-1">{project.subtitle}</p>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed mt-3">{project.summary}</p>
                    </div>

                    {isFeatured && project.imageUrl && (
                      <div className="lg:hidden space-y-1.5">
                        <div className="rounded-2xl bg-white p-2.5 border border-[var(--border-subtle)] shadow-xs overflow-hidden">
                          <img
                            src={project.imageUrl}
                            alt={project.title}
                            loading="lazy"
                            className="w-full h-auto rounded-lg object-contain"
                          />
                        </div>
                        {project.imageCaption && (
                          <p className="font-mono-tabular text-[10px] text-[var(--text-muted)] px-1">
                            {project.imageCaption}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-3 sm:p-3.5">
                      {project.metrics.map((metric) => (
                        <div key={metric.label} className="flex sm:block items-center justify-between gap-2">
                          <div className="text-[11px] sm:text-[10px] text-[var(--text-muted)]">{metric.label}</div>
                          <div className="font-mono-tabular text-xs sm:text-sm font-semibold text-[var(--text-primary)] sm:mt-0.5">
                            {metric.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 pt-1">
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

                      <div className="flex flex-wrap items-center gap-2 pt-1 sm:pt-0">
                        {project.repoUrl && (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-amber-500/70 transition-colors"
                          >
                            <Github className="h-3.5 w-3.5" />
                            <span>GitHub</span>
                          </a>
                        )}
                        {project.reportUrl && (
                          <a
                            href={project.reportUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>PDF Report</span>
                          </a>
                        )}
                        <span className="inline-flex min-h-10 items-center gap-1 text-xs font-medium text-[var(--accent-amber)] pl-1 ml-auto sm:ml-0">
                          <span>Details</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>

                  {isFeatured && project.imageUrl && (
                    <div className="hidden lg:block lg:col-span-5 space-y-2">
                      <div className="rounded-2xl bg-white p-3 border border-[var(--border-subtle)] shadow-xs overflow-hidden">
                        <img
                          src={project.imageUrl}
                          alt={project.title}
                          loading="lazy"
                          className="w-full h-auto rounded-lg object-contain"
                        />
                      </div>
                      {project.imageCaption && (
                        <p className="font-mono-tabular text-[11px] text-[var(--text-muted)] px-1">
                          {project.imageCaption}
                        </p>
                      )}
                    </div>
                  )}
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>

        <div className="mt-6 flex sm:justify-end">
          <a
            href={githubProfileUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full sm:w-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Github className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
            <span>More repositories on github.com/StefanoLibrizzi</span>
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
        </div>
      </div>

      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeProject}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs p-0 sm:p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              initial={{ opacity: 0, y: 44 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 44 }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[90dvh] overscroll-contain overflow-y-auto rounded-t-3xl sm:rounded-3xl border-t sm:border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 sm:p-8 shadow-2xl space-y-5 sm:space-y-6"
            >
              <div className="sm:hidden h-1.5 w-11 rounded-full bg-[var(--border-strong)] mx-auto -mt-1" />

              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono-tabular text-xs font-medium text-[var(--accent-amber)]">
                    {selectedProject.year} · {selectedProject.category}
                  </p>
                  <h3 id="project-modal-title" className="text-xl sm:text-2xl font-semibold tracking-tight mt-1">
                    {selectedProject.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">{selectedProject.subtitle}</p>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeProject}
                  aria-label="Close modal"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {selectedProject.imageUrl && (
                <div className="rounded-2xl bg-white p-2.5 sm:p-3 border border-[var(--border-subtle)]">
                  <img
                    src={selectedProject.imageUrl}
                    alt={selectedProject.title}
                    className="w-full max-h-64 sm:max-h-72 object-contain mx-auto rounded-lg"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-3.5 sm:p-4">
                {selectedProject.metrics.map((m) => (
                  <div key={m.label} className="flex sm:block items-center justify-between gap-2">
                    <div className="text-xs text-[var(--text-muted)]">{m.label}</div>
                    <div className="font-mono-tabular text-sm sm:text-base font-semibold text-[var(--accent-amber)] sm:mt-0.5">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4 text-sm leading-relaxed">
                <div>
                  <h4 className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Research Question & Problem
                  </h4>
                  <p className="text-[var(--text-secondary)]">{selectedProject.problem}</p>
                </div>
                <div>
                  <h4 className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Statistical Pipeline & Methodology
                  </h4>
                  <p className="text-[var(--text-secondary)]">{selectedProject.methodology}</p>
                </div>
                <div>
                  <h4 className="font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Key Findings
                  </h4>
                  <p className="text-[var(--text-secondary)]">{selectedProject.outcome}</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-4 pt-4 pb-2 sm:pb-0 border-t border-[var(--border-subtle)]">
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
                <div className="grid grid-cols-2 sm:flex gap-2">
                  {selectedProject.repoUrl && (
                    <a
                      href={selectedProject.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-amber-500/70 transition-colors"
                    >
                      <Github className="h-3.5 w-3.5" />
                      <span>Repository</span>
                    </a>
                  )}
                  {selectedProject.reportUrl && (
                    <a
                      href={selectedProject.reportUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>PDF Report</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
