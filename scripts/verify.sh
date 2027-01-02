#!/bin/bash
# Verification harness for Claude Code agents.
# Run from project root: bash scripts/verify.sh
# Agents should check for "=== ALL PASS ===" in the output.
#
# Stage 0 rebuilds the committed generated artifacts (Relay, search index)
# and waits — TypeScript reads __generated__ and the Vitest lane reads the
# search index. Every other check is a lane: lanes run in parallel, each
# writing its own log under $LOG_DIR, and are reported in a fixed order once
# all have finished — PASS prints one line plus the lane's `>>` scope notes,
# FAIL prints the tail of the lane's log. Wall time is stage 0 + the slowest
# lane instead of the sum.
#
# Lint, Format and the Vitest lanes look only at what this branch changed
# relative to the comparison base; PR CI runs the full tests and lints the
# affected packages in full, also on a change to pnpm-lock.yaml,
# pnpm-workspace.yaml, packages/eslint-config-bai/ or lint config in react/ or
# packages/backend.ai-*/. For a change to only the root package.json, run
# `pnpm -r lint:ci` once before pushing.
# The base is the merge-base with origin/main or origin/v2, whichever leaves
# fewer commits on HEAD (a tie picks origin/main), or with the local main when
# neither exists. Without a base, Lint and Vitest fail instead of running.
#
#   VERIFY_BASE=<ref> compare against this ref instead (a stack parent, or
#                     HEAD for uncommitted work only)
#   VERIFY_SERIAL=1   run lanes one at a time (debugging, small machines)
#   VERIFY_TESTS=1    add the Vitest suites CI runs (react, backend.ai-ui,
#                     agent-cli, review-overlay, root), limited to tests
#                     that import a changed file
#   VERIFY_TAIL=60    lines of a failed lane's log to print
#   VERIFY_LOG_DIR    lane logs, default node_modules/.cache/verify

set -uo pipefail
cd "$(dirname "$0")/.."

LOG_DIR="${VERIFY_LOG_DIR:-node_modules/.cache/verify}"
TAIL="${VERIFY_TAIL:-60}"
case "$TAIL" in '' | *[!0-9]*) TAIL=60 ;; esac
if ! { rm -rf "$LOG_DIR" && mkdir -p "$LOG_DIR"; }; then
  echo "cannot create lane log dir $LOG_DIR"
  exit 1
fi

FAIL=0
LANE_KINDS=()
LANE_NAMES=()
LANE_SLUGS=()

# Scope note: shown even when the lane passes, so the output says what was
# actually checked (changed files vs whole package, skipped parts).
note() { echo ">> $*"; }

# Run a package-local binary directly: `pnpm exec` costs ~1.5s of start-up per call.
bin() { # bin <package dir> <binary> [args...]
  local dir="$1" name="$2"
  shift 2
  if [ -x "$dir/node_modules/.bin/$name" ]; then
    (cd "$dir" && "./node_modules/.bin/$name" "$@")
  else
    (cd "$dir" && pnpm exec "$name" "$@")
  fi
}

# start_lane <gate|report> <name> <command...>
# `report` lanes print their output and never affect the exit code.
start_lane() {
  local kind="$1" name="$2"
  shift 2
  local slug
  slug=$(printf '%s' "$name" | tr -c 'A-Za-z0-9' '-')
  LANE_KINDS+=("$kind")
  LANE_NAMES+=("$name")
  LANE_SLUGS+=("$slug")
  (
    SECONDS=0
    "$@" > "$LOG_DIR/$slug.log" 2>&1
    echo "$? $SECONDS" > "$LOG_DIR/$slug.rc"
  ) &
  [ -n "${VERIFY_SERIAL:-}" ] && wait $!
  return 0
}

