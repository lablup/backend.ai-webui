#!/usr/bin/env bash
# StyleX stylesheet gate on a production build (ADR 0048): the sentinel rule
# authored in react/src/pages/AstryxStylexProbePage/AstryxStylexProbePage.tsx
# must land in exactly one stylesheet, and index.html must link that one LAST —
# the output is unlayered, so it has to follow the app's unlayered CSS.
# Keep STYLEX_SENTINEL in sync with that page's `sentinel` style.
# Run by scripts/verify.sh (when a build is present) and bundle-size.yml.
# Usage: check-stylex-sheet.sh [build dir, relative to the caller's cwd;
#        default react/build under the repo root]
set -euo pipefail

STYLEX_SENTINEL='z-index: ?2147480001'
if [ $# -eq 0 ]; then
  cd "$(dirname "$0")/.."
  build=react/build
else
  build=${1%/}
fi
assets=$build/assets
where="Look at cssInjectionTarget and initialChunkGroups in react/vite.config.ts and react/src/stylex-output.css (ADR 0048, 'StyleX')."

fail() {
  if [ -n "${GITHUB_ACTIONS:-}" ]; then
    echo "::error title=StyleX stylesheet::$1"
  fi
  echo "$1"
  echo "$where"
  exit 1
}

if [ ! -d "$assets" ] || [ ! -f "$build/index.html" ]; then
  echo "No production build at $build; run \`pnpm run build:react-only\` first."
  exit 1
fi

# Paths may contain spaces: lists are newline-separated and read line by line.
hits=$(grep -lE "$STYLEX_SENTINEL" "$assets"/*.css 2>/dev/null || true)
hit_count=$(printf '%s\n' "$hits" | grep -c . || true)
hit_list=$(printf '%s\n' "$hits" | sed '/^$/d' | paste -sd ',' - | sed 's/,/, /g')
linked=$(grep -oE 'href="/?assets/[^"]+\.css"' "$build/index.html" |
  sed -E 's#^href="/?##; s#"$##' || true)
entry_hits=$(printf '%s\n' "$hits" | while IFS= read -r f; do
  [ -n "$f" ] || continue
  if printf '%s\n' "$linked" | grep -qxF "${f#"$build"/}"; then
    printf '%s\n' "$f"
  fi
done)

if [ -z "$entry_hits" ]; then
  fail "StyleX sentinel not found in a stylesheet $build/index.html links: cssInjectionTarget no longer matches the entry CSS asset, so authored xstyle/StyleX output lands somewhere else (or nowhere).${hit_list:+ Found instead in: $hit_list}"
fi
if [ "$hit_count" -gt 1 ]; then
  fail "StyleX sentinel is in more than one stylesheet: $hit_list. The StyleX output must be in exactly one."
fi
last=$(printf '%s\n' "$linked" | tail -1)
if [ "$build/$last" != "$entry_hits" ]; then
  fail "StyleX output is in ${entry_hits#"$build"/}, but $build/index.html links $last after it. Unlayered StyleX rules must come after the app's unlayered CSS: the sheet holding them must be the last one index.html links."
fi
echo "sentinel found in: $entry_hits (last linked stylesheet)"
