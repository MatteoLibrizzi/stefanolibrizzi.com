# Stefano Librizzi · Portfolio & Statistical Lab

Personal website, interactive statistical laboratory, and serverless Python API for Stefano Librizzi.

Every push to `main` that changes `frontend/` or `backend/` builds and publishes your updates automatically. You do not need AWS credentials on your laptop to edit your site or ship new APIs.

## Quick Start (Local Development)

Prerequisites: Node.js 22+ and Python 3.12+.

Run both the frontend and the FastAPI backend with hot reload:

```bash
./scripts/dev.sh
```

Open these URLs in your browser:
- Website: `http://localhost:5173`
- Interactive API Docs (Swagger UI): `http://127.0.0.1:8000/api/docs`

## How to Customize Your Portfolio

All personal text, education entries, coursework, skills, social links, and project case studies live in one typed data file:

- `frontend/src/content/portfolio.ts`
- `frontend/src/content/schema.ts` (TypeScript data shapes)

Open this repository in any coding assistant (Cursor, Claude Code, Codex, or Antigravity) and ask it to update `frontend/src/content/portfolio.ts` with your real university courses, thesis work, or new projects. Because content is separated from layout and animation code, editing your portfolio data will not break visuals.

## How to Add a New Python API Endpoint

CloudFront forwards every `/api/*` request on the same domain to your Python 3.12 FastAPI service.

1. Define request and response models in `backend/app/schemas/`.
2. Put your statistical logic in `backend/app/services/`.
3. Register the route in `backend/app/routes/` and mount it in `backend/app/main.py` under `/api/v1`.
4. Add a test in `backend/tests/test_api.py` and run `cd backend && .venv/bin/pytest`.
5. Commit and push to `main`. GitHub Actions runs your tests, packages the Lambda bundle, and updates the live API in about one minute.

If you add a new pure-Python or prebuilt binary package (for example `numpy`), list it in `backend/requirements.txt`.

## Repository Layout

- `frontend/`: React 19, TypeScript, Vite, Tailwind CSS, and `motion/react` animations.
- `backend/`: Python 3.12 FastAPI application with Mangum AWS Lambda adapter.
- `infra/`: AWS CDK stack managing S3, CloudFront, HTTP API Gateway, Lambda, and GitHub OIDC roles.
- `scripts/`: Local dev launcher (`dev.sh`) and Lambda bundler (`build-lambda.sh`).
- `docs/INFRASTRUCTURE.md`: AWS administration, approval gates, custom domain setup, and teardown guide.
