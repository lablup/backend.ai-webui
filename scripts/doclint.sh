#!/usr/bin/env bash
# Runs the pinned doclint (lablup/backend.ai tools/doclint) from the repository
# root, for example: scripts/doclint.sh check --base origin/v2
# The first run builds it with Go into node_modules/.cache/doclint/<commit>/.
set -euo pipefail
cd "$(dirname "$0")/.."

COMMIT=555356721a98cfbe290ca7d93799bc3d49f94955
BIN_DIR="$PWD/node_modules/.cache/doclint/$COMMIT"

if [ ! -x "$BIN_DIR/doclint" ]; then
  GOBIN="$BIN_DIR" go install "github.com/lablup/backend.ai/tools/doclint@$COMMIT"
fi
exec "$BIN_DIR/doclint" "$@"
