#!/bin/bash
set -eu
cd "$(dirname "$0")/../.."
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
bash scripts/server.sh "docker exec supabase-meta-nbjf4rky9szio1wij3hlyphb node -e 'fetch(\"http://127.0.0.1:8080/generators/typescript?included_schemas=public\").then(async r=>{if(!r.ok) throw Error(String(r.status)); process.stdout.write(await r.text())})'" >"$tmp"
grep -q 'learning_records:' "$tmp"
cp "$tmp" lib/database.types.ts
