export type ProjectCategory =
  | "Multivariate Analysis"
  | "Bayesian & Simulation"
  | "Statistical Modeling";

export type ChartMotif = "ternary" | "posterior" | "timeseries" | "regression";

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
  focus: string
  highlights: string[]
}

export interface CourseItem {
  code: string
  title: string
  domain: "Multivariate" | "Inference" | "Modeling" | "Computation"
  topics: string[]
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
  internshipBanner: string
  heroStats: HeroStat[]
  researchInterests: string[]
  projects: ProjectItem[]
  education: EducationEntry[]
  coursework: CourseItem[]
  skills: SkillGroup[]
  socials: SocialLink[]
}
