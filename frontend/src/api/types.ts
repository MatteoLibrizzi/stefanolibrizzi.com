export interface HealthResponse {
  status: string
  service: string
  version: string
  environment: string
  python: string
  timestamp: string
}

export interface ConformalRequest {
  target_coverage: number
  method: "constant" | "adaptive"
  calibration_size: number
  seed: number
}

export interface IntervalExample {
  observed: number
  predicted: number
  low: number
  high: number
  covered: boolean
}

export interface ConformalModelResult {
  model: "dense" | "pruned"
  active_weights: number
  total_weights: number
  test_rmse: number
  score_quantile: number
  empirical_coverage: number
  mean_width: number
  coverage_groups: { predicted_from: number; predicted_to: number; coverage: number }[]
  examples: IntervalExample[]
}

export interface ConformalResponse {
  target_coverage: number
  method: string
  calibration_size: number
  test_size: number
  models: ConformalModelResult[]
}

export type League = "I1" | "I2" | "E0" | "B1";

export interface BenchmarkRequest {
  leagues: League[]
  season_from: number
  season_to: number
  benchmark: "pre_closing" | "closing"
  metric: "log_loss" | "brier"
}

export interface ScoreComparison {
  matches: number
  model_score: number
  benchmark_score: number
  difference: number
  ci_low: number
  ci_high: number
}

export interface CalibrationBin {
  matches: number
  mean_predicted: number
  observed_rate: number
}

export interface BenchmarkResponse {
  metric: string
  benchmark: string
  verdict: "model_better" | "benchmark_better" | "inconclusive"
  draw_rate: number
  overall: ScoreComparison
  seasons: (ScoreComparison & { season: number })[]
  model_calibration: CalibrationBin[]
  benchmark_calibration: CalibrationBin[]
}

export type LifterProfile = "squat" | "bench" | "deadlift";
export type LiftShares = Record<LifterProfile, number>;

export interface LifterRequest {
  sex: "M" | "F"
  bodyweight_kg: number
  squat_kg: number
  bench_kg: number
  deadlift_kg: number
}

export interface LifterResponse {
  total_kg: number
  shares: LiftShares
  profile: LifterProfile
  distances: { profile: LifterProfile; distance: number }[]
  goodlift_points: number
  percentile_same_sex: number
}

export interface ProfileMapResponse {
  athletes: number
  median_shares: LiftShares
  profiles: {
    profile: LifterProfile
    athletes: number
    shares: LiftShares
    male_share: number
    mean_goodlift: number
    mean_goodlift_men: number
    mean_goodlift_women: number
  }[]
  cells: { bench: number; deadlift: number; profile: LifterProfile; athletes: number }[]
}

export interface ApiCallResult<T> {
  data: T
  durationMs: number
}
