export type ProjectCategory =
  | "Multivariate Analysis"
  | "Machine Learning & UQ"
  | "Reinforcement Learning"
  | "Quantitative Backtesting";

export type ChartMotif = "ternary" | "conformal" | "marl" | "backtest";

export interface ProjectMetric {
  label: string
  value: string
}

export interface ProjectItem {
  id: string
  title: string
  subtitle: string
  category: ProjectCategory
  year: string
  status: string
  motif: ChartMotif
  featured?: boolean
  imageUrl?: string
  imageCaption?: string
  summary: string
  problem: string
  methodology: string
  outcome: string
  metrics: ProjectMetric[]
  tools: string[]
  repoUrl?: string
  reportUrl?: string
}

export interface EducationEntry {
  degree: string
  institution: string
  location: string
  period: string
  badge?: string
  focus: string
  highlights: string[]
}

export interface LanguageItem {
  language: string
  proficiency: string
  detail?: string
}

export interface SkillGroup {
  label: string
  items: string[]
}

export interface SocialLink {
  label: string
  href: string
  handle: string
}

export interface HeroStat {
  symbol: string
  label: string
  value: string
}

export interface PortfolioData {
  ownerName: string
  firstName: string
  lastName: string
  roleTagline: string
  availabilityBadge: string
  heroHeadline: string
  heroLead: string
  location: string
  email: string
  internshipWindow: string
  internshipBanner: string
  heroStats: HeroStat[]
  researchInterests: string[]
  projects: ProjectItem[]
  education: EducationEntry[]
  languages: LanguageItem[]
  skills: SkillGroup[]
  socials: SocialLink[]
}
