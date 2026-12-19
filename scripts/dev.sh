#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

if [[ ! -x "$ROOT_DIR/backend/.venv/bin/uvicorn" ]]; then
  echo "Setting up Python 3.12 virtual environment in backend/.venv..."
  python3 -m venv "$ROOT_DIR/backend/.venv"
  PIP_CONFIG_FILE=/dev/null "$ROOT_DIR/backend/.venv/bin/pip" install --index-url https://pypi.org/simple -r "$ROOT_DIR/backend/requirements.txt" pytest httpx uvicorn
fi

if [[ ! -d "$ROOT_DIR/frontend/node_modules" ]]; then
  echo "Installing frontend packages..."
  (cd "$ROOT_DIR/frontend" && NPM_CONFIG_USERCONFIG=/dev/null npm install --registry=https://registry.npmjs.org/)
fi

cleanup() {
  kill 0 2>/dev/null || true
}
trap cleanup EXIT INT TERM

echo "Starting FastAPI on http://127.0.0.1:8000 (Swagger UI: http://127.0.0.1:8000/api/docs)"
(
  cd "$ROOT_DIR/backend"
  APP_ENV=local ./".venv/bin/uvicorn" app.main:app --reload --host 127.0.0.1 --port 8000
) &

echo "Starting Vite frontend on http://localhost:5173"
(
  cd "$ROOT_DIR/frontend"
  npm run dev
) &

wait
