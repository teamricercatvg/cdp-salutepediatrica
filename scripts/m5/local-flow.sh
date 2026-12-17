#!/usr/bin/env bash
# Run after supabase start and npm run build on an isolated local Docker profile.
set -euo pipefail
cd "$(dirname "$0")/../.."
export PGHOST=127.0.0.1 PGPORT=55322 PGUSER=postgres PGPASSWORD=postgres PGDATABASE=postgres
unset PGHOSTADDR PGSERVICE
settings=$(supabase status -o json)
read_setting() {
  printf '%s' "$settings" | node -p "JSON.parse(require('node:fs').readFileSync(0,'utf8')).$1"
}
SUPABASE_URL=$(read_setting API_URL)
[[ "$SUPABASE_URL" == "http://127.0.0.1:55321" ]] || exit 1
export SUPABASE_URL GOOGLE_CLIENT_ID=""
export SUPABASE_ANON_KEY="$(read_setting ANON_KEY)" SUPABASE_SERVICE_ROLE_KEY="$(read_setting SERVICE_ROLE_KEY)"
export NEXT_PUBLIC_SUPABASE_URL="$SUPABASE_URL" NEXT_PUBLIC_SUPABASE_ANON_KEY="$SUPABASE_ANON_KEY"
[[ -n "$SUPABASE_SERVICE_ROLE_KEY" && "$SUPABASE_SERVICE_ROLE_KEY" != "undefined" ]] || exit 1
docker inspect supabase_db_cdp-m1 --format '{{.State.Running}}' | grep -qx true
node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3305 &
web_pid=$!
trap 'kill "$web_pid" 2>/dev/null || true' EXIT
for i in {1..30}; do
  kill -0 "$web_pid"
  if curl -sf http://127.0.0.1:3305/login >/dev/null; then break; fi
  sleep 1
done
kill -0 "$web_pid"
psql -X -v ON_ERROR_STOP=1 -c "update admission_calls set enabled=true,version='Example-v3',opens_at=now()-interval '1 hour',closes_at=now()+interval '1 day';"
node scripts/m5/flow.mjs
node scripts/m5/flow.mjs --mobile
node scripts/m5/flow.mjs --eu
