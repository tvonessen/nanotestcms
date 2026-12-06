#!/bin/sh
# Next.js standalone output (.next/standalone) does NOT include .next/static
# or public/ — without this copy the app serves HTML without CSS/JS/assets.
# deploy.sh performs the same copy for the live/ release; this script covers
# the direct-standalone setup (run.sh / `node .next/standalone/server.js`).
set -eu
cd "$(dirname "$0")/.."
mkdir -p .next/standalone/.next/static .next/standalone/public
cp -a .next/static/. .next/standalone/.next/static/
cp -a public/. .next/standalone/public/
