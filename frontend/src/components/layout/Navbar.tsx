import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Activity, Menu, Moon, Sun, Terminal, X } from "lucide-react";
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="h-[2px] origin-left bg-gradient-to-r from-amber-500 via-sky-400 to-emerald-400"
      />
      <div className="mx-auto max-w-6xl px-3.5 sm:px-6 pt-2.5 sm:pt-3">
        <nav
          aria-label="Primary"
          className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/90 px-3.5 sm:px-4 py-2 sm:py-2.5 backdrop-blur-md shadow-sm"
        >
          <a
            href="#overview"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 min-h-10 group"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] font-serif-display text-lg italic text-amber-500">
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

          <div className="flex items-center gap-1.5 sm:gap-2">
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
              className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-xl sm:rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-sky-600" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4 text-amber-500" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="md:hidden mt-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)]/95 p-2.5 backdrop-blur-lg shadow-xl"
            >
              <div className="grid grid-cols-1 gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)]"
                          : "text-[var(--text-secondary)] active:bg-[var(--bg-subtle)]"
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && <span className="h-2 w-2 rounded-full bg-amber-500" />}
                    </a>
                  );
                })}
                <a
                  href="/api/docs"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-1 flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 px-3.5 py-2.5 font-mono-tabular text-xs text-[var(--text-secondary)]"
                >
                  <span className="inline-flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${apiHealth ? "bg-emerald-400" : "bg-amber-500"}`} />
                    <span>{apiHealth ? `FastAPI Live (Py ${apiHealth.python.split(".").slice(0, 2).join(".")})` : "FastAPI Swagger /api/docs"}</span>
                  </span>
                  <Activity className="h-3.5 w-3.5 opacity-70" />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
