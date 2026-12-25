import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.conformal import conformal_quantile
from app.services.powerlifting import goodlift_points

client = TestClient(app)


def post(path: str, payload: dict) -> dict:
    response = client.post(f"/api/v1{path}", json=payload)
    assert response.status_code == 200, response.text
    return response.json()


def test_conformal_quantile_uses_finite_sample_rank() -> None:
    assert conformal_quantile([float(i) for i in range(1, 100)], 0.9) == 90.0
    with pytest.raises(ValueError):
        conformal_quantile([1.0, 2.0], 0.9)


@pytest.mark.parametrize("method", ["constant", "adaptive"])
@pytest.mark.parametrize("target", [0.5, 0.8, 0.95])
def test_conformal_coverage_tracks_target(method: str, target: float) -> None:
    body = post("/conformal/intervals", {"target_coverage": target, "method": method, "calibration_size": 2744})
    assert [m["model"] for m in body["models"]] == ["dense", "pruned"]
    for model in body["models"]:
        assert abs(model["empirical_coverage"] - target) < 0.03
        assert len(model["examples"]) == 40
        assert all(e["covered"] == (e["low"] <= e["observed"] <= e["high"]) for e in model["examples"])
    assert body["models"][1]["active_weights"] < 0.12 * body["models"][1]["total_weights"]


def test_conformal_extreme_request_and_bounds() -> None:
    post("/conformal/intervals", {"target_coverage": 0.99, "calibration_size": 100})
    for bad in ({"target_coverage": 0.999}, {"calibration_size": 99}, {"method": "other"}):
        assert client.post("/api/v1/conformal/intervals", json=bad).status_code == 422


def test_football_full_sample_benchmark_wins_at_close() -> None:
    body = post("/football/benchmark", {})
    assert body["verdict"] == "benchmark_better"
    assert body["overall"]["matches"] == 10040
    assert body["overall"]["difference"] == pytest.approx(0.00182, abs=1e-5)
    assert body["overall"]["ci_low"] == pytest.approx(0.001816 - 1.96 * 0.000709, abs=2e-5)
    assert sum(s["matches"] for s in body["seasons"]) == 10040


def test_football_filters_and_bounds() -> None:
    body = post(
        "/football/benchmark",
        {"leagues": ["E0"], "season_from": 2023, "season_to": 2023, "benchmark": "pre_closing", "metric": "brier"},
    )
    assert body["overall"]["matches"] == 380
    assert [s["season"] for s in body["seasons"]] == [2023]
    for bad in ({"leagues": []}, {"season_from": 2024, "season_to": 2020}, {"leagues": ["XX"]}):
        assert client.post("/api/v1/football/benchmark", json=bad).status_code == 422


@pytest.mark.parametrize(
    ("lifts", "profile"),
    [((250, 125, 240), "squat"), ((190, 150, 200), "bench"), ((180, 120, 270), "deadlift")],
)
def test_powerlifting_profiles(lifts: tuple[int, int, int], profile: str) -> None:
    body = post("/powerlifting/profile", dict(zip(("squat_kg", "bench_kg", "deadlift_kg"), lifts)))
    assert body["profile"] == profile
    assert [d["distance"] for d in body["distances"]] == sorted(d["distance"] for d in body["distances"])
    assert 0 <= body["percentile_same_sex"] <= 100


def test_powerlifting_map_labels_match_dominant_lift() -> None:
    response = client.get("/api/v1/powerlifting/map")
    assert response.status_code == 200
    body = response.json()
    for profile in body["profiles"]:
        name = profile["profile"]
        assert profile["shares"][name] == max(p["shares"][name] for p in body["profiles"])
    assert all(cell["athletes"] >= 20 for cell in body["cells"])


def test_goodlift_formula_and_bounds() -> None:
    assert goodlift_points("M", 83.0, 700.0) == pytest.approx(70000 / (1199.72839 - 1025.18162 * 0.465606), rel=1e-4)
    assert client.post("/api/v1/powerlifting/profile", json={"squat_kg": 0}).status_code == 422
