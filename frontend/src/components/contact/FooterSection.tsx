import { ArrowUpRight, Mail, Terminal } from "lucide-react";
import type { PortfolioData } from "../../content/schema";

interface FooterSectionProps {
  data: PortfolioData
}

export function FooterSection({ data }: FooterSectionProps) {
  return (
    <footer id="contact" className="pt-16 pb-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-amber-500">
              04 · Collaborate & Connect
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              Open to research, internships, and{" "}
              <span className="font-serif-display italic font-normal text-amber-500">interesting data</span>.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">
              Reach out to discuss statistical modeling, academic projects, or quantitative roles.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <a
              href={`mailto:${data.email}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              <Mail className="h-4 w-4" />
              <span>{data.email}</span>
            </a>
            <div className="flex flex-wrap gap-2">
              {data.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--text-muted)] px-1">
          <p>
            © {new Date().getFullYear()} {data.ownerName} · {data.location}
          </p>
          <div className="flex flex-wrap items-center gap-4 font-mono-tabular text-[11px]">
            <span>Edit content in src/content/portfolio.ts</span>
            <a
              href="/api/docs"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-amber-500 transition-colors"
            >
              <Terminal className="h-3 w-3" />
              <span>FastAPI /api/docs</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
