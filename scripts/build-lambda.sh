#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
BUILD_DIR="$BACKEND_DIR/build/package"
DIST_ZIP="$BACKEND_DIR/dist/lambda.zip"

rm -rf "$BUILD_DIR" "$DIST_ZIP"
mkdir -p "$BUILD_DIR" "$(dirname "$DIST_ZIP")"

if command -v uv >/dev/null 2>&1; then
  UV_NO_CONFIG=1 UV_INDEX_URL="https://pypi.org/simple" uv pip install \
    --python 3.12 \
    --python-platform aarch64-manylinux2014 \
    --python-version 3.12 \
    --only-binary :all: \
    --target "$BUILD_DIR" \
    -r "$BACKEND_DIR/requirements.txt"
else
  PIP_CONFIG_FILE=/dev/null python3 -m pip install \
    --index-url https://pypi.org/simple \
    --platform manylinux2014_aarch64 \
    --implementation cp \
    --python-version 3.12 \
    --only-binary=:all: \
    --target "$BUILD_DIR" \
    -r "$BACKEND_DIR/requirements.txt"
fi

cp -R "$BACKEND_DIR/app" "$BUILD_DIR/app"
cp "$BACKEND_DIR/lambda_entry.py" "$BUILD_DIR/lambda_entry.py"
find "$BUILD_DIR" -name "__pycache__" -type d -prune -exec rm -rf {} +

(
  cd "$BUILD_DIR"
  zip -rq "$DIST_ZIP" .
)

echo "Built Lambda bundle: $DIST_ZIP ($(du -h "$DIST_ZIP" | cut -f1))"
