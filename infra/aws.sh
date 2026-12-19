#!/usr/bin/env bash
# Force personal AWS profile locally and abort unless caller identity matches expected account.
CONFIG="${STEFANO_DEPLOY_ENV:-$HOME/.config/stefanolibrizzi/deploy.env}"
if [[ ! -f "$CONFIG" ]]; then
  echo "Missing config file: $CONFIG" >&2
  exit 1
fi
# shellcheck source=/dev/null
source "$CONFIG"
: "${AWS_EXPECTED_ACCOUNT:?set AWS_EXPECTED_ACCOUNT in $CONFIG}"
: "${GITHUB_REPO:?set GITHUB_REPO in $CONFIG}"

unset AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN AWS_DEFAULT_PROFILE
export AWS_PROFILE=personal AWS_REGION=eu-west-2 AWS_PAGER=""
export AWS_EXPECTED_ACCOUNT GITHUB_REPO
export EXISTING_GITHUB_OIDC_ARN="${EXISTING_GITHUB_OIDC_ARN:-}"
export CUSTOM_DOMAIN_NAME="${CUSTOM_DOMAIN_NAME:-}"
export HOSTED_ZONE_ID="${HOSTED_ZONE_ID:-}"
export HOSTED_ZONE_NAME="${HOSTED_ZONE_NAME:-}"
export ACM_CERTIFICATE_ARN="${ACM_CERTIFICATE_ARN:-}"
export BUDGET_ALERT_EMAIL="${BUDGET_ALERT_EMAIL:-}"

if ! account=$(aws sts get-caller-identity --query Account --output text 2>/dev/null); then
  echo "AWS profile 'personal' is not signed in; run: aws login --profile personal" >&2
  exit 1
fi
if [[ "$account" != "$AWS_EXPECTED_ACCOUNT" ]]; then
  echo "Refusing: profile 'personal' resolved to $account, expected $AWS_EXPECTED_ACCOUNT" >&2
  exit 1
fi