report_lane() { # report_lane <index>
  local kind="${LANE_KINDS[$1]}" name="${LANE_NAMES[$1]}" slug="${LANE_SLUGS[$1]}"
  local rc=1 secs=0
  if [ -s "$LOG_DIR/$slug.rc" ]; then
    read -r rc secs < "$LOG_DIR/$slug.rc" || { rc=1; secs=0; }
  fi
  echo "=== $name ==="
  if [ "$kind" = report ]; then
    cat "$LOG_DIR/$slug.log"
    echo "--- $name: REPORT (${secs}s) ---"
  elif [ "$rc" -eq 0 ] 2>/dev/null; then
    grep '^>> ' "$LOG_DIR/$slug.log" || true
    echo "--- $name: PASS (${secs}s) ---"
  else
    tail -n "$TAIL" "$LOG_DIR/$slug.log"
    echo "(full log: $LOG_DIR/$slug.log)"
    echo "--- $name: FAIL (${secs}s) ---"
    FAIL=1
  fi
  echo ""
}

# Sets CHANGED_BASE and BASE_LABEL (see the header); both stay empty when there
# is nothing to compare against.
select_base() {
  CHANGED_BASE=''
  BASE_LABEL=''
  if [ -n "${VERIFY_BASE:-}" ]; then
    if CHANGED_BASE=$(git rev-parse --verify --quiet "$VERIFY_BASE^{commit}"); then
      BASE_LABEL="VERIFY_BASE=$VERIFY_BASE"
      return
    fi
    echo "VERIFY_BASE=$VERIFY_BASE is not a commit; choosing the base automatically"
  fi
  local ref count best='' best_count=0
  for ref in origin/main origin/v2; do
    count=$(git rev-list --count "$ref..HEAD" 2>/dev/null) || continue
    if [ -z "$best" ] || [ "$count" -lt "$best_count" ]; then
      best=$ref
      best_count=$count
    fi
  done
  CHANGED_BASE=$(git merge-base HEAD "${best:-main}" 2>/dev/null) || return
  BASE_LABEL="merge-base with ${best:-main}"
}

no_base() {
  echo "no comparison base: run \`git fetch origin v2\` (or main), or set VERIFY_BASE=<ref>"
}

# Sets CHANGED_FILES (paths this branch touched relative to CHANGED_BASE,
# committed or not, plus untracked; deleted ones dropped). Returns 1 when there
# is no comparison base.
changed_since_base() {
  [ -n "$CHANGED_BASE" ] || return 1
  CHANGED_FILES=$({ git diff --name-only --diff-filter=ACMR "$CHANGED_BASE" --
                    git ls-files --others --exclude-standard; } \
    | sort -u \
    | while IFS= read -r f; do [ -f "$f" ] && echo "$f"; done)
  return 0
}

check_relay_drift() {
  # Relay generated artifacts are committed (see relay.dev production setup);
  # compiling and finding __generated__ dirty means a missing `pnpm relay` run.
  bin . relay-compiler || return 1
  bash scripts/check-generated-drift.sh Relay "pnpm relay" \
    react/src/__generated__ \
    packages/backend.ai-ui/src/__generated__
}

check_search_index_drift() {
  # The committed index is what ships — see docs/adr/0003-committed-search-index-artifact.md.
  pnpm --prefix ./react run search-index || return 1
  bash scripts/check-generated-drift.sh "Search index" "pnpm run search-index" \
    react/src/generated/searchIndex.json
}

# lint_changed <package dir> <path regex>: the package's `lint:files` on the
# changed files under it. Nothing to lint is a pass, also after a lint config
# change: untouched files are not linted again here.
lint_changed() {
  local dir="$1" list
  list=$(printf '%s\n' "$CHANGED_FILES" \
    | grep -E "^$2.*\.(js|jsx|mjs|cjs|ts|tsx|json|snap)$" \
    | grep -vE '/__generated__/|\.graphql\.' \
    | sed "s#^$dir/##")
  if [ -z "$list" ]; then
    note "$dir: no changed files"
    return 0
  fi
  note "$dir: $(printf '%s\n' "$list" | wc -l | tr -d ' ') changed file(s)"
  printf '%s\n' "$list" | xargs pnpm --prefix "$dir" run lint:files
}

