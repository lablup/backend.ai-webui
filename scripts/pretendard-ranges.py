"""Derive the two values that follow from the self-hosted fonts in resources/fonts/.

Usage (a maintainer tool, run when a font version changes; not part of verify or CI):
  uvx --from fonttools --with brotli python scripts/pretendard-ranges.py [--write]

1. The unicode-range of the full-file fallback face in pretendard/pretendard.css:
   what PretendardVariable.woff2 covers and the 92 slices do not, limited to letters
   and marks plus every code point of the Greek and Cyrillic blocks.
2. The ESLint character class `fontlessGlyph` in packages/eslint-config-bai/react.js:
   what PretendardVariable.woff2 covers and none of the slices, Ubuntu, Roboto or the
   fallback face does, minus format, control and whitespace characters.

Without --write both values are printed; with --write they replace the committed ones.
"""

import glob
import os
import re
import sys
import unicodedata

from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, "resources", "fonts")
CSS = os.path.join(FONTS, "pretendard", "pretendard.css")
ESLINT = os.path.join(ROOT, "packages", "eslint-config-bai", "react.js")
# Greek and Coptic, Greek Extended, Cyrillic + Cyrillic Supplement: only text whose
# letters already load the full file uses their punctuation.
SCRIPT_BLOCKS = [(0x0370, 0x03FF), (0x1F00, 0x1FFF), (0x0400, 0x052F)]
FALLBACK_RANGE = re.compile(
    r"(src: url\(\./woff2/PretendardVariable\.woff2\)[^;]*;\s*unicode-range: )([^;]+)(;)"
)
ESLINT_CLASS = re.compile(r"(const fontlessGlyph = String\.raw`)(\[[^\]]*\])(\(\?!)")


def cmap(path):
    return set(TTFont(path).getBestCmap())


def covered_by_all(pattern):
    """Code points every file of a family covers (each weight is its own file)."""
    sets = [cmap(p) for p in sorted(glob.glob(os.path.join(FONTS, pattern)))]
    if not sets:
        sys.exit(f"no font files match {pattern}")
    return set.intersection(*sets)


def slice_coverage(css):
    covered = set()
    for face in re.findall(r"@font-face \{(.*?)\}", css, re.S):
        if "woff2-dynamic-subset/" not in face:
            continue
        ranges = re.search(r"unicode-range:([^;]+);", face).group(1)
        for a, b in re.findall(r"U\+([0-9a-fA-F]+)(?:-([0-9a-fA-F]+))?", ranges):
            covered.update(range(int(a, 16), int(b or a, 16) + 1))
    return covered


def runs(cps):
    cps = sorted(cps)
    i = 0
    while i < len(cps):
        j = i
        while j + 1 < len(cps) and cps[j + 1] == cps[j] + 1:
            j += 1
        yield cps[i], cps[j]
        i = j + 1


def css_range(cps):
    return ", ".join(f"U+{a:x}" if a == b else f"U+{a:x}-{b:x}" for a, b in runs(cps))


def js_class(cps):
    body = "".join(
        f"\\u{{{a:X}}}" if a == b else f"\\u{{{a:X}}}-\\u{{{b:X}}}" for a, b in runs(cps)
    )
    return f"[{body}]"


def main():
    css = open(CSS, encoding="utf-8").read()
    full = cmap(os.path.join(FONTS, "pretendard", "woff2", "PretendardVariable.woff2"))
    lacking = full - slice_coverage(css)
    in_blocks = lambda c: any(a <= c <= b for a, b in SCRIPT_BLOCKS)
    category = lambda c: unicodedata.category(chr(c))
    fallback = {c for c in lacking if category(c)[0] in "LM" or in_blocks(c)}
    fontless = {
        c
        for c in lacking - fallback - covered_by_all("ubuntu/*.woff2") - covered_by_all("roboto/*.woff2")
        if category(c)[0] != "Z" and category(c) not in ("Cf", "Cc")
    }
    rng, cls = css_range(fallback), js_class(fontless)

    if "--write" not in sys.argv[1:]:
        print(f"/* fallback unicode-range: {len(fallback)} code points (Unicode {unicodedata.unidata_version}) */")
        print(rng)
        print(f"// fontlessGlyph: {len(fontless)} code points")
        print(cls)
        return
    for path, pattern, value in ((CSS, FALLBACK_RANGE, rng), (ESLINT, ESLINT_CLASS, cls)):
        text = open(path, encoding="utf-8").read()
        new, n = pattern.subn(lambda m: m.group(1) + value + m.group(3), text)
        if n != 1:
            sys.exit(f"{path}: expected one match, found {n}")
        open(path, "w", encoding="utf-8").write(new)
        print(f"wrote {os.path.relpath(path, ROOT)}")


if __name__ == "__main__":
    main()
