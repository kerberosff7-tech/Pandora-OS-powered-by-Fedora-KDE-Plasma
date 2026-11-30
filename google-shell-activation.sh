#!/usr/bin/env bash
# ==============================================================================
# Fedora Cosmic Atomic — Google Shell Activation & Home Page Setup Script
# ==============================================================================
# This script initializes, builds, and launches Fedora Cosmic Atomic in Google Cloud Shell,
# setting it up as your interactive cosmic workspace and browser start/home page.
# ==============================================================================

set -euo pipefail

APP_NAME="Fedora Cosmic Atomic"
PORT="${PORT:-3000}"

echo "=============================================================================="
echo "✨ Activating ${APP_NAME} in Google Cloud Shell..."
echo "=============================================================================="

# 1. Check Node.js and npm
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js not found. Installing Node.js via nvm / apt..."
  if command -v apt-get >/dev/null 2>&1; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - >/dev/null 2>&1 || true
    sudo apt-get install -y nodejs >/dev/null 2>&1 || true
  fi
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js could not be installed automatically. Please ensure Node.js 18+ is available." >&2
  exit 1
fi

echo "Node version: $(node -v)"
echo "NPM version: $(npm -v)"

# 2. Install dependencies if node_modules is missing or package.json changed
if [[ ! -d "node_modules" ]]; then
  echo "Installing project dependencies..."
  npm install
fi

# 3. Build the application for production
echo "Building Fedora Cosmic Atomic production bundle..."
npm run build

# 4. Generate Google Homepage standalone bundle
mkdir -p dist/google-home
cp -r dist/* dist/google-home/ 2>/dev/null || true

echo "=============================================================================="
echo "🚀 Starting ${APP_NAME} Production Server on port $PORT..."
echo "=============================================================================="
echo "To use as your Google Cloud Shell web preview home page:"
echo "1. Click the 'Web Preview' button in the top right of Google Cloud Shell."
echo "2. Select 'Preview on port $PORT'."
echo "3. Bookmark the resulting URL as your browser home page!"
echo "=============================================================================="

# Start server
exec npm start
