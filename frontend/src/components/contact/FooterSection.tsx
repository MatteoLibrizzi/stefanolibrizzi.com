import { ArrowUpRight, Briefcase, Mail, Terminal } from "lucide-react";
import type { PortfolioData } from "../../content/schema";

interface FooterSectionProps {
  data: PortfolioData
}

export function FooterSection({ data }: FooterSectionProps) {
  return (
    <footer id="contact" className="scroll-mt-20 pt-12 sm:pt-16 pb-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8">
          <div className="space-y-3 sm:space-y-3.5 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/45 bg-emerald-500/10 px-3 py-1 font-mono-tabular text-[11px] font-medium text-[var(--accent-emerald)]">
              <Briefcase className="h-3.5 w-3.5 shrink-0" />
              <span>{data.internshipWindow} · Summer 2027 Internship</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight">
              Hiring for{" "}
              <span className="font-serif-display italic font-normal text-[var(--accent-amber)]">
                Data Science, ML, or Quant Research
              </span>
              ?
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {data.internshipBanner}
            </p>
          </div>

          <div className="w-full lg:w-auto flex flex-col gap-3 shrink-0">
            <a
              href={`mailto:${data.email}`}
              className="w-full inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
            >
              <Mail className="h-4 w-4 shrink-0" />
              <span className="truncate">{data.email}</span>
            </a>
            <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-2">
              {data.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4 text-xs text-[var(--text-muted)] px-1">
          <p>
            © {new Date().getFullYear()} {data.ownerName} · {data.location}
          </p>
          <div className="flex flex-wrap items-center gap-4 font-mono-tabular text-[11px]">
            <a
              href="https://github.com/StefanoLibrizzi"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-9 items-center hover:text-[var(--text-primary)] transition-colors"
            >
              github.com/StefanoLibrizzi
            </a>
            <a
              href="/api/docs"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-9 items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--accent-amber)] transition-colors"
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
