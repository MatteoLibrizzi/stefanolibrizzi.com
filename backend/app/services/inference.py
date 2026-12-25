import math
import random
import statistics

from app.schemas.stats import BootstrapRequest, BootstrapResponse, HistogramBin


def _quantile(sorted_values: list[float], q: float) -> float:
    if not sorted_values:
        raise ValueError("cannot compute quantile of empty sequence")
    pos = q * (len(sorted_values) - 1)
    lower = int(math.floor(pos))
    upper = int(math.ceil(pos))
    if lower == upper:
        return sorted_values[lower]
    weight = pos - lower
    return sorted_values[lower] * (1.0 - weight) + sorted_values[upper] * weight


def _compute_statistic(values: list[float], kind: str) -> float:
    if kind == "mean":
        return sum(values) / len(values)
    if kind == "median":
        return statistics.median(values)
    if kind == "trimmed_mean":
        ordered = sorted(values)
        trim = max(1, int(len(ordered) * 0.1)) if len(ordered) >= 10 else 0
        core = ordered[trim : len(ordered) - trim] if trim > 0 else ordered
        return sum(core) / len(core)
    raise ValueError(f"unsupported statistic: {kind}")


def evaluate_bootstrap(req: BootstrapRequest) -> BootstrapResponse:
    n = len(req.sample)
    observed = _compute_statistic(req.sample, req.statistic)
    rng = random.Random(req.seed)

    estimates = [
        _compute_statistic([req.sample[rng.randrange(n)] for _ in range(n)], req.statistic)
        for _ in range(req.resamples)
    ]
    sorted_estimates = sorted(estimates)
    boot_mean = sum(estimates) / len(estimates)
    std_err = statistics.stdev(estimates) if len(estimates) > 1 else 0.0

    alpha_tail = (1.0 - req.confidence_level) / 2.0
    ci_low = _quantile(sorted_estimates, alpha_tail)
    ci_high = _quantile(sorted_estimates, 1.0 - alpha_tail)

    min_val = sorted_estimates[0]
    max_val = sorted_estimates[-1]
    bin_count = 24
    if math.isclose(min_val, max_val):
        histogram = [
            HistogramBin(bin_start=round(min_val - 0.5, 5), bin_end=round(max_val + 0.5, 5), count=req.resamples, density=1.0)
        ]
    else:
        width = (max_val - min_val) / bin_count
        counts = [0] * bin_count
        for value in sorted_estimates:
            idx = min(bin_count - 1, int((value - min_val) / width))
            counts[idx] += 1
        histogram = [
            HistogramBin(
                bin_start=round(min_val + i * width, 5),
                bin_end=round(min_val + (i + 1) * width, 5),
                count=counts[i],
                density=round(counts[i] / (req.resamples * width), 5),
            )
            for i in range(bin_count)
        ]

    return BootstrapResponse(
        statistic=req.statistic,
        observed=round(observed, 5),
        bootstrap_mean=round(boot_mean, 5),
        standard_error=round(std_err, 5),
        bias=round(boot_mean - observed, 5),
        ci_low=round(ci_low, 5),
        ci_high=round(ci_high, 5),
        confidence_level=req.confidence_level,
        histogram=histogram,
    )
