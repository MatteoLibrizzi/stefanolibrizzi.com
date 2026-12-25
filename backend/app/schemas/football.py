from typing import Literal

from pydantic import BaseModel, Field, model_validator

League = Literal["I1", "I2", "E0", "B1"]


class BenchmarkRequest(BaseModel):
    leagues: list[League] = Field(default=["I1", "I2", "E0", "B1"], min_length=1, max_length=4)
    season_from: int = Field(default=2019, ge=2019, le=2025)
    season_to: int = Field(default=2025, ge=2019, le=2025)
    benchmark: Literal["pre_closing", "closing"] = "closing"
    metric: Literal["log_loss", "brier"] = "log_loss"

    @model_validator(mode="after")
    def validate_seasons(self) -> "BenchmarkRequest":
        if self.season_from > self.season_to:
            raise ValueError("season_from cannot be after season_to")
        return self


class ScoreComparison(BaseModel):
    matches: int
    model_score: float
    benchmark_score: float
    difference: float
    ci_low: float
    ci_high: float


class SeasonComparison(ScoreComparison):
    season: int


class CalibrationBin(BaseModel):
    matches: int
    mean_predicted: float
    observed_rate: float


class BenchmarkResponse(BaseModel):
    metric: str
    benchmark: str
    verdict: Literal["model_better", "benchmark_better", "inconclusive"]
    draw_rate: float
    overall: ScoreComparison
    seasons: list[SeasonComparison]
    model_calibration: list[CalibrationBin]
    benchmark_calibration: list[CalibrationBin]
