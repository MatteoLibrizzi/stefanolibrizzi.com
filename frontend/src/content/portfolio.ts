import type { PortfolioData } from "./schema";

// Edit this file to customize every section of the site without touching UI or animation code.
export const portfolio: PortfolioData = {
  ownerName: "Stefano Librizzi",
  firstName: "Stefano",
  lastName: "Librizzi",
  roleTagline: "Statistics · Probabilistic Modeling · Quantitative Inference",
  availabilityBadge: "Studying Statistics · Open to Research & Internships",
  heroHeadline: "Turning uncertainty into calibrated decisions.",
  heroLead:
    "I study mathematical and applied statistics, with a focus on Bayesian inference, stochastic simulation, and interpretable predictive models. Every estimate belongs with an honest measure of its uncertainty.",
  location: "Italy · Europe",
  email: "hello@stefanolibrizzi.com",
  heroStats: [
    { symbol: "E[θ|y]", label: "Primary Lens", value: "Bayesian & Frequentist Inference" },
    { symbol: "R · Py", label: "Core Stack", value: "R, Python, SQL, Stan & LaTeX" },
    { symbol: "API v1", label: "Live Backend", value: "Serverless FastAPI Lab" },
  ],
  researchInterests: [
    "Bayesian Hierarchical Modeling",
    "Causal Inference & Experimental Design",
    "Volatility & State-Space Time Series",
    "Monte Carlo & Bootstrap Resampling",
    "High-Dimensional Regularization",
  ],
  projects: [
    {
      id: "hierarchical-bayesian-pooling",
      title: "Hierarchical Partial Pooling Across Sparse Cohorts",
      subtitle: "Shrinkage estimation under unbalanced sample sizes",
      category: "Bayesian & Inference",
      year: "2026",
      status: "Sample Project · Editable",
      motif: "posterior",
      summary:
        "Built a multilevel Beta-Binomial and Normal-Normal model comparing no-pooling MLEs against empirical and full Bayesian shrinkage on small-sample regional cohorts.",
      problem:
        "Independent maximum-likelihood estimates swing wildly in low-count strata, causing false rankings when sample sizes vary by two orders of magnitude.",
      methodology:
        "Specified hyperpriors over group-level location and scale, sampled the joint posterior via Hamiltonian Monte Carlo, and audited calibration with posterior predictive checks and Pareto-k diagnostics.",
      outcome:
        "Reduced out-of-sample Brier score by 24% on held-out small strata while preserving 94.6% empirical coverage on nominal 95% credible intervals.",
      metrics: [
        { label: "Brier Reduction", value: "-24.0%" },
        { label: "95% CI Coverage", value: "94.6%" },
        { label: "Effective Sample ESS", value: "> 2,800" },
      ],
      tools: ["Python", "PyMC / Stan", "ArviZ", "MCMC"],
      repoUrl: "https://github.com",
    },
    {
      id: "regime-switching-volatility",
      title: "Regime-Switching GARCH & Macro Volatility Forecasting",
      subtitle: "Capturing structural breaks and fat-tailed return innovations",
      category: "Time Series & Econometrics",
      year: "2026",
      status: "Sample Project · Editable",
      motif: "timeseries",
      summary:
        "Modeled heavy-tailed financial and macroeconomic series with Student-t GARCH(1,1) and two-state Markov switching to separate calm drift from high-volatility shocks.",
      problem:
        "Single-regime Gaussian ARMA baselines underestimate tail quantiles during macro announcements and clustering episodes.",
      methodology:
        "Estimated filtered state probabilities via Hamilton's filter, compared Student-t degrees of freedom by AIC/BIC, and evaluated rolling 1-step and 5-step Value-at-Risk exceedances with Kupiec's likelihood-ratio test.",
      outcome:
        "Cut 99% VaR violation clustering during stress windows and improved out-of-sample log predictive density by 0.19 nats per step over single-regime GARCH.",
      metrics: [
        { label: "Log-Score Gain", value: "+0.19 nats" },
        { label: "Tail Innovation", value: "Student-t (ν=5.4)" },
        { label: "Kupiec p-value", value: "0.61 (Calibrated)" },
      ],
      tools: ["R", "rugarch", "State-Space", "Maximum Likelihood"],
      repoUrl: "https://github.com",
    },
    {
      id: "penalized-glm-credit-calibration",
      title: "Calibrated Penalized GLMs & Conformal Prediction Intervals",
      subtitle: "Distribution-free uncertainty around tabular risk predictions",
      category: "Statistical Learning",
      year: "2025",
      status: "Sample Project · Editable",
      motif: "regression",
      summary:
        "Paired Elastic-Net generalized linear models and gradient-boosted trees with split conformal prediction to guarantee finite-sample coverage without parametric residual assumptions.",
      problem:
        "Point predictions hide heteroskedastic variance across feature subgroups, leaving downstream decision thresholds blind to local uncertainty.",
      methodology:
        "Cross-validated L1/L2 mixing ratios via nested 10-fold CV, evaluated isotonic vs Platt probability calibration, and constructed locally weighted conformal intervals scaled by quantile regression residuals.",
      outcome:
        "Delivered 95.2% marginal coverage and narrowed interval width by 18% relative to homoskedastic conformal baselines.",
      metrics: [
        { label: "ROC-AUC", value: "0.864" },
        { label: "Empirical Coverage", value: "95.2%" },
        { label: "Interval Width", value: "-18.1%" },
      ],
      tools: ["Python", "scikit-learn", "GLM", "Conformal Prediction"],
      repoUrl: "https://github.com",
    },
    {
      id: "variance-reduction-monte-carlo",
      title: "Variance-Reduced Monte Carlo & Importance Sampling",
      subtitle: "Estimating rare-event tail probabilities with control variates",
      category: "Simulation",
      year: "2025",
      status: "Sample Project · Editable",
      motif: "montecarlo",
      summary:
        "Benchmarked naive Monte Carlo against antithetic variates, stratified Latin hypercube sampling, and exponential tilting for rare tail-event estimation.",
      problem:
        "Standard crude Monte Carlo requires prohibitive sample budgets when target exceedance probabilities fall below 10^-4.",
      methodology:
        "Derived optimal exponential twisting parameters via saddlepoint approximation and verified estimator unbiasedness and asymptotic variance ratios across 500 independent replications.",
      outcome:
        "Achieved a 140x variance reduction factor at p = 10^-4, matching million-draw crude precision in under 8,000 tilted draws.",
      metrics: [
        { label: "Variance Reduction", value: "142x" },
        { label: "Target Tail", value: "P(X > τ) ≈ 10⁻⁴" },
        { label: "Compute Speedup", value: "98x faster" },
      ],
      tools: ["Python", "R", "Importance Sampling", "Asymptotics"],
      repoUrl: "https://github.com",
    },
  ],
  education: [
    {
      degree: "B.Sc. in Statistics & Quantitative Methods (Placeholder)",
      institution: "University Department of Statistical Sciences",
      location: "Italy",
      period: "2024 - Present",
      focus: "Probability theory, parametric and non-parametric inference, linear models, and computational statistics.",
      highlights: [
        "Update your university name, degree track, and expected graduation year in src/content/portfolio.ts.",
        "Add thesis topic, research group, academic honors, or exchange semester details here.",
      ],
    },
  ],
  coursework: [
    {
      code: "STAT 201",
      title: "Measure-Inspired Probability & Stochastic Processes",
      domain: "Probability",
      topics: ["Limit Theorems", "Martingales", "Markov Chains", "Poisson Processes"],
    },
    {
      code: "STAT 204",
      title: "Mathematical Statistics & Asymptotic Inference",
      domain: "Inference",
      topics: ["Likelihood Theory", "Cramer-Rao Bound", "UMP Tests", "Bootstrap"],
    },
    {
      code: "STAT 302",
      title: "Linear & Generalized Linear Models",
      domain: "Modeling",
      topics: ["Gauss-Markov", "Logistic & Poisson GLM", "Mixed Effects", "Diagnostics"],
    },
    {
      code: "STAT 310",
      title: "Bayesian Data Analysis & Computational Sampling",
      domain: "Computation",
      topics: ["Conjugate Families", "Gibbs & HMC", "Hierarchical Priors", "LOO-CV"],
    },
    {
      code: "ECON 315",
      title: "Time Series Econometrics",
      domain: "Modeling",
      topics: ["ARIMA", "Cointegration", "GARCH Volatility", "Kalman Filtering"],
    },
    {
      code: "STAT 322",
      title: "Statistical Machine Learning",
      domain: "Computation",
      topics: ["Lasso & Ridge", "Kernel Methods", "Tree Ensembles", "Cross-Validation"],
    },
  ],
  skills: [
    {
      label: "Statistical Computing",
      items: ["R (tidyverse, data.table, lme4)", "Python (NumPy, SciPy, statsmodels)", "Stan & PyMC", "MATLAB"],
    },
    {
      label: "Methods & Theory",
      items: ["Bayesian Inference", "Hypothesis Testing & A/B Design", "GLM & Mixed Models", "Time Series & Forecasting"],
    },
    {
      label: "Engineering & Reproducibility",
      items: ["FastAPI & REST APIs", "SQL & DuckDB", "Git & GitHub Actions", "LaTeX & Quarto"],
    },
  ],
  socials: [
    { label: "GitHub", href: "https://github.com", handle: "@stefanolibrizzi" },
    { label: "LinkedIn", href: "https://linkedin.com", handle: "in/stefano-librizzi" },
    { label: "Email", href: "mailto:hello@stefanolibrizzi.com", handle: "hello@stefanolibrizzi.com" },
  ],
};
