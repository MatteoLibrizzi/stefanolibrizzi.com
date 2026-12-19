import { motion } from "motion/react";
import { ArrowDownRight, Briefcase, FlaskConical } from "lucide-react";
import type { PortfolioData } from "../../content/schema";
import { StochasticCanvas } from "./StochasticCanvas";

interface HeroSectionProps {
  data: PortfolioData
  theme: "dark" | "light"
}

export function HeroSection({ data, theme }: HeroSectionProps) {
  return (
    <section id="overview" className="relative pt-28 sm:pt-36 pb-16 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <motion.a
              href="#contact"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-emerald-500/70 transition-colors"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{data.availabilityBadge}</span>
            </motion.a>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06, ease: "easeOut" }}
              className="space-y-3"
            >
              <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                {data.roleTagline}
              </p>
              <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.05]">
                {data.firstName}{" "}
                <span className="font-serif-display italic font-normal text-amber-500">{data.lastName}</span>
              </h1>
              <p className="font-serif-display text-2xl sm:text-3xl text-[var(--text-secondary)] leading-snug pt-1">
                {data.heroHeadline}
              </p>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: "easeOut" }}
              className="max-w-xl text-base leading-relaxed text-[var(--text-secondary)]"
            >
              {data.heroLead}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.22, ease: "easeOut" }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                href="#projects"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-sm hover:bg-amber-400 transition-colors"
              >
                <span>Featured Research</span>
                <ArrowDownRight className="h-4 w-4" />
              </motion.a>

              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                href="#contact"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <Briefcase className="h-4 w-4 text-emerald-400" />
                <span>Internship Inquiry</span>
              </motion.a>

              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                href="#lab"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <FlaskConical className="h-4 w-4 text-sky-400" />
                <span>Interactive Lab</span>
              </motion.a>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.12, ease: "easeOut" }}
            className="lg:col-span-5"
          >
            <StochasticCanvas theme={theme} />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.28 }}
          className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          {data.heroStats.map((stat) => (
            <a
              key={stat.label}
              href="#trajectory"
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 px-5 py-4 flex items-center justify-between gap-4 hover:border-[var(--border-strong)] transition-colors"
            >
              <div>
                <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider">{stat.label}</p>
                <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">{stat.value}</p>
              </div>
              <span className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 font-mono-tabular text-xs text-amber-500 shrink-0">
                {stat.symbol}
              </span>
            </a>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
