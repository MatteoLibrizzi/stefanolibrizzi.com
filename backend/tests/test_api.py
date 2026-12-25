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
    assert "/api/v1/conformal/intervals" in paths
    assert "/api/v1/football/benchmark" in paths
    assert "/api/v1/powerlifting/profile" in paths
    assert "/api/v1/stats/bootstrap" in paths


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
