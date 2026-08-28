#!/usr/bin/env bash
#
# One-command dev startup for the Nexa storefront (macOS / Linux).
#
# Runs npm install on first run, warns if the API is not reachable,
# then starts the Vite dev server on port 5173.
#
# Usage:
#   ./start.sh                 # start on port 5173
#   PORT=3000 ./start.sh       # different port

set -euo pipefail

cd "$(dirname "$0")"

PORT="${PORT:-5173}"

cyan=$'\033[36m'; green=$'\033[32m'; yellow=$'\033[33m'
red=$'\033[31m';  dim=$'\033[2m';    reset=$'\033[0m'

printf '\n  %sNexa Storefront%s\n' "$cyan" "$reset"
printf '  %s---------------%s\n' "$dim" "$reset"

# --- Require Node -----------------------------------------------------------
if ! command -v node >/dev/null 2>&1; then
  printf '  %sNode.js 18+ was not found on PATH. Install it from https://nodejs.org%s\n' "$red" "$reset"
  exit 1
fi

NODE_MAJOR="$(node --version | sed 's/^v//' | cut -d. -f1)"
if [ "$NODE_MAJOR" -lt 18 ]; then
  printf '  %sNode 18+ is required (found v%s).%s\n' "$red" "$NODE_MAJOR" "$reset"
  exit 1
fi

# --- Install dependencies on first run --------------------------------------
if [ ! -d "node_modules" ]; then
  printf '  %sInstalling dependencies (first run, this takes a minute)...%s\n' "$yellow" "$reset"
  npm install
fi

# --- Check the API ----------------------------------------------------------
API_UP=0
if command -v curl >/dev/null 2>&1; then
  if curl -fsS -m 3 http://localhost:8000/api/health >/dev/null 2>&1; then
    API_UP=1
  fi
fi

printf '\n'
if [ "$API_UP" = "1" ]; then
  printf '  %sAPI    http://localhost:8000  (reachable)%s\n' "$green" "$reset"
else
  printf '  %sAPI    http://localhost:8000  NOT REACHABLE%s\n' "$yellow" "$reset"
  printf '  %s       The app will load, but every data view will show its error state.%s\n' "$dim" "$reset"
  printf '  %s       Start the backend in another terminal:%s\n' "$dim" "$reset"
  printf '  %s         cd ../ep_backend && ./start.sh%s\n' "$dim" "$reset"
fi

printf '  %sApp    http://localhost:%s%s\n' "$green" "$PORT" "$reset"
printf '\n'
printf '  %sDemo accounts%s\n'                          "$dim" "$reset"
printf '  %s  admin     admin@nexa.com / Admin@123%s\n' "$dim" "$reset"
printf '  %s  customer  demo@nexa.com / Demo@123%s\n'   "$dim" "$reset"
printf '\n'
printf '  %sCtrl+C to stop.%s\n\n' "$dim" "$reset"

exec npm run dev -- --port "$PORT" --strictPort
