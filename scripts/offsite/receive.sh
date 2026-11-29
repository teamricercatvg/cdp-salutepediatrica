#!/bin/bash
set -euo pipefail
umask 077
cd /var/backups/cdp-offsite
exec 9>.lock
flock -n 9
IFS=' ' read -r stamp size digest
[[ $stamp =~ ^[0-9]{8}T[0-9]{6}Z$ && $size =~ ^[0-9]{1,12}$ && $digest =~ ^[a-f0-9]{64}$ ]]
tmp=$(mktemp .incoming.XXXXXXXX)
trap 'rm -f "$tmp"' EXIT
head -c "$size" > "$tmp"
test "$(stat -c %s "$tmp")" = "$size"
printf '%s  %s\n' "$digest" "$tmp" | sha256sum --check --status
mv -fT "$tmp" latest.cms
logger -t cdp-offsite "Ricevuto backup $stamp ($size byte)"
