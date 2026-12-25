import math
from typing import Any

from app.schemas.football import (
    BenchmarkRequest,
    BenchmarkResponse,
    CalibrationBin,
    ScoreComparison,
    SeasonComparison,
)
from app.services.datasets import load_dataset

Z_95 = 1.959964
MIN_BIN_MATCHES = 30


def _compare(cells: list[dict[str, Any]], req: BenchmarkRequest) -> ScoreComparison:
    n = sum(cell["matches"] for cell in cells)
    model_sum = sum(cell["model"][req.metric] for cell in cells)
    paired = [cell[req.benchmark][req.metric] for cell in cells]
    benchmark_sum = sum(item["sum"] for item in paired)
    difference = (model_sum - benchmark_sum) / n
    # Paired differences remove the match-to-match noise shared by both forecasts.
    variance = (sum(item["diff_sq"] for item in paired) - n * difference**2) / (n - 1)
    margin = Z_95 * math.sqrt(max(0.0, variance) / n)
    return ScoreComparison(
        matches=n,
        model_score=round(model_sum / n, 5),
        benchmark_score=round(benchmark_sum / n, 5),
        difference=round(difference, 5),
        ci_low=round(difference - margin, 5),
        ci_high=round(difference + margin, 5),
    )


def _calibration(cells: list[dict[str, Any]], source: str) -> list[CalibrationBin]:
    bins = []
    for grouped in zip(*(cell[source]["bins"] for cell in cells)):
        n = sum(item[0] for item in grouped)
        if n >= MIN_BIN_MATCHES:
            bins.append(
                CalibrationBin(
                    matches=n,
                    mean_predicted=round(sum(item[1] for item in grouped) / n, 4),
                    observed_rate=round(sum(item[2] for item in grouped) / n, 4),
                )
            )
    return bins


def evaluate_benchmark(req: BenchmarkRequest) -> BenchmarkResponse:
    cells = [
        cell
        for cell in load_dataset("football")["cells"]
        if cell["league"] in req.leagues and req.season_from <= cell["season"] <= req.season_to
    ]
    overall = _compare(cells, req)
    verdict = "inconclusive"
    if overall.ci_high < 0:
        verdict = "model_better"
    elif overall.ci_low > 0:
        verdict = "benchmark_better"
    seasons = sorted({cell["season"] for cell in cells})
    return BenchmarkResponse(
        metric=req.metric,
        benchmark=req.benchmark,
        verdict=verdict,
        draw_rate=round(sum(cell["draws"] for cell in cells) / overall.matches, 4),
        overall=overall,
        seasons=[
            SeasonComparison(season=season, **_compare([c for c in cells if c["season"] == season], req).model_dump())
            for season in seasons
        ],
        model_calibration=_calibration(cells, "model"),
        benchmark_calibration=_calibration(cells, req.benchmark),
    )
