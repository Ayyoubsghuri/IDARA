#!/usr/bin/env bash
# ORDO setup for macOS / Linux: installs the app dependencies, downloads the model (qwen3.6:35b-a3b).
set -e
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "[ORDO] Node.js 20.19+ is required: https://nodejs.org"; exit 1; }
if ! command -v ollama >/dev/null; then
  echo "[ORDO] Ollama is not installed."
  echo "        macOS: download it from https://ollama.com/download"
  echo "        Linux: curl -fsSL https://ollama.com/install.sh | sh"
  exit 1
fi
npm install
node scripts/setup-model.mjs "$@"
echo "[ORDO] Setup complete. Run ./start.sh to launch ORDO."
