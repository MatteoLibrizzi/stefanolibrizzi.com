from typing import Literal

from pydantic import BaseModel, Field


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
