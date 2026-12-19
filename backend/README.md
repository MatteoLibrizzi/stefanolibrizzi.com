# Backend Guide (`backend/`)

Serverless Python 3.12 FastAPI service powering `/api/v1/*` and `/api/docs` behind AWS CloudFront and HTTP API Gateway.

## Directory Map

```text
backend/
├── app/
│   ├── config.py             # Environment settings and compute safety caps
│   ├── main.py               # FastAPI app factory (/api/docs, /api/openapi.json) + Mangum adapter
│   ├── schemas/
│   │   └── stats.py          # Pydantic v2 request/response models with input bounds
│   ├── services/
│   │   └── inference.py      # Pure statistical algorithms (Bayesian Beta-Binomial, Bootstrap)
│   └── routes/
│       ├── health.py         # GET /api/v1/health
│       └── stats.py          # POST /api/v1/stats/bayesian-ab, POST /api/v1/stats/bootstrap
├── lambda_entry.py           # AWS Lambda entrypoint (exposes `handler` from app.main)
├── pyproject.toml            # Project metadata and pytest configuration
├── requirements.txt          # Pinned runtime dependencies packaged into Lambda
└── tests/
    └── test_api.py           # FastAPI route tests + AWS API Gateway v2 Mangum event test
```

## Local Development & Testing

From the repository root, `./scripts/dev.sh` runs both backend and frontend together. To work on the backend standalone:

```bash
cd backend
python3.12 -m venv .venv
.venv/bin/pip install -r requirements.txt pytest httpx uvicorn

# Start local API with auto-reload on http://127.0.0.1:8000 (Swagger UI at /api/docs)
APP_ENV=local .venv/bin/uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

# Run unit and Lambda handler tests
.venv/bin/pytest -v
```

## Step-by-Step: Adding a New API Endpoint

1. **Schema**: Add Pydantic `BaseModel` request and response classes in `app/schemas/` (either inside `stats.py` or a new module). Always bound array lengths and iteration counts (`Field(le=...)`) because the API is publicly reachable.
2. **Service Logic**: Implement the computation in `app/services/` as a pure Python function that is easy to test without HTTP plumbing.
3. **Router**: Expose the endpoint in `app/routes/` (or create a new router file and register `application.include_router(..., prefix="/api/v1")` in `app/main.py`). Keep all routes under `/api/*` so CloudFront forwards them to API Gateway.
4. **Tests**: Add unit tests in `tests/test_api.py` and run `.venv/bin/pytest -v`.
5. **Lambda Packaging Check**: From the repository root, run `./scripts/build-lambda.sh` to verify the `arm64` Linux bundle builds cleanly into `backend/dist/lambda.zip`.

## Adding Python Dependencies & AWS Lambda Limits

Production runs on **AWS Lambda (`arm64` / Graviton2, Python 3.12)** with these resource limits:
- **Memory**: `256 MB`
- **Timeout**: `10 seconds`
- **Rate Limits**: `10 requests/s` steady, `25` burst (enforced at HTTP API Gateway)
- **Disk**: Read-only code directory. `/tmp` is writable up to `512 MB`.
- **Unzipped Package Limit**: `250 MB` maximum

When adding a package:
1. Pin it in `backend/requirements.txt` (and add it to `pyproject.toml`).
2. Run `../scripts/build-lambda.sh`. That script downloads `manylinux2014_aarch64` Python 3.12 binary wheels (`--only-binary :all:`).
3. Packages like `numpy` fit comfortably. Avoid multi-hundred-megabyte deep learning wheels (such as `torch`) in the zip Lambda. If you ever want to serve a PyTorch model in production, coordinate an `infra/` update to use a container-backed Lambda or higher memory limit (see `../infra/README.md`).
4. Do not rename `lambda_entry.py` or its `handler` symbol, because AWS Lambda's configuration points to `lambda_entry.handler`.
