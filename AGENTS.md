# Agent Instructions for `stefanolibrizzi.com`

Read this file completely before modifying code in this repository. This repository powers Stefano Librizzi's live portfolio website, interactive statistical laboratory, and serverless Python API at `https://stefano.matteolibrizzi.com`.

## 1. System Architecture and Request Routing

- **Single-Origin Production Routing**: CloudFront terminates HTTPS and serves two origins behind one domain:
  - `/*` (default behavior): Serves static files from private S3 prefix `/site`. A CloudFront Function rewrites extensionless paths (such as `/projects`) to `/index.html`.
  - `/api/*` (uncached behavior): Forwards the full request path (`/api/v1/*`, `/api/docs`, `/api/openapi.json`) to AWS HTTP API Gateway and an `arm64` Python 3.12 FastAPI Lambda function.
- **Local Development Parity**: `frontend/vite.config.ts` proxies `/api` to `http://127.0.0.1:8000` so browser code uses relative `/api/...` URLs in both local development and production. Never hardcode `http://localhost:8000` in frontend source files.
- **Path Prefix Invariant**: Every backend route and OpenAPI/Swagger URL must remain under `/api/*` (`prefix="/api/v1"` for API routers, `docs_url="/api/docs"`, `openapi_url="/api/openapi.json"`). Routes outside `/api/*` will not reach Lambda in production.

## 2. Module Boundaries

- **`frontend/src/content/` (Data Layer)**:
  - `schema.ts` defines TypeScript interfaces for bio, projects, education, languages, skills, and links.
  - `portfolio.ts` holds all portfolio content.
  - Keep copy and structured entries in `portfolio.ts`. Do not hardcode personal text, coursework, or project descriptions inside React components.
- **`frontend/public/` (Static Files)**:
  - Place project images under `frontend/public/projects/` and downloadable files (such as a CV PDF) under `frontend/public/`. Reference them from root paths like `"/projects/example.png"` or `"/cv.pdf"`.
- **`frontend/src/simulations/` and `frontend/src/components/lab/`**:
  - Keep pure mathematical and probability calculations in `frontend/src/simulations/`.
  - Keep typed HTTP calls in `frontend/src/api/client.ts` and `frontend/src/api/types.ts`, matching Pydantic schemas in `backend/app/schemas/`.
  - Preserve separate desktop vs mobile animations: `HeroSection.tsx` mounts `StochasticCanvas.tsx` only on `(min-width: 768px) and (hover: hover)` and mounts touch-native `MobileSignalDeck.tsx` on mobile/touch viewports so phone scrolling and battery stay smooth.
- **`backend/app/` (FastAPI Service)**:
  - `schemas/`: Pydantic v2 request and response contracts with explicit bounds (`ge`, `le`, `max_length`) so public inputs cannot exhaust CPU or memory.
  - `services/`: Pure statistical or machine learning domain logic, decoupled from HTTP concerns.
  - `routes/`: Thin FastAPI `APIRouter` modules mounted under `/api/v1` in `backend/app/main.py`.
  - `lambda_entry.py`: Exposes `handler` (`Mangum(app, lifespan="off")`).

## 3. Hard Deployment and AWS Lambda Constraints

1. **Do Not Rename `lambda_entry.handler`**: Production AWS Lambda is configured to invoke `lambda_entry.handler`. The routine deployment role (`GithubAppDeployRole`) can update function code (`lambda:UpdateFunctionCode`) only and cannot change Lambda handler, memory, timeout, or environment variables.
2. **Lambda Runtime Limits**:
   - Architecture: `arm64` (`aarch64` Linux), Python `3.12`.
   - Memory: `256 MB`. Timeout: `10 seconds`.
   - Filesystem: Read-only except `/tmp` (up to `512 MB`).
   - Package size limit: Unzipped bundle in `backend/dist/lambda.zip` must stay well under AWS Lambda's `250 MB` limit, and every dependency in `backend/requirements.txt` must publish prebuilt `manylinux2014_aarch64` wheels for Python 3.12 (`--only-binary :all:`).
   - Do not add large deep-learning packages (such as `torch` or `tensorflow`) to `backend/requirements.txt`. Lightweight packages such as `numpy` fit, provided `./scripts/build-lambda.sh` succeeds.
3. **Two-Workflow CI/CD Split**:
   - **Automatic (`deploy-app.yml`)**: Pushing changes in `frontend/` or `backend/` to `main` runs tests, builds the UI and `arm64` Lambda zip, syncs S3, updates Lambda code, and invalidates CloudFront in ~45 seconds with no manual approval.
   - **Approval-Gated (`deploy-infra.yml`)**: Pushing code changes in `infra/` to `main` publishes `cdk diff` and **pauses** in the `cdk-approval` GitHub Environment until Matteo approves, because Matteo owns the AWS billing account. Do not modify `infra/` unless the user specifically asks for an infrastructure change (for example, increasing Lambda memory/timeout, adding a database, or changing domains), and remind the user that Matteo must approve the deployment on GitHub.

## 4. Security, Privacy, and Code Quality Rules

- **Public Repository**: Everything committed here is public on GitHub. Never commit `.env` files, API keys, tokens, AWS account IDs, IAM role ARNs, or personal phone numbers.
- **Registry Pinning**: Keep `frontend/.npmrc` and `infra/.npmrc` pinned to `https://registry.npmjs.org/`.
- **Clean Code and Comments**: Prefer clear naming, small cohesive modules, and explicit TypeScript/Pydantic types. Keep any code comment to a single line that explains non-obvious intent only.

## 5. Required Verification Before Committing

Run all checks relevant to the directories you touched before committing or pushing:

1. **If `backend/` or `scripts/build-lambda.sh` changed**:
   ```bash
   cd backend && .venv/bin/pytest -v
   ./scripts/build-lambda.sh
   ```
2. **If `frontend/` changed**:
   ```bash
   cd frontend && npm run build
   ```
3. **If `infra/` changed**:
   ```bash
   cd infra && npm run check && npm run synth:ci
   ```
