import type { PortfolioData } from "./schema";

// Edit this file to add new projects, research updates, or links without touching UI or animation code.
export const portfolio: PortfolioData = {
  ownerName: "Stefano Librizzi",
  firstName: "Stefano",
  lastName: "Librizzi",
  roleTagline: "Data Science · Machine Learning · Quantitative Research",
  availabilityBadge: "Seeking Summer 2027 Internship (Jul - Oct 2027) · NL · IE · LU · BE · ES",
  heroHeadline: "I check whether models really beat the benchmark.",
  heroLead:
    "My own model for predicting football draws, tested out of sample on 10,040 matches, failed to beat the benchmark, so I did not deploy it. I am an M.Sc. Statistical Sciences student at Università di Padova (110/110 B.Sc. from Palermo, incoming Erasmus+ at Ghent University) working on conformal uncertainty for pruned neural networks and multi-agent reinforcement learning under communication delays.",
  location: "Padua, Veneto, Italy",
  email: "stefano.librizzi@gmail.com",
  internshipWindow: "Available July - October 2027",
  internshipBanner:
    "Seeking a Summer 2027 internship (available July - October 2027) in Data Science, Machine Learning, or Quantitative Research across the Netherlands, Ireland, Luxembourg, Belgium, or Spain.",
  heroStats: [
    { symbol: "110/110", label: "B.Sc. Palermo (2022 - 2025)", value: "Statistics & Data Analysis" },
    { symbol: "UniPD · UGent", label: "M.Sc. & Erasmus (2025 - 2027)", value: "Padova + Ghent University" },
    { symbol: "Jul - Oct 27", label: "Internship Availability", value: "NL · IE · LU · BE · ES" },
  ],
  researchInterests: [
    "Conformal Prediction & Calibrated Uncertainty",
    "Multi-Agent Reinforcement Learning (MARL)",
    "Neural Network Pruning & Compression",
    "Out-of-Sample Backtesting & Benchmark Audits",
    "Multivariate Clustering & Correspondence Analysis",
    "Confounding Control & Statistical Modeling",
  ],
  projects: [
    {
      id: "structural-profiles-in-powerlifting",
      title: "Structural Profiles in Powerlifting: A Statistical Analysis",
      subtitle: "Compositional K-Means clustering, Correspondence Analysis, and confounding control on OpenIPF data",
      category: "Multivariate Analysis",
      year: "2025",
      status: "Open-Source R Study & PDF Report",
      motif: "ternary",
      featured: true,
      imageUrl: "/projects/powerlifting-ternary.png",
      imageCaption: "Ternary simplex distribution of IPF athletes across Bench (% BP), Deadlift (% DL), and Squat (% SQ) shares.",
      summary:
        "Analyzed national-federation IPF competition records from the OpenPowerlifting dataset (2021 - 2025) to segment competitive lifters into structural archetypes based on each lift's share of total weight lifted rather than raw strength.",
      problem:
        "Comparing raw totals across body-weight and sex categories obscures biomechanical specialization, while aggregate performance scores can hide demographic confounding.",
      methodology:
        "Deduplicated post-2020 raw SBD athletes to peak Goodlift performances, transformed Squat, Bench Press, and Deadlift into compositional percentages (medians: 35.6% SQ, 22.3% BP, 42.0% DL), segmented standardized shares via K-Means (K = 3, combining Elbow WSS diagnostics with sport structure) in ggtern ternary space, mapped national specialization across 37 countries (90% coverage) using Chi-squared testing and FactoMineR Correspondence Analysis, and tested Goodlift differences via one-way ANOVA followed by sex-stratified density decomposition.",
      outcome:
        "Identified three distinct structural clusters (Squatters, Benchers, Deadlifters), uncovered clear geographical schools (Central/Northern Europe & Russia toward Benchers, Latin America toward Squatters, UK/Netherlands/New Zealand toward Deadlifters), and proved that the Bencher cluster's higher unadjusted Goodlift score (ANOVA p < 2e-16) is a confounding artifact of >90% male cluster membership. Controlling for sex equalizes Squatters and Benchers while Deadlifters score lower in both groups.",
      metrics: [
        { label: "Archetypes (K-Means)", value: "3 (Sq · Bp · Dl)" },
        { label: "CA Coverage", value: "37 Countries (90%)" },
        { label: "Confounder Found", value: ">90% Male in Bp" },
      ],
      tools: ["R", "R Markdown", "data.table", "dplyr", "ggplot2", "ggtern", "FactoMineR", "factoextra", "ANOVA"],
      repoUrl: "https://github.com/StefanoLibrizzi/Structural-Profiles-in-Powerlifting",
      reportUrl:
        "https://github.com/StefanoLibrizzi/Structural-Profiles-in-Powerlifting/blob/main/Structural_Profiles_in_Powerlifting.pdf",
    },
    {
      id: "conformal-pruned-neural-networks",
      title: "Calibrated Uncertainty on Pruned Neural Networks",
      subtitle: "Pairing model compression with distribution-free conformal prediction guarantees",
      category: "Machine Learning & UQ",
      year: "2026",
      status: "Team Research Project · UniPD",
      motif: "conformal",
      summary:
        "Investigated how weight pruning affects predictive calibration in deep neural networks and applied conformal prediction wrappers so compressed models still produce valid, calibrated uncertainty sets.",
      problem:
        "Sparsifying neural networks cuts memory and inference latency, yet pruning can distort softmax confidence and residual tails without warning downstream decision makers.",
      methodology:
        "Trained and pruned PyTorch neural architectures across sparsity levels, audited miscalibration on held-out splits, and calibrated prediction sets and intervals using split conformal nonconformity scores.",
      outcome:
        "Restored target finite-sample coverage across pruned networks while quantifying the tradeoff between compression ratio and conformal set size.",
      metrics: [
        { label: "Core Method", value: "Conformal Prediction" },
        { label: "Target Models", value: "Pruned PyTorch Nets" },
        { label: "Guarantee", value: "Finite-Sample Coverage" },
      ],
      tools: ["Python", "PyTorch", "scikit-learn", "Conformal Prediction", "Model Pruning"],
    },
    {
      id: "marl-communication-delays",
      title: "Multi-Agent Reinforcement Learning Under Communication Delays",
      subtitle: "Studying decentralized coordination when inter-agent messages arrive late",
      category: "Reinforcement Learning",
      year: "2026 - 2027",
      status: "M.Sc. Thesis Research · In Progress",
      motif: "marl",
      summary:
        "Master's thesis research at Università di Padova studying how communication latency destabilizes cooperative multi-agent reinforcement learning and how policies adapt to delayed observations.",
      problem:
        "Standard MARL benchmarks assume instantaneous message passing, an assumption that breaks in networked robotics, distributed control, and real-time markets.",
      methodology:
        "Formulating delayed-communication multi-agent environments in Python and PyTorch to benchmark policy robustness, state augmentation, and credit assignment across controlled latency regimes.",
      outcome:
        "Characterizing stability boundaries and coordination degradation curves as communication delay grows relative to environment dynamics.",
      metrics: [
        { label: "Research Track", value: "M.Sc. Thesis (UniPD)" },
        { label: "Domain", value: "Cooperative MARL" },
        { label: "Key Friction", value: "Stochastic Latency" },
      ],
      tools: ["Python", "PyTorch", "Multi-Agent RL", "Stochastic Control"],
    },
    {
      id: "football-benchmark-backtest",
      title: "Football Draw Prediction Model & 10,040-Match Benchmark Audit",
      subtitle: "Rigorous walk-forward backtesting and the discipline to withhold non-beating models",
      category: "Quantitative Backtesting",
      year: "2025",
      status: "Empirical Backtest Audit",
      motif: "backtest",
      summary:
        "Engineered a pipeline that forecasts the probability of a draw from about 36,700 historical matches, and evaluated it strictly out-of-sample on 10,040 of them against market-implied probabilities.",
      problem:
        "In noisy sports and financial domains, apparent in-sample accuracy and loose cross-validation routinely mask models that lose to calibrated baselines out of sample.",
      methodology:
        "Built leakage-free chronological feature pipelines in Python (pandas, scikit-learn) and scored season-by-season draw forecasts against benchmark probabilities on 10,040 unseen games (2019/20 - 2025/26).",
      outcome:
        "Out-of-sample evaluation showed the candidate model did not reliably beat the benchmark after accounting for baseline skill, leading to the deliberate decision not to deploy it.",
      metrics: [
        { label: "Out-of-Sample Test", value: "10,040 Matches" },
        { label: "Validation", value: "Out-of-Sample" },
        { label: "Decision", value: "No-Deploy (Benchmark Held)" },
      ],
      tools: ["Python", "pandas", "scikit-learn", "Backtesting", "Proper Scoring Rules"],
    },
  ],
  education: [
    {
      degree: "M.Sc. in Statistical Sciences",
      institution: "Università degli Studi di Padova",
      location: "Padua, Italy",
      period: "Sep 2025 - Nov 2027",
      badge: "Current · M.Sc. Candidate",
      focus:
        "Graduate focus on statistical learning, uncertainty quantification, and multi-agent reinforcement learning.",
      highlights: [
        "M.Sc. Thesis: Multi-agent reinforcement learning under communication delays.",
        "Team project: Calibrated uncertainty for pruned neural networks via conformal prediction.",
      ],
    },
    {
      degree: "Erasmus+ Exchange · Statistics and Data Science",
      institution: "Universiteit Gent (Ghent University)",
      location: "Ghent, Belgium",
      period: "Feb 2027 - Jul 2027",
      badge: "Incoming Erasmus+",
      focus:
        "International graduate mobility semester in Statistics and Data Science immediately preceding Summer 2027 internship availability.",
      highlights: [
        "Available directly following the Ghent semester (July - October 2027) for European internships.",
      ],
    },
    {
      degree: "B.Sc. in Statistics and Data Analysis",
      institution: "Università degli Studi di Palermo",
      location: "Palermo, Italy",
      period: "Sep 2022 - Jul 2025",
      badge: "Grade: 110/110",
      focus:
        "Rigorous training in probability, mathematical statistics, multivariate analysis, linear models, and R & Python computing.",
      highlights: [
        "Graduated with full marks (110/110).",
        "Completed full-time degree while working self-managed part-time delivery and hospitality shifts (2022 - 2024).",
      ],
    },
    {
      degree: "Erasmus+ Exchange · Statistics",
      institution: "Universidad de Valladolid",
      location: "Valladolid, Spain",
      period: "Feb 2024 - Jul 2024",
      badge: "Erasmus+ Mobility",
      focus:
        "Undergraduate exchange semester in statistical methods and applied data analysis taught in Spanish.",
      highlights: [
        "Developed full professional fluency in Spanish alongside international quantitative coursework.",
      ],
    },
  ],
  languages: [
    { language: "Italian", proficiency: "Native / Bilingual" },
    { language: "English", proficiency: "Full Professional", detail: "Cambridge English C1 Certified" },
    { language: "Spanish", proficiency: "Full Professional", detail: "Erasmus+ at Universidad de Valladolid" },
  ],
  skills: [
    {
      label: "Python & Machine Learning",
      items: ["Python", "PyTorch", "scikit-learn", "pandas", "Conformal Prediction", "Multi-Agent RL", "FastAPI"],
    },
    {
      label: "R & Statistical Modeling",
      items: ["R & R Markdown", "data.table & dplyr", "ggplot2 & ggtern", "FactoMineR & factoextra", "Cluster Analysis & ANOVA"],
    },
    {
      label: "Data & Engineering Workflow",
      items: ["SQL", "Git & GitHub Actions", "Out-of-Sample Backtesting", "LaTeX"],
    },
  ],
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/stefanolibrizzi", handle: "in/stefanolibrizzi" },
    { label: "GitHub", href: "https://github.com/StefanoLibrizzi", handle: "@StefanoLibrizzi" },
    { label: "Email", href: "mailto:stefano.librizzi@gmail.com", handle: "stefano.librizzi@gmail.com" },
  ],
};
