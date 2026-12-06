#!/bin/sh
# Direct-standalone runner (e.g. Mittwald Studio staging app): no live/ swap,
# no deploy.sh — the server runs straight from .next/standalone in the app root.
#
# Why a wrapper instead of `HOSTNAME=0.0.0.0 node .next/standalone/server.js`
# as the mStudio start command: mittnitectl misparses the env prefix, which
# makes the job crashLoop. A wrapper also fixes HOSTNAME reliably: in containers
# HOSTNAME is already set (container name) and dotenv does NOT override existing
# env vars, so HOSTNAME in .env has no effect — it must be exported into the
# process environment before node starts.
cd "$(dirname "$0")"
set -a
. ./.env
set +a
HOSTNAME=0.0.0.0
export HOSTNAME
exec node .next/standalone/server.js
