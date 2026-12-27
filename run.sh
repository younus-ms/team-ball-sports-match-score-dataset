#!/usr/bin/env bash
# Serve the app locally. Everything runs in the browser; there is no backend.
set -euo pipefail
cd "$(dirname "$0")"
PORT="${PORT:-8000}"
echo "Serving team-ball-sports-match-score-dataset on http://localhost:$PORT/"
echo "Open http://localhost:$PORT/TeamBallSports.html in your browser."
python3 -m http.server "$PORT"
