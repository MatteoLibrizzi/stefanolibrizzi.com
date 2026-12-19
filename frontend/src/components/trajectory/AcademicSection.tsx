import { motion } from "motion/react";
import { BookOpen, Compass, GraduationCap, Layers } from "lucide-react";
import type { PortfolioData } from "../../content/schema";

interface AcademicSectionProps {
  data: PortfolioData
}

export function AcademicSection({ data }: AcademicSectionProps) {
  return (
    <section id="trajectory" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
        <div className="space-y-2 max-w-2xl">
          <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-amber-500">
            03 · Education & Quantitative Toolkit
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Palermo, Ghent, and{" "}
            <span className="font-serif-display italic font-normal text-[var(--text-secondary)]">Padua</span>
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">
            Academic training in statistical theory, multivariate methodology, and empirical computation across Italy
            and Belgium.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            {data.education.map((entry, idx) => (
              <motion.div
                key={`${entry.institution}-${entry.degree}`}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: idx * 0.06 }}
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono-tabular text-xs ${
                      idx === 0
                        ? "border-amber-500/50 bg-amber-500/10 text-amber-500"
                        : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                    }`}
                  >
                    <GraduationCap className="h-3.5 w-3.5" />
                    {entry.period}
                  </span>
                  <span className="font-mono-tabular text-xs text-[var(--text-muted)]">{entry.location}</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{entry.degree}</h3>
                  <p className="text-sm font-medium text-amber-500/90 mt-0.5">{entry.institution}</p>
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{entry.focus}</p>
                <ul className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
                  {entry.highlights.map((item) => (
                    <li key={item} className="text-xs text-[var(--text-muted)] flex gap-2">
                      <span className="text-amber-500">·</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)]">
                <Layers className="h-3.5 w-3.5 text-emerald-400" />
                <span>Technical & Statistical Stack</span>
              </div>
              <div className="space-y-3.5">
                {data.skills.map((group) => (
                  <div key={group.label}>
                    <div className="text-xs font-semibold text-[var(--text-primary)] mb-1.5">{group.label}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2.5 py-1 font-mono-tabular text-[11px] text-[var(--text-secondary)]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  <BookOpen className="h-3.5 w-3.5 text-amber-500" />
                  <span>Core Domains</span>
                </div>
                <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                  {data.coursework.length} Areas
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {data.coursework.map((course) => (
                  <motion.div
                    key={course.code}
                    whileHover={{ y: -2 }}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono-tabular text-[10px]">
                        <span className="text-amber-500 font-semibold">{course.code}</span>
                        <span className="text-[var(--text-muted)]">{course.domain}</span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-semibold mt-1 leading-snug">{course.title}</h4>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {course.topics.map((topic) => (
                        <span
                          key={topic}
                          className="rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] text-[var(--text-secondary)]"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)]">
                <Compass className="h-3.5 w-3.5 text-sky-400" />
                <span>Focus Areas</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {data.researchInterests.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
