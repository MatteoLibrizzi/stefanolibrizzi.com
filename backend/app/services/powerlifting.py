import math
from bisect import bisect_right

from app.schemas.powerlifting import (
    DensityCell,
    LifterRequest,
    LifterResponse,
    LiftShares,
    ProfileDistance,
    ProfileMapResponse,
    ProfileSummary,
)
from app.services.datasets import load_dataset

PROFILES = ("squat", "bench", "deadlift")
# Official IPF GL coefficients for classic (raw) three-lift totals.
GOODLIFT_COEFFICIENTS = {
    "M": (1199.72839, 1025.18162, 0.00921),
    "F": (610.32796, 1045.59282, 0.03048),
}


def _shares(values: list[float]) -> LiftShares:
    return LiftShares(**{name: round(value, 2) for name, value in zip(PROFILES, values)})


def goodlift_points(sex: str, bodyweight_kg: float, total_kg: float) -> float:
    a, b, c = GOODLIFT_COEFFICIENTS[sex]
    return total_kg * 100.0 / (a - b * math.exp(-c * bodyweight_kg))


def _percentile(quantiles: list[float], value: float) -> float:
    if value <= quantiles[0]:
        return 0.0
    if value >= quantiles[-1]:
        return 100.0
    upper = bisect_right(quantiles, value)
    low, high = quantiles[upper - 1], quantiles[upper]
    return upper - 1 + (value - low) / (high - low)


def classify_lifter(req: LifterRequest) -> LifterResponse:
    data = load_dataset("powerlifting")
    total = req.squat_kg + req.bench_kg + req.deadlift_kg
    shares = [100.0 * lift / total for lift in (req.squat_kg, req.bench_kg, req.deadlift_kg)]
    scaled = [(share - mean) / sd for share, mean, sd in zip(shares, data["mean"], data["sd"])]
    distances = sorted(
        (ProfileDistance(profile=name, distance=round(math.dist(scaled, data["centroids"][name]), 4)) for name in PROFILES),
        key=lambda item: item.distance,
    )
    points = goodlift_points(req.sex, req.bodyweight_kg, total)
    return LifterResponse(
        total_kg=round(total, 1),
        shares=_shares(shares),
        profile=distances[0].profile,
        distances=distances,
        goodlift_points=round(points, 2),
        percentile_same_sex=round(_percentile(data["gl_quantiles"][req.sex], points), 1),
    )


def profile_map() -> ProfileMapResponse:
    data = load_dataset("powerlifting")
    return ProfileMapResponse(
        athletes=data["n"],
        median_shares=_shares(data["median"]),
        profiles=[
            ProfileSummary(
                profile=name,
                athletes=cluster["n"],
                shares=_shares(cluster["shares"]),
                male_share=cluster["male_share"],
                mean_goodlift=cluster["mean_gl"],
                mean_goodlift_men=cluster["mean_gl_m"],
                mean_goodlift_women=cluster["mean_gl_f"],
            )
            for name, cluster in data["clusters"].items()
        ],
        cells=[
            DensityCell(bench=bench, deadlift=deadlift, profile=PROFILES[index], athletes=n)
            for bench, deadlift, index, n in data["bins"]
        ],
    )
