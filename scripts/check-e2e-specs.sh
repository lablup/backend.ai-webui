#!/bin/bash
# Every e2e spec must load, and name only things that exist (#11467, #11372).
# Collects the tests without running them: no browser, cluster or credentials.
# verify.sh and .github/workflows/e2e-specs.yml both run this.
set -uo pipefail
cd "$(dirname "$0")/.."

# A part selection in the caller's shell would hide the other parts' specs.
unset E2E_PART E2E_ENV_FILE
export E2E_TELEMETRY_DISABLED=1

logs=$(mktemp -d)
trap 'rm -rf "$logs"' EXIT

node_modules/.bin/tsc -p tsconfig.e2e.json > "$logs/types" 2>&1 &
types=$!
# The configured html reporter would empty playwright-report/ even here.
node_modules/.bin/playwright test --list --reporter=list > "$logs/playwright" 2>&1 &
playwright=$!
node_modules/.bin/e2e list > "$logs/agent" 2>&1 &
agent=$!

fail=0
report() { # report <name> <log> <exit code> [line that proves tests were collected]
  if [ "$3" -eq 0 ] && { [ -z "${4:-}" ] || grep -qE "$4" "$2"; }; then
    echo ">> $1: ok"
  else
    echo "$1: FAILED (exit $3)"
    grep -vE '^ +\[[a-z-]+\] › ' "$2" | head -n 80
    fail=1
  fi
}
wait "$types"
report "types (e2e/, e2e-agent/)" "$logs/types" $?
wait "$playwright"
report "playwright test --list" "$logs/playwright" $? '^Total: [1-9]'
wait "$agent"
report "e2e list" "$logs/agent" $? '^e2e-agent/.* › '
exit $fail
