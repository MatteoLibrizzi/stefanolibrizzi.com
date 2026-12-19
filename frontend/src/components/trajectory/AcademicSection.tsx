import { motion } from "motion/react";
import { Award, Compass, Globe, GraduationCap, Layers } from "lucide-react";
import type { PortfolioData } from "../../content/schema";

interface AcademicSectionProps {
  data: PortfolioData
}

export function AcademicSection({ data }: AcademicSectionProps) {
  return (
    <section id="trajectory" className="scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-12">
        <div className="space-y-2 max-w-2xl">
          <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-[var(--accent-amber)]">
            03 · Education, Mobility & Toolkit
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Palermo, Valladolid, Padua, and{" "}
            <span className="font-serif-display italic font-normal text-[var(--text-secondary)]">Ghent</span>
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">
            Academic training across four European universities in statistical theory, machine learning, and empirical
            data analysis.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 min-w-0 space-y-4">
            {data.education.map((entry, idx) => (
              <motion.div
                key={`${entry.institution}-${entry.degree}`}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: idx * 0.05 }}
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono-tabular text-xs text-[var(--text-secondary)]">
                      <GraduationCap className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
                      {entry.period}
                    </span>
                    {entry.badge && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/45 bg-amber-500/10 px-2.5 py-1 font-mono-tabular text-xs font-semibold text-[var(--accent-amber)]">
                        <Award className="h-3 w-3" />
                        {entry.badge}
                      </span>
                    )}
                  </div>
                  <span className="font-mono-tabular text-xs text-[var(--text-muted)]">{entry.location}</span>
                </div>

                <div>
                  <h3 className="text-lg font-semibold">{entry.degree}</h3>
                  <p className="text-sm font-medium text-[var(--text-secondary)] mt-0.5">{entry.institution}</p>
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{entry.focus}</p>

                <ul className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
                  {entry.highlights.map((item) => (
                    <li key={item} className="text-xs text-[var(--text-muted)] flex gap-2">
                      <span className="text-[var(--accent-amber)]">·</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

          <div className="lg:col-span-5 min-w-0 space-y-6">
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)]">
                <Layers className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
                <span>Technical Stack</span>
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
              <div className="flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)]">
                <Globe className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
                <span>Languages & Certifications</span>
              </div>
              <div className="space-y-2.5">
                {data.languages.map((item) => (
                  <div
                    key={item.language}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-primary)]">{item.language}</div>
                      {item.detail && <div className="text-xs text-[var(--text-muted)] mt-0.5">{item.detail}</div>}
                    </div>
                    <span className="font-mono-tabular text-xs font-medium text-[var(--accent-amber)] shrink-0">
                      {item.proficiency}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-wider text-[var(--text-muted)]">
                <Compass className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
                <span>Research & Modeling Focus</span>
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
