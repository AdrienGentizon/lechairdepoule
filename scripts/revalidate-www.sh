#!/bin/sh
set -eu

if [ -z "${1:-}" ]; then
  echo "usage: pnpm revalidate:www <cms-env-file>" >&2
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

www_url="$(read_var WWW_URL)"
secret="$(read_var CMS_WEBHOOK_SECRET)"

if [ -z "$www_url" ] || [ -z "$secret" ]; then
  echo "WWW_URL or CMS_WEBHOOK_SECRET not found in $env_file" >&2
  exit 1
fi

curl --fail --silent --show-error --request POST \
  --header "x-webhook-secret: $secret" \
  "$www_url/api/webhooks/cms"
echo
