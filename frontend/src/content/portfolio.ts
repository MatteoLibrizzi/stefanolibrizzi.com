import type { PortfolioData } from "./schema";

// Edit this file to add new projects, courses, or updates without touching UI or animation code.
export const portfolio: PortfolioData = {
  ownerName: "Stefano Librizzi",
  firstName: "Stefano",
  lastName: "Librizzi",
  roleTagline: "Statistical Sciences · Multivariate Analysis · Quantitative Modeling",
  availabilityBadge: "M.Sc. Statistics @ Università di Padova · Seeking an Internship",
  heroHeadline: "Uncovering structure in complex empirical data.",
  heroLead:
    "I am a Master's student in Statistical Sciences at Università degli Studi di Padova, following a B.Sc. at Università degli Studi di Palermo and an Erasmus exchange at Ghent University. I work with multivariate clustering, dimension reduction, and inferential modeling in R and Python, and I am looking for an internship in statistics, data science, or quantitative analytics.",
  location: "Padua, Italy",
  email: "stefano.librizzi@gmail.com",
  internshipBanner:
    "Available for a statistics, data science, or quantitative research internship across Europe. Reach out directly via email or LinkedIn.",
  heroStats: [
    { symbol: "UniPD", label: "M.Sc. (In Progress)", value: "Università degli Studi di Padova" },
    { symbol: "UGent", label: "Erasmus Exchange", value: "Ghent University, Belgium" },
    { symbol: "UniPA", label: "B.Sc. Graduate", value: "Università degli Studi di Palermo" },
  ],
  researchInterests: [
    "Cluster & Multivariate Analysis",
    "Correspondence Analysis",
    "Confounding & Stratified Inference",
    "Compositional Data",
    "Reproducible Statistical Reporting",
    "Applied Data Science",
  ],
  projects: [
    {
      id: "structural-profiles-in-powerlifting",
      title: "Structural Profiles in Powerlifting: A Statistical Analysis",
      subtitle: "Compositional K-Means clustering, Correspondence Analysis, and confounding control on OpenIPF data",
      category: "Multivariate Analysis",
      year: "2025",
      status: "Published Study & R Markdown Report",
      motif: "ternary",
      featured: true,
      imageUrl: "/projects/powerlifting-ternary.png",
      imageCaption: "Ternary simplex distribution of IPF athletes across Bench (% BP), Deadlift (% DL), and Squat (% SQ) shares.",
      summary:
        "Analyzed national-federation IPF competition records from the OpenPowerlifting dataset (2021-2025) to segment competitive lifters into structural archetypes based on each lift's share of total weight lifted rather than absolute strength.",
      problem:
        "Comparing raw totals across body-weight and sex categories obscures biomechanical and training specialization, while aggregate performance scores can hide demographic confounding.",
      methodology:
        "Deduplicated post-2020 raw SBD athletes to peak Goodlift performances, transformed Squat, Bench Press, and Deadlift into compositional percentages (medians: 35.6% SQ, 22.3% BP, 42.0% DL), segmented standardized shares via K-Means (K = 3, combining Elbow WSS diagnostics with sport structure) in ggtern ternary space, mapped national specialization across 37 countries (90% coverage) using Chi-squared testing and FactoMineR Correspondence Analysis, and tested Goodlift differences via one-way ANOVA followed by sex-stratified density decomposition.",
      outcome:
        "Identified three distinct structural clusters (Squatters, Benchers, Deadlifters), uncovered strong geographical schools (Central/Northern Europe & Russia toward Benchers, Latin America toward Deadlifters, UK/Netherlands/New Zealand toward Squatters), and proved that the Bencher cluster's higher unadjusted Goodlift score (ANOVA p < 2e-16) is a confounding artifact of >90% male cluster membership. Controlling for sex equalizes Squatters and Benchers while Deadlifters score lower in both groups.",
      metrics: [
        { label: "Archetypes (K-Means)", value: "3 (Sq · Bp · Dl)" },
        { label: "CA Coverage", value: "37 Countries (90%)" },
        { label: "Confounder Uncovered", value: ">90% Male in Bp" },
      ],
      tools: ["R", "R Markdown", "data.table", "dplyr", "ggplot2", "ggtern", "FactoMineR", "factoextra", "ANOVA"],
      repoUrl: "https://github.com/StefanoLibrizzi/Structural-Profiles-in-Powerlifting",
      reportUrl:
        "https://github.com/StefanoLibrizzi/Structural-Profiles-in-Powerlifting/blob/main/Structural_Profiles_in_Powerlifting.pdf",
    },
    {
      id: "interactive-statistical-lab",
      title: "Interactive Statistical Simulation Lab & FastAPI Service",
      subtitle: "Browser-based sampling distributions paired with a serverless Python inference API",
      category: "Bayesian & Simulation",
      year: "2026",
      status: "Live on This Site",
      motif: "posterior",
      summary:
        "Full-stack quantitative playground powering this portfolio: pairs a 60fps Central Limit Theorem resampling visualizer in TypeScript with a Python 3.12 FastAPI Lambda backend computing conjugate Beta-Binomial posteriors and non-parametric bootstrap intervals.",
      problem:
        "Static notebooks show fixed parameter snapshots, making it harder to build geometric intuition for sample-size convergence, prior sensitivity, and credible intervals.",
      methodology:
        "Implemented exact log-gamma Beta density evaluation and Monte Carlo posterior comparison endpoints in FastAPI (/api/v1/stats/bayesian-ab and /api/v1/stats/bootstrap) behind CloudFront and HTTP API Gateway, alongside client-side distribution samplers.",
      outcome:
        "Provides a live sandbox where visitors can test posterior lift probabilities and limit theorems directly in the browser, and serves as an extensible API foundation for future statistical models.",
      metrics: [
        { label: "Backend Runtime", value: "Python 3.12 · FastAPI" },
        { label: "Monte Carlo Grid", value: "12,000 draws / call" },
        { label: "OpenAPI Docs", value: "Live at /api/docs" },
      ],
      tools: ["Python", "FastAPI", "TypeScript", "React", "Monte Carlo", "Bootstrap"],
      repoUrl: "https://github.com/MatteoLibrizzi/stefanolibrizzi.com",
      reportUrl: "/api/docs",
    },
  ],
  education: [
    {
      degree: "M.Sc. in Statistical Sciences",
      institution: "Università degli Studi di Padova",
      location: "Padua, Italy",
      period: "In Progress",
      focus:
        "Graduate training in advanced statistical modeling, multivariate data analysis, statistical learning, and computational inference.",
      highlights: [
        "Developing empirical statistical analyses and reproducible research pipelines in R and Python.",
        "Actively seeking an internship to apply statistical modeling and data analysis to real-world problems.",
      ],
    },
    {
      degree: "Erasmus+ Mobility Programme",
      institution: "Ghent University (Universiteit Gent)",
      location: "Ghent, Belgium",
      period: "Erasmus Exchange",
      focus:
        "International exchange in quantitative methods, applied statistics, and collaborative empirical coursework conducted in English.",
      highlights: [
        "Broadened statistical training within one of Europe's leading quantitative research universities.",
      ],
    },
    {
      degree: "B.Sc. in Statistics",
      institution: "Università degli Studi di Palermo",
      location: "Palermo, Italy",
      period: "Completed",
      focus:
        "Undergraduate foundation in probability theory, mathematical statistics, linear models, exploratory data analysis, and R programming.",
      highlights: [
        "Built rigorous grounding in parametric and non-parametric inference, experimental analysis, and statistical computing.",
      ],
    },
  ],
  coursework: [
    {
      code: "MULTIVAR",
      title: "Multivariate Data Analysis & Unsupervised Learning",
      domain: "Multivariate",
      topics: ["K-Means & Hierarchical Clustering", "PCA", "Correspondence Analysis", "Compositional Plots"],
    },
    {
      code: "INFERENCE",
      title: "Statistical Inference & Hypothesis Testing",
      domain: "Inference",
      topics: ["Likelihood Theory", "ANOVA & Linear Contrasts", "Chi-Squared Tests", "Confounding Control"],
    },
    {
      code: "MODELS",
      title: "Linear & Generalized Linear Models",
      domain: "Modeling",
      topics: ["Multiple Regression", "Logistic & Poisson GLM", "Model Diagnostics", "Stratified Analysis"],
    },
    {
      code: "PROB",
      title: "Probability Theory & Stochastic Foundations",
      domain: "Inference",
      topics: ["Limit Theorems", "Multivariate Distributions", "Conditional Expectation", "Asymptotics"],
    },
    {
      code: "STAT-COMP",
      title: "Statistical Computing & Reproducible Reporting",
      domain: "Computation",
      topics: ["R & RStudio", "R Markdown & Knitr", "High-Volume data.table", "Simulation"],
    },
    {
      code: "STAT-LEARN",
      title: "Statistical Learning & Predictive Modeling",
      domain: "Modeling",
      topics: ["Cross-Validation", "Regularization", "Classification", "Resampling & Bootstrap"],
    },
  ],
  skills: [
    {
      label: "R Ecosystem (Primary)",
      items: ["R & R Markdown", "dplyr & tidyr", "data.table", "ggplot2, ggtern & patchwork", "FactoMineR & factoextra", "cluster"],
    },
    {
      label: "Statistical Methods",
      items: ["Cluster Analysis (K-Means)", "Correspondence Analysis", "ANOVA & Contingency Tables", "Confounding & Stratification", "Regression & GLM"],
    },
    {
      label: "Programming & Tools",
      items: ["Python", "SQL", "Git & GitHub", "LaTeX", "Plotly"],
    },
  ],
  socials: [
    { label: "GitHub", href: "https://github.com/StefanoLibrizzi", handle: "@StefanoLibrizzi" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/stefanolibrizzi", handle: "in/stefanolibrizzi" },
    { label: "Email", href: "mailto:stefano.librizzi@gmail.com", handle: "stefano.librizzi@gmail.com" },
  ],
};
