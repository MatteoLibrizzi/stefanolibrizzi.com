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
            03 · Academic Trajectory & Foundations
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Theory grounded in{" "}
            <span className="font-serif-display italic font-normal text-[var(--text-secondary)]">computation</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-6">
            {data.education.map((entry) => (
              <motion.div
                key={entry.degree}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono-tabular text-xs text-amber-500">
                    <GraduationCap className="h-3.5 w-3.5" />
                    {entry.period}
                  </span>
                  <span className="font-mono-tabular text-xs text-[var(--text-muted)]">{entry.location}</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{entry.degree}</h3>
                  <p className="text-sm text-[var(--text-secondary)] mt-0.5">{entry.institution}</p>
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{entry.focus}</p>
                <ul className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                  {entry.highlights.map((item) => (
                    <li key={item} className="text-xs text-[var(--text-muted)] flex gap-2">
                      <span className="text-amber-500">·</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}

            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)]">
                <Compass className="h-3.5 w-3.5 text-sky-400" />
                <span>Research Interests</span>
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

            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)]">
                <Layers className="h-3.5 w-3.5 text-emerald-400" />
                <span>Quantitative Stack</span>
              </div>
              <div className="space-y-3">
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
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-6 sm:p-7 h-full space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  <BookOpen className="h-3.5 w-3.5 text-amber-500" />
                  <span>Core Statistical Coursework</span>
                </div>
                <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                  {data.coursework.length} Modules
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {data.coursework.map((course) => (
                  <motion.div
                    key={course.code}
                    whileHover={{ y: -2 }}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono-tabular text-[11px]">
                        <span className="text-amber-500 font-semibold">{course.code}</span>
                        <span className="text-[var(--text-muted)]">{course.domain}</span>
                      </div>
                      <h4 className="text-sm font-semibold mt-1.5 leading-snug">{course.title}</h4>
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
          </div>
        </div>
      </div>
    </section>
  );
}
