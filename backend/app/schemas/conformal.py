from typing import Literal

from pydantic import BaseModel, Field


class ConformalRequest(BaseModel):
    target_coverage: float = Field(default=0.9, ge=0.5, le=0.99)
    method: Literal["constant", "adaptive"] = "constant"
    calibration_size: int = Field(default=1_000, ge=100, le=2_744)
    seed: int = Field(default=42, ge=0, le=1_000_000)


class IntervalExample(BaseModel):
    observed: float
    predicted: float
    low: float
    high: float
    covered: bool


class CoverageGroup(BaseModel):
    predicted_from: float
    predicted_to: float
    coverage: float


class ConformalModelResult(BaseModel):
    model: Literal["dense", "pruned"]
    active_weights: int
    total_weights: int
    test_rmse: float
    score_quantile: float
    empirical_coverage: float
    mean_width: float
    coverage_groups: list[CoverageGroup]
    examples: list[IntervalExample]


class ConformalResponse(BaseModel):
    target_coverage: float
    method: str
    calibration_size: int
    test_size: int
    models: list[ConformalModelResult]
