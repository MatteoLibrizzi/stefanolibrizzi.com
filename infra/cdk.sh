#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
source ./aws.sh

if [[ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 && -s "$HOME/.nvm/nvm.sh" ]]; then
  source "$HOME/.nvm/nvm.sh" >/dev/null
  nvm use --silent 22 >/dev/null
fi

exec npx --no-install cdk --profile personal "$@"
