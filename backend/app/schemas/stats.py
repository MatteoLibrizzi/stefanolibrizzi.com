from typing import Literal
from pydantic import BaseModel, Field, model_validator


class DensityPoint(BaseModel):
    x: float
    prior: float
    posterior_a: float
    posterior_b: float


class VariantPosteriorSummary(BaseModel):
    alpha: float
    beta: float
    mean: float
    ci_low: float
    ci_high: float


class BayesianABRequest(BaseModel):
    prior_alpha: float = Field(default=2.0, gt=0.0, le=500.0)
    prior_beta: float = Field(default=8.0, gt=0.0, le=500.0)
    trials_a: int = Field(default=160, ge=1, le=100_000)
    successes_a: int = Field(default=24, ge=0, le=100_000)
    trials_b: int = Field(default=160, ge=1, le=100_000)
    successes_b: int = Field(default=36, ge=0, le=100_000)
    draws: int = Field(default=12_000, ge=1_000, le=25_000)
    seed: int | None = Field(default=42)

    @model_validator(mode="after")
    def validate_success_bounds(self) -> "BayesianABRequest":
        if self.successes_a > self.trials_a:
            raise ValueError("successes_a cannot exceed trials_a")
        if self.successes_b > self.trials_b:
            raise ValueError("successes_b cannot exceed trials_b")
        return self


class BayesianABResponse(BaseModel):
    prob_b_beats_a: float
    expected_relative_lift: float
    expected_loss_choosing_b: float
    diff_ci_low: float
    diff_ci_high: float
    variant_a: VariantPosteriorSummary
    variant_b: VariantPosteriorSummary
    density_grid: list[DensityPoint]


class HistogramBin(BaseModel):
    bin_start: float
    bin_end: float
    count: int
    density: float


class BootstrapRequest(BaseModel):
    sample: list[float] = Field(min_length=4, max_length=2_000)
    statistic: Literal["mean", "median", "trimmed_mean"] = "mean"
    confidence_level: float = Field(default=0.95, ge=0.50, le=0.999)
    resamples: int = Field(default=3_000, ge=200, le=10_000)
    seed: int | None = Field(default=42)


class BootstrapResponse(BaseModel):
    statistic: str
    observed: float
    bootstrap_mean: float
    standard_error: float
    bias: float
    ci_low: float
    ci_high: float
    confidence_level: float
    histogram: list[HistogramBin]
