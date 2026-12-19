import { useEffect, useState } from "react";
import { checkApiHealth } from "./api/client";
import type { HealthResponse } from "./api/types";
import { FooterSection } from "./components/contact/FooterSection";
import { HeroSection } from "./components/hero/HeroSection";
import { StatisticalLab } from "./components/lab/StatisticalLab";
import { Navbar } from "./components/layout/Navbar";
import { ProjectsShowcase } from "./components/projects/ProjectsShowcase";
import { AcademicSection } from "./components/trajectory/AcademicSection";
import { portfolio } from "./content/portfolio";

const SECTION_IDS = ["overview", "lab", "projects", "trajectory", "contact"];

export function App() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = window.localStorage.getItem("stefano-theme");
    return saved === "light" ? "light" : "dark";
  });
  const [activeSection, setActiveSection] = useState<string>("overview");
  const [apiHealth, setApiHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    window.localStorage.setItem("stefano-theme", theme);
  }, [theme]);

  useEffect(() => {
    checkApiHealth().then(setApiHealth);
  }, []);

  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.3, 0.6] },
    );
    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-coordinate-grid relative selection:bg-amber-500/30">
      <Navbar
        ownerName={portfolio.ownerName}
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        apiHealth={apiHealth}
      />
      <main>
        <HeroSection data={portfolio} theme={theme} />
        <StatisticalLab />
        <ProjectsShowcase
          projects={portfolio.projects}
          githubProfileUrl={portfolio.socials.find((s) => s.label === "GitHub")?.href ?? "https://github.com/StefanoLibrizzi"}
        />
        <AcademicSection data={portfolio} />
      </main>
      <FooterSection data={portfolio} />
    </div>
  );
}
