import math
import random
import statistics

from app.schemas.stats import (
    BayesianABRequest,
    BayesianABResponse,
    BootstrapRequest,
    BootstrapResponse,
    DensityPoint,
    HistogramBin,
    VariantPosteriorSummary,
)


def _beta_pdf(x: float, alpha: float, beta: float) -> float:
    if x <= 0.0 or x >= 1.0:
        return 0.0
    # Evaluate in log-space so large trial counts do not overflow gamma(alpha + beta).
    log_norm = math.lgamma(alpha + beta) - math.lgamma(alpha) - math.lgamma(beta)
    log_density = log_norm + (alpha - 1.0) * math.log(x) + (beta - 1.0) * math.log(1.0 - x)
    return math.exp(log_density)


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


def evaluate_bayesian_ab(req: BayesianABRequest) -> BayesianABResponse:
    alpha_a = req.prior_alpha + req.successes_a
    beta_a = req.prior_beta + (req.trials_a - req.successes_a)
    alpha_b = req.prior_alpha + req.successes_b
    beta_b = req.prior_beta + (req.trials_b - req.successes_b)

    rng = random.Random(req.seed)
    draws_a = [rng.betavariate(alpha_a, beta_a) for _ in range(req.draws)]
    draws_b = [rng.betavariate(alpha_b, beta_b) for _ in range(req.draws)]

    wins_b = 0
    lifts: list[float] = []
    diffs: list[float] = []
    loss_sum = 0.0

    for theta_a, theta_b in zip(draws_a, draws_b):
        diff = theta_b - theta_a
        diffs.append(diff)
        if diff > 0.0:
            wins_b += 1
        else:
            loss_sum += -diff
        if theta_a > 1e-9:
            lifts.append(diff / theta_a)

    sorted_a = sorted(draws_a)
    sorted_b = sorted(draws_b)
    sorted_diffs = sorted(diffs)

    # Focus the plotted x-axis around the active posterior support while keeping prior context visible.
    grid_min = max(0.001, min(sorted_a[0], sorted_b[0]) * 0.55)
    grid_max = min(0.999, max(sorted_a[-1], sorted_b[-1]) * 1.25 + 0.03)
    if grid_max - grid_min < 0.08:
        center = 0.5 * (grid_min + grid_max)
        grid_min = max(0.001, center - 0.05)
        grid_max = min(0.999, center + 0.05)

    steps = 120
    step_size = (grid_max - grid_min) / (steps - 1)
    density_grid = [
        DensityPoint(
            x=round(grid_min + i * step_size, 5),
            prior=round(_beta_pdf(grid_min + i * step_size, req.prior_alpha, req.prior_beta), 4),
            posterior_a=round(_beta_pdf(grid_min + i * step_size, alpha_a, beta_a), 4),
            posterior_b=round(_beta_pdf(grid_min + i * step_size, alpha_b, beta_b), 4),
        )
        for i in range(steps)
    ]

    return BayesianABResponse(
        prob_b_beats_a=round(wins_b / req.draws, 5),
        expected_relative_lift=round(sum(lifts) / len(lifts), 5) if lifts else 0.0,
        expected_loss_choosing_b=round(loss_sum / req.draws, 6),
        diff_ci_low=round(_quantile(sorted_diffs, 0.025), 5),
        diff_ci_high=round(_quantile(sorted_diffs, 0.975), 5),
        variant_a=VariantPosteriorSummary(
            alpha=alpha_a,
            beta=beta_a,
            mean=round(alpha_a / (alpha_a + beta_a), 5),
            ci_low=round(_quantile(sorted_a, 0.025), 5),
            ci_high=round(_quantile(sorted_a, 0.975), 5),
        ),
        variant_b=VariantPosteriorSummary(
            alpha=alpha_b,
            beta=beta_b,
            mean=round(alpha_b / (alpha_b + beta_b), 5),
            ci_low=round(_quantile(sorted_b, 0.025), 5),
            ci_high=round(_quantile(sorted_b, 0.975), 5),
        ),
        density_grid=density_grid,
    )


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
