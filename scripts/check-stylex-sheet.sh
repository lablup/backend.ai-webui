#!/usr/bin/env bash
# StyleX stylesheet gate on a production build (ADR 0048): the sentinel rule
# authored in react/src/pages/AstryxStylexProbePage/AstryxStylexProbePage.tsx
# must land in exactly one stylesheet, and index.html must link that one LAST —
# the output is unlayered, so it has to follow the app's unlayered CSS.
# Keep STYLEX_SENTINEL in sync with that page's `sentinel` style.
# Run by scripts/verify.sh (when a build is present) and bundle-size.yml.
# Usage: check-stylex-sheet.sh [build dir, default react/build]
set -euo pipefail
cd "$(dirname "$0")/.."

STYLEX_SENTINEL='z-index: ?2147480001'
build=${1:-react/build}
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

hits=$(grep -lE "$STYLEX_SENTINEL" "$assets"/*.css 2>/dev/null || true)
linked=$(grep -oE 'href="/?assets/[^"]+\.css"' "$build/index.html" |
  sed -E 's#^href="/?##; s#"$##' || true)
entry_hits=$(for f in $hits; do
  if echo "$linked" | grep -qxF "${f#"$build"/}"; then echo "$f"; fi
done)

if [ -z "$entry_hits" ]; then
  fail "StyleX sentinel not found in a stylesheet $build/index.html links: cssInjectionTarget no longer matches the entry CSS asset, so authored xstyle/StyleX output lands somewhere else (or nowhere).${hits:+ Found instead in: $(echo $hits)}"
fi
if [ "$(echo "$hits" | wc -l)" -gt 1 ]; then
  fail "StyleX sentinel is in more than one stylesheet: $(echo $hits). The StyleX output must be in exactly one."
fi
last=$(echo "$linked" | tail -1)
if [ "$build/$last" != "$entry_hits" ]; then
  fail "StyleX output is in ${entry_hits#"$build"/}, but $build/index.html links $last after it. Unlayered StyleX rules must come after the app's unlayered CSS: the sheet holding them must be the last one index.html links."
fi
echo "sentinel found in: $entry_hits (last linked stylesheet)"
