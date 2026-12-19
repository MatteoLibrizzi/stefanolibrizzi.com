import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowDownRight, Briefcase, FlaskConical } from "lucide-react";
import type { PortfolioData } from "../../content/schema";
import { MobileSignalDeck } from "./MobileSignalDeck";
import { StochasticCanvas } from "./StochasticCanvas";

interface HeroSectionProps {
  data: PortfolioData
  theme: "dark" | "light"
}

const DESKTOP_POINTER_QUERY = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";

export function HeroSection({ data, theme }: HeroSectionProps) {
  const [usePointerCanvas, setUsePointerCanvas] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia(DESKTOP_POINTER_QUERY).matches;
  });

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_POINTER_QUERY);
    const onChange = () => setUsePointerCanvas(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <section id="overview" className="relative pt-24 sm:pt-32 lg:pt-36 pb-12 sm:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 min-w-0 space-y-5 sm:space-y-6">
            <motion.a
              href="#contact"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="inline-flex min-h-9 items-start sm:items-center gap-2.5 rounded-2xl sm:rounded-full border border-emerald-500/45 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-emerald-500/75 transition-colors leading-snug"
            >
              <span className="mt-1 sm:mt-0 h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span>{data.availabilityBadge}</span>
            </motion.a>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06, ease: "easeOut" }}
              className="space-y-2.5 sm:space-y-3"
            >
              <p className="font-mono-tabular text-[11px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[var(--text-muted)]">
                {data.roleTagline}
              </p>
              <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.05]">
                {data.firstName}{" "}
                <span className="font-serif-display italic font-normal text-[var(--accent-amber)]">
                  {data.lastName}
                </span>
              </h1>
              <p className="font-serif-display text-2xl sm:text-3xl text-[var(--text-secondary)] leading-snug pt-0.5">
                {data.heroHeadline}
              </p>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: "easeOut" }}
              className="max-w-xl text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]"
            >
              {data.heroLead}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.22, ease: "easeOut" }}
              className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1"
            >
              <motion.a
                whileTap={{ scale: 0.98 }}
                href="#projects"
                className="col-span-2 sm:col-span-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-sm hover:bg-amber-400 transition-colors"
              >
                <span>Featured Research</span>
                <ArrowDownRight className="h-4 w-4" />
              </motion.a>

              <motion.a
                whileTap={{ scale: 0.98 }}
                href="#contact"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <Briefcase className="h-4 w-4 text-[var(--accent-emerald)] shrink-0" />
                <span>Internships</span>
              </motion.a>

              <motion.a
                whileTap={{ scale: 0.98 }}
                href="#lab"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 px-4 py-2.5 text-xs sm:text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <FlaskConical className="h-4 w-4 text-[var(--accent-cyan)] shrink-0" />
                <span>Interactive Lab</span>
              </motion.a>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.12, ease: "easeOut" }}
            className="lg:col-span-5 min-w-0"
          >
            {usePointerCanvas ? <StochasticCanvas theme={theme} /> : <MobileSignalDeck />}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.28 }}
          className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4"
        >
          {data.heroStats.map((stat) => (
            <a
              key={stat.label}
              href="#trajectory"
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3 hover:border-[var(--border-strong)] transition-colors"
            >
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs text-[var(--text-muted)] uppercase tracking-wider">{stat.label}</p>
                <p className="mt-0.5 sm:mt-1 text-sm font-medium text-[var(--text-primary)] truncate">{stat.value}</p>
              </div>
              <span className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1.5 font-mono-tabular text-xs font-medium text-[var(--accent-amber)] shrink-0">
                {stat.symbol}
              </span>
            </a>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