check_lint() {
  # react, backend.ai-ui and backend.ai-review-overlay: every rule is
  # per-file, so only the files this branch changed are linted.
  # backend.ai-client and backend.ai-agent-cli are linted whole, and only when
  # either changed: their type-aware no-floating-promises rule can flag a
  # caller whose own content is unchanged.
  if ! changed_since_base; then
    no_base
    return 1
  fi
  if printf '%s\n' "$CHANGED_FILES" \
    | grep -qE '(^|/)(eslint\.config\.[cm]?js|eslint-suppressions\.json|package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|i18n\.schema\.json)$|^packages/eslint-config-bai/'; then
    note "lint config or dependencies changed — still only changed files linted; for a change to only the root package.json, run \`pnpm -r lint:ci\` once before pushing"
  fi
  local rc=0
  lint_changed react 'react/(src|vite-plugins)/' || rc=1
  lint_changed packages/backend.ai-ui 'packages/backend\.ai-ui/((src|\.storybook|test)/|vitest\.visual\.config\.)' || rc=1
  lint_changed packages/backend.ai-review-overlay 'packages/backend\.ai-review-overlay/' || rc=1
  if printf '%s\n' "$CHANGED_FILES" | grep -qE '^packages/backend\.ai-(client|agent-cli)/'; then
    pnpm -r --stream --filter backend.ai-client --filter backend.ai-agent-cli lint:ci || rc=1
  else
    note "backend.ai-client, backend.ai-agent-cli: no changed files"
  fi
  return $rc
}

check_format() {
  # Root legacy sources: whole tree (small). React / BUI / e2e / i18n: only the
  # files this branch touched — the same set lint-staged formats at commit
  # time, so a `--no-verify` commit cannot slip past. A full-tree check needs
  # the pre-existing drift fixed first.
  local rc=0
  pnpm run format || rc=1
  if ! changed_since_base; then
    note "no comparison base — changed-file format check skipped"
    return $rc
  fi
  # No full-tree fallback on a config change: it would fail on
  # the pre-existing drift, so the note is the signal to check the tree by hand.
  if printf '%s\n' "$CHANGED_FILES" \
    | grep -qE '(^|/)(\.prettierrc[^/]*|\.prettierignore|package\.json)$'; then
    note "prettier config or dependencies changed — still only changed files checked; run prettier --check on the tree yourself"
  fi
  local files
  files=$(printf '%s\n' "$CHANGED_FILES" \
    | grep -E '^(react/(src|vite-plugins)|packages/backend\.ai-ui/src|packages/backend\.ai-review-overlay|e2e)/.*\.(js|jsx|mjs|cjs|ts|tsx|json|css|scss|md)$|^resources/i18n/[^/]+\.json$' \
    | grep -vE '/__generated__/|^react/src/astryx-theme/built/')
  if [ -z "$files" ]; then
    note "no changed files under react/, packages/backend.ai-ui/, packages/backend.ai-review-overlay/, e2e/, resources/i18n/"
    return $rc
  fi
  note "$(printf '%s\n' "$files" | wc -l | tr -d ' ') changed file(s) checked with prettier"
  printf '%s\n' "$files" | xargs node_modules/.bin/prettier --check || rc=1
  return $rc
}

# vitest_lane <package dir>: only the tests that import a file this branch
# changed (`--changed <base>`).
vitest_lane() {
  local dir="$1"
  if ! changed_since_base; then
    no_base
    return 1
  fi
  note "tests related to files changed since ${CHANGED_BASE:0:10}"
  bin "$dir" vitest run --passWithNoTests --changed "$CHANGED_BASE"
}

