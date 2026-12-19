export interface HealthResponse {
  status: string
  service: string
  version: string
  environment: string
  python: string
  timestamp: string
}

export interface DensityPoint {
  x: number
  prior: number
  posterior_a: number
  posterior_b: number
}

export interface VariantPosteriorSummary {
  alpha: number
  beta: number
  mean: number
  ci_low: number
  ci_high: number
}

export interface BayesianABRequest {
  prior_alpha: number
  prior_beta: number
  trials_a: number
  successes_a: number
  trials_b: number
  successes_b: number
  draws?: number
  seed?: number | null
}

export interface BayesianABResponse {
  prob_b_beats_a: number
  expected_relative_lift: number
  expected_loss_choosing_b: number
  diff_ci_low: number
  diff_ci_high: number
  variant_a: VariantPosteriorSummary
  variant_b: VariantPosteriorSummary
  density_grid: DensityPoint[]
}

export interface ApiCallResult<T> {
  data: T
  durationMs: number
  source: "live-api" | "local-fallback"
}
