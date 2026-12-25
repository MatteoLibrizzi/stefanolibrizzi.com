import math
import random
from typing import Any, Literal

from app.schemas.conformal import (
    ConformalModelResult,
    ConformalRequest,
    ConformalResponse,
    CoverageGroup,
    IntervalExample,
)
from app.services.datasets import load_dataset

EXAMPLE_COUNT = 40
GROUP_COUNT = 4


def conformal_quantile(scores: list[float], target_coverage: float) -> float:
    # The finite-sample rank (n + 1) * coverage is what makes the marginal guarantee exact.
    rank = math.ceil(round((len(scores) + 1) * target_coverage, 9))
    if rank > len(scores):
        raise ValueError("calibration set is too small for the requested coverage")
    return sorted(scores)[rank - 1]


def _evaluate_model(
    name: Literal["dense", "pruned"],
    model: dict[str, Any],
    data: dict[str, Any],
    req: ConformalRequest,
    calibration_rows: list[int],
    example_rows: list[int],
) -> ConformalModelResult:
    adaptive = req.method == "adaptive"
    scores = []
    for row in calibration_rows:
        residual = abs(data["cal_y"][row] - model["cal_pred"][row])
        scores.append(residual / model["cal_sigma"][row] if adaptive else residual)
    quantile = conformal_quantile(scores, req.target_coverage)

    intervals: list[IntervalExample] = []
    for observed, predicted, sigma in zip(data["test_y"], model["test_pred"], model["test_sigma"]):
        margin = quantile * sigma if adaptive else quantile
        # RMSD is a distance, so the lower bound is clipped at zero as in the original study.
        low, high = max(0.0, predicted - margin), max(0.0, predicted + margin)
        intervals.append(
            IntervalExample(
                observed=observed,
                predicted=predicted,
                low=round(low, 3),
                high=round(high, 3),
                covered=low <= observed <= high,
            )
        )

    size = len(intervals)
    by_prediction = sorted(intervals, key=lambda item: item.predicted)
    groups = [by_prediction[i * size // GROUP_COUNT : (i + 1) * size // GROUP_COUNT] for i in range(GROUP_COUNT)]
    return ConformalModelResult(
        model=name,
        active_weights=model["active_weights"],
        total_weights=model["total_weights"],
        test_rmse=round(math.sqrt(sum((i.observed - i.predicted) ** 2 for i in intervals) / size), 4),
        score_quantile=round(quantile, 4),
        empirical_coverage=round(sum(i.covered for i in intervals) / size, 4),
        mean_width=round(sum(i.high - i.low for i in intervals) / size, 4),
        coverage_groups=[
            CoverageGroup(
                predicted_from=group[0].predicted,
                predicted_to=group[-1].predicted,
                coverage=round(sum(i.covered for i in group) / len(group), 4),
            )
            for group in groups
        ],
        examples=[intervals[row] for row in example_rows],
    )


def evaluate_conformal(req: ConformalRequest) -> ConformalResponse:
    data = load_dataset("conformal")
    rng = random.Random(req.seed)
    calibration_rows = rng.sample(range(len(data["cal_y"])), req.calibration_size)
    example_rows = rng.sample(range(len(data["test_y"])), EXAMPLE_COUNT)
    example_rows.sort(key=lambda row: data["test_y"][row])
    return ConformalResponse(
        target_coverage=req.target_coverage,
        method=req.method,
        calibration_size=req.calibration_size,
        test_size=len(data["test_y"]),
        models=[
            _evaluate_model(name, data["models"][name], data, req, calibration_rows, example_rows)
            for name in ("dense", "pruned")
        ],
    )
