import { motion, useScroll, useSpring } from "motion/react";
import { Activity, Moon, Sun, Terminal } from "lucide-react";
import type { HealthResponse } from "../../api/types";

interface NavbarProps {
  ownerName: string
  activeSection: string
  theme: "dark" | "light"
  onToggleTheme: () => void
  apiHealth: HealthResponse | null
}

const NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "lab", label: "Interactive Lab" },
  { id: "projects", label: "Projects" },
  { id: "trajectory", label: "Trajectory" },
  { id: "contact", label: "Contact" },
];

export function Navbar({ ownerName, activeSection, theme, onToggleTheme, apiHealth }: NavbarProps) {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="h-[2px] origin-left bg-gradient-to-r from-amber-500 via-sky-400 to-emerald-400"
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-3">
        <nav
          aria-label="Primary"
          className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/85 px-4 py-2.5 backdrop-blur-md shadow-sm"
        >
          <a href="#overview" className="flex items-center gap-2.5 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] font-serif-display text-lg italic text-amber-500 transition-transform group-hover:scale-105">
              ∫
            </span>
            <span className="font-medium tracking-tight text-sm sm:text-base">{ownerName}</span>
          </a>

          <div className="hidden md:flex items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1 border border-[var(--border-subtle)]">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`relative px-3 py-1.5 text-xs font-medium transition-colors rounded-lg ${
                    isActive ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/api/docs"
              target="_blank"
              rel="noreferrer"
              title="Open interactive FastAPI Swagger documentation"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1.5 font-mono-tabular text-[11px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors"
            >
              {apiHealth ? (
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              ) : (
                <Terminal className="h-3 w-3 text-amber-500" />
              )}
              <span>{apiHealth ? `API · Py ${apiHealth.python.split(".").slice(0, 2).join(".")}` : "/api/docs"}</span>
              <Activity className="h-3 w-3 opacity-65" />
            </a>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-sky-600" />}
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
