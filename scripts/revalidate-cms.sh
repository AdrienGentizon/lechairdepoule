#!/bin/sh
set -eu

if [ -z "${1:-}" ]; then
  echo "usage: pnpm revalidate:cms <cms-env-file>" >&2
  exit 1
fi

env_file="$1"

if [ ! -f "$env_file" ]; then
  echo "env file not found: $env_file" >&2
  exit 1
fi

read_var() {
  sed -n "s/^$1=//p" "$env_file" | tail -n 1 | tr -d "\"'"
}

cms_url="$(read_var CMS_URL)"
secret="$(read_var CMS_WEBHOOK_SECRET)"

if [ -z "$cms_url" ] || [ -z "$secret" ]; then
  echo "CMS_URL or CMS_WEBHOOK_SECRET not found in $env_file" >&2
  exit 1
fi

curl --fail --silent --show-error --request POST \
  --header "x-webhook-secret: $secret" \
  "$cms_url/api/webhooks/revalidate"
echo
