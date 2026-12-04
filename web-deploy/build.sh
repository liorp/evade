#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
npx expo export --platform web
backend/node_modules/.bin/esbuild web-deploy/worker.mjs --bundle --format=esm --platform=browser --tsconfig=backend/tsconfig.json --outfile=dist/_worker.js