check_warmup_paths() {
  # Every `server.warmup.clientFiles` entry (react/vite.config.ts) must exist:
  # a missing one only logs a `Pre-transform error` and silently shrinks
  # warmup coverage. Paths are relative to vite `root` (= react/).
  local config=react/vite.config.ts
  local missing=0
  while IFS= read -r path; do
    [ -z "$path" ] && continue
    local resolved
    if [[ "$path" == ./* ]] || [[ "$path" == ../* ]]; then
      resolved="react/${path#./}"
      resolved="${resolved/react\/..\//}"
    else
      resolved="react/$path"
    fi
    if [ ! -f "$resolved" ]; then
      echo "  missing: $path (resolved: $resolved)"
      missing=1
    fi
  done < <(awk '/warmup: \{/,/^[[:space:]]*\},/' "$config" \
    | grep -oE "'[^']+'" \
    | tr -d "'" \
    | grep -v '^clientFiles$')
  return $missing
}

check_terminology_drift() {
  # CHECK 1 (avoid-row drift in i18n values + manual prose) blocks in --strict
  # (FR-3049/FR-3373/FR-3374). CHECK 2/3 are advisory, sit at 0 findings and
  # never affect the exit code, so they stay in `pnpm run lint:terminology`.
  # False positive: scripts/terminology-i18n.allowlist.json or an inline
  # `[[i18n-term-ok]]`. CI runs the same checker on a path filter
  # (docs-checks.yml, terminology-content.yml).
  node scripts/check-terminology-i18n.mjs --strict --no-check2 --no-check3
}

check_stylex_injection() {
  # @stylexjs/unplugin appends ALL compiled CSS to one existing CSS asset;
  # without `cssInjectionTarget` (react/vite.config.ts) it picks whichever
  # stylesheet rollup emitted first — possibly a lazy route's. Nothing warns
  # when the predicate stops matching, so: (1) the config must declare it;
  # (2) when a production build is present, scripts/check-stylex-sheet.sh
  # (also run by bundle-size.yml) checks where the output landed (ADR 0048).
  local config=react/vite.config.ts

  if ! grep -q 'cssInjectionTarget' "$config"; then
    echo "cssInjectionTarget is missing from $config."
    echo "Without it the StyleX plugin appends authored CSS to an arbitrary"
    echo "code-split stylesheet. Restore the predicate pinning it to the"
    echo "stylesheet index.html links."
    return 1
  fi

  if [ ! -d react/build/assets ]; then
    note "no production build present — config gate only; run" \
      "\`pnpm run build:react-only\` for the full sentinel check"
    return 0
  fi
  scripts/check-stylex-sheet.sh react/build
}

check_astryx_theme_built() {
  # The committed `astryx theme build` artifacts under
  # react/src/astryx-theme/built/ must match the theme source; `-c` recompiles
  # in memory and exits non-zero on drift. Rebuild procedure: built/index.ts.
  # jiti ignores --conditions, so alias the subpath to what it resolves to (ADR 0013 §4).
  local theme
  theme=$(cd react && node --conditions=@backend.ai/source -p "require.resolve('backend.ai-ui/theme')") || return 1
  JITI_ALIAS="{\"backend.ai-ui/theme\":\"$theme\"}" \
    bin react astryx theme build -c \
    src/astryx-theme/built/backendai-default.ts \
    -o src/astryx-theme/built/backendai-default-built.css
}

check_astryx_integration() {
  # Astryx CLI discovery skips a `{Name}.doc.ts` that fails the schema with only
  # a stderr warning, silently dropping that BAI* component from the catalog.
  # This re-validates every contribution (errors fail, warnings pass).
  bin react astryx doctor integration validate backend.ai-ui
}

check_ui_common_agents() {
  # The UI-COMMON block is `ui-common agents` output (ADR 0009), so a
  # ui-common bump fails here until it is regenerated.
  bin react ui-common agents --check --write AGENTS.md
}

check_agent_mappings() {
  # `mappings/<Type>.yaml` references types, fields, enum values, terminology
  # concepts and manual headings that other changes can orphan; `doctor
  # --mappings` re-resolves all of them. The build is the CLI's own tsup run.
  pnpm --filter backend.ai-agent-cli run build > /dev/null || return 1
  node packages/backend.ai-agent-cli/dist/cli.js doctor --mappings
}

check_help_anchors() {
  # The header's "?" button opens a manual page#anchor from the hand-curated
  # react/src/helper/helpAnchors.json; a renamed heading turns it into a no-op
  # scroll with nothing failing. Resolves every target against the English
  # manual sources (FR-3773).
  node scripts/check-help-anchors.mjs
}

check_layer_order() {
  # The @layer order statement decides whether the brand theme outranks
  # Astryx's defaults, and both drift and misplacement are invisible at
  # runtime. Same reason as the ladder gate below: index.html-only PRs run no
  # vitest job, so the check lives here too.
  node scripts/migration-gates/layer-order-gate.mjs
}

check_compat_floor_report() {
  # The supported manager floor is read from the team dev catalog (ADR 0011),
  # which sits behind the dev VPN, so this can only report: the floor and the
  # application-code gates at or below it. CI has no gateway config and skips.
  local config="${DEV_GW_CONFIG:-$HOME/.config/fw/dev-gw.json}"
  if [ -z "${WEBUI_DEV_ENV_CATALOG:-}${WEBUI_DEV_ENV_CATALOG_URL:-}" ] && [ ! -f "$config" ]; then
    echo "skipped: no dev box gateway config ($config) — run \`pnpm run dev-env compat\` on a box that joined the gateway"
    return 0
  fi
  WEBUI_DEV_ENV_FETCH_TIMEOUT_MS=4000 node scripts/dev-env.mjs compat
  return 0
}

check_token_gate_report() {
  # Undeclared `var(--name)` produces no compiler, lint or runtime error. The
  # gate has pre-existing findings, so it is report-only here and the bar is
  # "no new findings" (CLAUDE.md § Verification Harness). Counts plus the
  # undeclared usages; the fix hints and the dynamic section stay in the gate.
  node scripts/migration-gates/astryx-token-gate.mjs --strict 2>&1 \
    | awk '/^--- dynamic/ { exit } /^declared custom properties/ || /^  [^ ].*var\(--/'
  return 0
}

# Chosen once for every lane; scripts/check-adr-pairs.mjs reads VERIFY_BASE.
select_base
if [ -n "$CHANGED_BASE" ]; then
  export VERIFY_BASE="$CHANGED_BASE"
  echo "comparison base: $BASE_LABEL (${CHANGED_BASE:0:10})"
else
  no_base
fi
echo ""

# Stage 0: the generated artifacts other lanes read.
start_lane gate "Relay" check_relay_drift
start_lane gate "Search index" check_search_index_drift
wait
report_lane 0
report_lane 1

# The coverage gate fails when a package defines `lint` without `lint:ci`,
# because a `pnpm -r lint:ci` run silently skips it.
start_lane gate "Lint script coverage" node scripts/lint-ci-coverage-gate.mjs
start_lane gate "Lint" check_lint
start_lane gate "Format" check_format
start_lane gate "TypeScript" bin react tsc --noEmit --incremental
# The react lane sees only the backend.ai-ui files react imports (through the
# `@backend.ai/source` export condition), and nothing pulls in the agent CLI,
# so each gets its own lane.
start_lane gate "TypeScript (backend.ai-ui)" bin packages/backend.ai-ui tsc --noEmit --incremental
start_lane gate "TypeScript (agent-cli)" bin packages/backend.ai-agent-cli tsc --noEmit
start_lane gate "TypeScript (review-overlay)" bin packages/backend.ai-review-overlay tsc --noEmit
# The review overlay client is vendored by the Chrome extension (ADR 0008).
start_lane gate "TypeScript (review overlay host seam)" \
  bin packages/backend.ai-review-overlay tsc --noEmit -p tsconfig.host.json
start_lane gate "Vite warmup paths" check_warmup_paths
start_lane gate "StyleX cssInjectionTarget" check_stylex_injection
start_lane gate "Astryx theme build" check_astryx_theme_built
start_lane gate "Astryx integration (backend.ai-ui)" check_astryx_integration
start_lane gate "ui-common agent block" check_ui_common_agents
# ADR 0009's import ban in ESLint covers JS/TS only; this also sees CSS @import.
start_lane gate "ui-common import mirror" node scripts/ui-common-codemod.mjs --check
# A local tarball pin fails here; a PR preview only fails in CI (typecheck.yml),
# so an unmerged ui-common change can still be verified end to end.
start_lane gate "ui-common pin" node scripts/ui-common-pin.mjs --check --allow-preview
start_lane gate "Cascade-layer order" check_layer_order
# The bare-name Astryx patch keys used to trip a second core at install time;
# with the patches gone (FR-4098) the lockfile is read instead (ADR 0009).
start_lane gate "Single Astryx core" node scripts/migration-gates/single-astryx-core-gate.mjs
# vitest.yml's path filter never fires for an index.html-only PR, so the
# ladder mirrors are checked here, always.
start_lane gate "z-index ladder mirrors" node scripts/migration-gates/z-index-ladder-gate.mjs
start_lane gate "Agent mappings" check_agent_mappings
start_lane gate "Help anchors (user manual)" check_help_anchors
start_lane gate "Terminology" check_terminology_drift
# ADR 0071: scenario tags follow e2e/README.md and every screen route has one.
start_lane gate "E2E scenarios" node scripts/e2e-scenarios/index.mjs check
# ADR 0018: every ADR and docs/ARCHITECTURE.md has a Korean `.ko.md` companion.
start_lane gate "ADR pairs" node scripts/check-adr-pairs.mjs
# ADR 0080: every rule file says which files load it.
start_lane gate "Rule file paths" node scripts/check-rule-paths.mjs
# Gates the non-English avoid-row DATA, a separate axis from CHECK 1 above; the
# hard gate is terminology-selftest.yml (FR-3051).
start_lane report "Terminology self-test (report-only here; hard gate in CI)" \
  node scripts/check-terminology-i18n.selftest.mjs
start_lane report "Astryx token gate (report-only; bar is no NEW findings)" \
  check_token_gate_report
start_lane report "Compat floor (report-only; the floor is in the team dev catalog, ADR 0011)" \
  check_compat_floor_report
# A `merge=` driver missing from git config does nothing, silently.
start_lane report "Merge drivers (report-only)" \
  node scripts/register-merge-drivers.mjs --check

if [ -n "${VERIFY_TESTS:-}" ]; then
  start_lane gate "Vitest (react)" vitest_lane react
  start_lane gate "Vitest (backend.ai-ui)" vitest_lane packages/backend.ai-ui
  start_lane gate "Vitest (agent-cli)" vitest_lane packages/backend.ai-agent-cli
  start_lane gate "Vitest (review-overlay)" vitest_lane packages/backend.ai-review-overlay
  start_lane gate "Vitest (root)" vitest_lane .
fi

echo "... $((${#LANE_NAMES[@]} - 2)) lanes running$([ -n "${VERIFY_SERIAL:-}" ] && echo ' serially' || echo ' in parallel'); logs in $LOG_DIR/"
echo ""
wait

i=2
while [ "$i" -lt "${#LANE_NAMES[@]}" ]; do
  report_lane "$i"
  i=$((i + 1))
done

echo "total: ${SECONDS}s"
if [ $FAIL -eq 0 ]; then
  echo "=== ALL PASS ==="
else
  echo "=== SOME CHECKS FAILED ==="
  exit 1
fi
