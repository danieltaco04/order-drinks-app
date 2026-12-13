#!/usr/bin/env bash
# Start the app for local development. Ctrl+C stops everything.
#   ./dev.sh            backend + website, on this computer only
#   ./dev.sh --lan      backend + website, also reachable from phones on the same Wi-Fi
#   ./dev.sh --mobile   backend + phone app (scan the QR code with Expo Go)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
MODE="${1:-}"

case "$MODE" in
  "" | --lan | --mobile) ;;
  *) echo "Usage: ./dev.sh [--lan | --mobile]" >&2; exit 1 ;;
esac

# --- First-run setup ---------------------------------------------------------
if [ ! -d "$ROOT/backend/.venv" ]; then
  echo "Setting up backend..."
  python3 -m venv "$ROOT/backend/.venv"
  "$ROOT/backend/.venv/bin/pip" install -q -r "$ROOT/backend/requirements.txt"
fi
if [ ! -f "$ROOT/backend/.env" ] || ! grep -q "^BARTENDER_PASSWORD_HASH='\$2" "$ROOT/backend/.env"; then
  echo "No bartender password set yet. Let's choose one."
  (cd "$ROOT/backend" && .venv/bin/python set_password.py)
fi
APP_DIR="$ROOT/frontend"
[ "$MODE" = "--mobile" ] && APP_DIR="$ROOT/mobile"
if [ ! -d "$APP_DIR/node_modules" ]; then
  echo "Installing $(basename "$APP_DIR") dependencies..."
  (cd "$APP_DIR" && npm install)
fi
[ -f "$ROOT/frontend/.env" ] || cp "$ROOT/frontend/.env.example" "$ROOT/frontend/.env"

# --- Network address for phones ----------------------------------------------
HOST=127.0.0.1
if [ -n "$MODE" ]; then
  IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || hostname -I 2>/dev/null | awk '{print $1}')"
  if [ -z "$IP" ]; then
    echo "Could not find this computer's local IP address. Are you on Wi-Fi?" >&2
    exit 1
  fi
  HOST=0.0.0.0
fi

trap 'kill 0' EXIT

if [ "$MODE" = "--mobile" ]; then
  (cd "$ROOT/backend" && .venv/bin/uvicorn main:app --reload --host "$HOST" --port 8000) &
  echo ""
  echo "  Backend: http://$IP:8000. Scan the QR code below with Expo Go (Android) or the Camera app (iOS)."
  echo ""
  # Expo runs in the foreground so its QR code and keyboard shortcuts work.
  cd "$ROOT/mobile" && npx expo start
  exit
fi

VITE_FLAGS=""
if [ "$MODE" = "--lan" ]; then
  VITE_FLAGS="--host"
  # Real environment variables take priority over the .env files.
  export ALLOWED_ORIGINS="http://localhost:5173,http://$IP:5173"
  export VITE_API_BASE="http://$IP:8000"
  echo ""
  echo "  Open on your phone: http://$IP:5173"
  echo ""
fi

(cd "$ROOT/backend" && .venv/bin/uvicorn main:app --reload --host "$HOST" --port 8000) &
(cd "$ROOT/frontend" && npm run dev -- --port 5173 --strictPort $VITE_FLAGS) &
wait
