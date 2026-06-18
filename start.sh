#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install
fi

if [ ! -d ".next" ]; then
  echo "Building application..."
  npm run build
fi

node scripts/start.js
