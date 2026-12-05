#!/usr/bin/env bash
# T-PERF-003d (R-PERF-003): the production build makes no network request. Runs `npm run build` inside a
# network namespace with no network (`unshare -n`); it must exit 0. A build that fetches a font fails.
# Run from build/website/ after `npm ci`:   npm run test:offline-build
set -euo pipefail
cd "$(dirname "$0")/../build/website"
if unshare -rn true 2>/dev/null; then
  unshare -rn sh -c 'ip link set lo up 2>/dev/null; npm run build'
elif sudo -n true 2>/dev/null; then
  # Some CI images forbid unprivileged user namespaces: cut the network as root, then build as this user.
  sudo -n unshare -n sh -c 'ip link set lo up 2>/dev/null; exec setpriv --reuid "$0" --regid "$(id -g "$0")" --init-groups env "PATH=$PATH" "HOME=$HOME" "NEXT_PUBLIC_WRITE_TO_EMAIL=$1" "NEXT_PUBLIC_BOTID_OFF=$2" npm run build' "$(id -u)" "${NEXT_PUBLIC_WRITE_TO_EMAIL:-}" "${NEXT_PUBLIC_BOTID_OFF:-}"
else
  echo "no way to cut the network here (unshare -n): run this in a container with no network" >&2
  exit 2
fi
echo "test:offline-build: npm run build passed with the network cut"
