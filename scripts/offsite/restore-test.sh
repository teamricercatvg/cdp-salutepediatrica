#!/bin/bash
set -euo pipefail
# Riceve il CMS cifrato su stdin. La chiave privata resta sul Mac.
: "${CDP_RECOVERY_KEY:=$HOME/.config/cdp-infra/offsite/recovery.key}"
restore=$(bash scripts/server.sh 'umask 077; mktemp -d /var/tmp/cdp-restore.XXXXXXXX')
[[ "$restore" =~ ^/var/tmp/cdp-restore\.[[:alnum:]]{8}$ ]]
trap 'bash scripts/server.sh "rm -rf -- $restore"' EXIT
openssl cms -decrypt -binary -inform DER -inkey "$CDP_RECOVERY_KEY" | bash scripts/server.sh "tar -xf - -C '$restore'"
bash scripts/server.sh "cd '$restore' && bash -s" <<'REMOTE'
set -euo pipefail
base=$PWD
cd 20*T*Z
sha256sum --check --status SHA256SUMS
mkdir "$base/db" "$base/storage"
tar -xzf supabase-cluster.tar.gz -C "$base/db"
tar -xzf storage.tar.gz -C "$base/storage"
image=supabase/postgres:15.8.1.085
docker run --rm --network none -v "$base/db:/restore:ro" --entrypoint pg_verifybackup "$image" /restore
uid=$(docker run --rm --network none --entrypoint id "$image" -u postgres)
chown -R "$uid" "$base/db"
chmod 700 "$base/db"
name="cdp-restore-${base##*.}"
trap 'docker rm -f "$name" >/dev/null 2>&1 || true' EXIT
docker run -d --name "$name" --network none -v "$base/db:/var/lib/postgresql/data" --user postgres --entrypoint postgres "$image" -D /var/lib/postgresql/data -c config_file=/etc/postgresql/postgresql.conf -c listen_addresses='' >/dev/null
for i in {1..30}; do docker exec "$name" pg_isready -q && break; sleep 1; done
docker exec "$name" psql -U postgres -d postgres -Atc 'select (select count(*) from storage.objects),(select count(*) from storage.buckets),(select count(*) from auth.users)'
test -d "$base/storage/.minio.sys"
echo "Storage estratto; checksum archivio e cluster verificati."
docker rm -f "$name" >/dev/null
REMOTE
