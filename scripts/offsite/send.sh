#!/bin/bash
set -euo pipefail
umask 077
root=/var/backups/cdp-salutepediatrica
cd "$root"
exec 9>.lock
flock -w 900 9
stamp=$(find . -maxdepth 1 -type d -name '20*T*Z' -printf '%f\n' | sort | tail -1)
[[ $stamp =~ ^[0-9]{8}T[0-9]{6}Z$ ]]
find "$stamp/SHA256SUMS" -mmin -1440 | grep -q .
(cd "$stamp" && sha256sum --check --status SHA256SUMS)
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
tar -cf - "$stamp" | openssl cms -encrypt -binary -stream -aes-256-cbc -outform DER -out "$tmp" /etc/cdp-offsite/recovery.crt
digest=$(sha256sum "$tmp" | cut -d' ' -f1)
{ printf '%s %s %s\n' "$stamp" "$(stat -c %s "$tmp")" "$digest"; cat "$tmp"; } | ssh -F /etc/cdp-offsite/ssh_config cdp-offsite
