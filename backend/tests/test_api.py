import json
from fastapi.testclient import TestClient

from app.main import app
from lambda_entry import handler

client = TestClient(app)


def test_health_endpoint() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["service"] == "Stefano Librizzi API"
    assert "python" in body


def test_openapi_mounted_under_api_prefix() -> None:
    response = client.get("/api/openapi.json")
    assert response.status_code == 200
    paths = response.json()["paths"]
    assert "/api/v1/health" in paths
    assert "/api/v1/stats/bayesian-ab" in paths
    assert "/api/v1/stats/bootstrap" in paths


def test_bayesian_ab_symmetry_and_dominance() -> None:
    equal_res = client.post(
        "/api/v1/stats/bayesian-ab",
        json={
            "prior_alpha": 2.0,
            "prior_beta": 8.0,
            "trials_a": 200,
            "successes_a": 40,
            "trials_b": 200,
            "successes_b": 40,
            "draws": 10000,
            "seed": 7,
        },
    )
    assert equal_res.status_code == 200
    equal_body = equal_res.json()
    assert 0.47 <= equal_body["prob_b_beats_a"] <= 0.53
    assert len(equal_body["density_grid"]) == 160

    strong_res = client.post(
        "/api/v1/stats/bayesian-ab",
        json={
            "prior_alpha": 2.0,
            "prior_beta": 8.0,
            "trials_a": 300,
            "successes_a": 30,
            "trials_b": 300,
            "successes_b": 72,
            "draws": 10000,
            "seed": 7,
        },
    )
    assert strong_res.status_code == 200
    strong_body = strong_res.json()
    assert strong_body["prob_b_beats_a"] > 0.999
    assert strong_body["diff_ci_low"] > 0.07


def test_bayesian_ab_high_conversion_corner_preserves_grid_resolution() -> None:
    res = client.post(
        "/api/v1/stats/bayesian-ab",
        json={
            "prior_alpha": 25.0,
            "prior_beta": 1.0,
            "trials_a": 800,
            "successes_a": 796,
            "trials_b": 800,
            "successes_b": 799,
            "draws": 8000,
            "seed": 19,
        },
    )
    assert res.status_code == 200
    grid = res.json()["density_grid"]
    peak_b = max(pt["posterior_b"] for pt in grid)
    active_pts = sum(1 for pt in grid if pt["posterior_a"] > peak_b * 0.05 or pt["posterior_b"] > peak_b * 0.05)
    assert active_pts >= 25


def test_bayesian_ab_rejects_impossible_counts() -> None:
    bad = client.post(
        "/api/v1/stats/bayesian-ab",
        json={"trials_a": 10, "successes_a": 12, "trials_b": 10, "successes_b": 5},
    )
    assert bad.status_code == 422


def test_bootstrap_confidence_interval() -> None:
    sample = [10.2, 11.4, 9.8, 10.7, 12.1, 10.9, 11.0, 9.6, 10.5, 11.3, 10.8, 11.1]
    res = client.post(
        "/api/v1/stats/bootstrap",
        json={"sample": sample, "statistic": "mean", "confidence_level": 0.95, "resamples": 2000, "seed": 11},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["ci_low"] < body["observed"] < body["ci_high"]
    assert sum(b["count"] for b in body["histogram"]) == 2000


def test_lambda_mangum_apigw_v2_event() -> None:
    event = {
        "version": "2.0",
        "routeKey": "$default",
        "rawPath": "/api/v1/health",
        "rawQueryString": "",
        "headers": {"host": "example.execute-api.eu-west-2.amazonaws.com"},
        "requestContext": {
            "accountId": "123456789012",
            "apiId": "example",
            "domainName": "example.execute-api.eu-west-2.amazonaws.com",
            "domainPrefix": "example",
            "http": {
                "method": "GET",
                "path": "/api/v1/health",
                "protocol": "HTTP/1.1",
                "sourceIp": "127.0.0.1",
                "userAgent": "pytest",
            },
            "requestId": "req-1",
            "routeKey": "$default",
            "stage": "$default",
            "time": "19/Dec/2026:08:00:00 +0000",
            "timeEpoch": 1797667200000,
        },
        "isBase64Encoded": False,
    }
    result = handler(event, None)
    assert result["statusCode"] == 200
    parsed = json.loads(result["body"])
    assert parsed["status"] == "ok"
