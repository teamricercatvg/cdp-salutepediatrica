#!/bin/sh
# A local Docker image prune can leave both CDP timers without their scanner.
set -eu
if ! /usr/bin/docker image inspect cdp-m2-scan:latest >/dev/null 2>&1; then
 /usr/bin/docker image load -i /opt/cdp-m2/scan.tar
fi
