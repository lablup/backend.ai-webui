"""Derive the two values that follow from the self-hosted fonts in resources/fonts/.

Usage (a maintainer tool, run when a font version changes; not part of verify or CI):
  uvx --python 3.13 --from fonttools --with brotli python scripts/pretendard-ranges.py [--write]

1. The unicode-range of the full-file fallback face in pretendard/pretendard.css:
   what PretendardVariable.woff2 covers and the 92 slices do not, limited to letters
   and marks plus every code point of the Greek and Cyrillic blocks.
2. The ESLint character class `fontlessGlyph` in packages/eslint-config-bai/react.js:
   icon-like symbols no self-hosted text face draws. That is So/Sm in U+2190-2BFF and
   U+1F100-1F2FF plus Pretendard's private-use glyphs, minus what a slice, the fallback
   face, Ubuntu or Roboto covers, minus default-emoji code points.

Without --write both values are printed; with --write both are validated first and then
replace the committed ones. Any failure writes nothing and exits non-zero.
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
# Category data changes between Unicode versions; the pinned Python above carries this one.
UNICODE_VERSION = "15.1.0"
# Greek and Coptic, Greek Extended, Cyrillic + Cyrillic Supplement: only text whose
# letters already load the full file uses their punctuation.
SCRIPT_BLOCKS = [(0x0370, 0x03FF), (0x1F00, 0x1FFF), (0x0400, 0x052F)]
SYMBOL_BLOCKS = [(0x2190, 0x2BFF), (0x1F100, 0x1F2FF)]
# Emoji_Presentation=Yes inside SYMBOL_BLOCKS, from Unicode emoji-data.txt 18.0.0.
EMOJI_PRESENTATION = (
    "231A-231B 23E9-23EC 23F0 23F3 25FD-25FE 2614-2615 2648-2653 267F 2693 26A1 26AA-26AB "
    "26BD-26BE 26C4-26C5 26CE 26D4 26EA 26F2-26F3 26F5 26FA 26FD 2705 270A-270B 2728 274C "
    "274E 2753-2755 2757 2795-2797 27B0 27BF 2B1B-2B1C 2B50 2B55 1F18E 1F191-1F19A "
    "1F1E6-1F1FF 1F201 1F21A 1F22F 1F232-1F236 1F238-1F23A 1F250-1F251"
)
FALLBACK_RANGE = re.compile(
    r"(src: url\(\./woff2/PretendardVariable\.woff2\)[^;]*;\s*unicode-range: )([^;]+)(;)"
)
ESLINT_CLASS = re.compile(r"(const fontlessGlyph = String\.raw`)(\[[^\]]*\])(\(\?!)")
HEX_RANGE = r"([0-9a-fA-F]+)(?:-([0-9a-fA-F]+))?"


def fail(message):
    sys.exit(f"pretendard-ranges: {message}; nothing written")


def parse_ranges(text, pattern=HEX_RANGE):
    cps = set()
    for a, b in re.findall(pattern, text):
        cps.update(range(int(a, 16), int(b or a, 16) + 1))
    return cps


def cmap(path):
    return set(TTFont(path).getBestCmap())


def covered_by_all(pattern):
    """Code points every file of a family covers (each weight is its own file)."""
    sets = [cmap(p) for p in sorted(glob.glob(os.path.join(FONTS, pattern)))]
    if not sets:
        fail(f"no font files match {pattern}")
    return set.intersection(*sets)


def slice_coverage(css):
    faces = [f for f in re.findall(r"@font-face \{(.*?)\}", css, re.S) if "woff2-dynamic-subset/" in f]
    if not faces:
        fail("no @font-face with a woff2-dynamic-subset/ source in pretendard.css")
    covered = set()
    for face in faces:
        ranges = re.search(r"unicode-range:([^;]+);", face).group(1)
        covered |= parse_ranges(ranges, r"U\+" + HEX_RANGE)
    return covered


def runs(cps, bridge=lambda c: False):
    """Consecutive runs; a gap whose code points all satisfy `bridge` is joined over."""
    cps = sorted(cps)
    i = 0
    while i < len(cps):
        j = i
        while j + 1 < len(cps) and all(bridge(c) for c in range(cps[j] + 1, cps[j + 1])):
            j += 1
        yield cps[i], cps[j]
        i = j + 1


def css_range(cps):
    return ", ".join(f"U+{a:x}" if a == b else f"U+{a:x}-{b:x}" for a, b in runs(cps))


def js_class(cps):
    unassigned = lambda c: unicodedata.category(chr(c)) == "Cn"
    body = "".join(
        f"\\u{{{a:X}}}" if a == b else f"\\u{{{a:X}}}-\\u{{{b:X}}}"
        for a, b in runs(cps, unassigned)
    )
    return f"[{body}]"


def replace_once(path, pattern, value):
    text = open(path, encoding="utf-8").read()
    new, n = pattern.subn(lambda m: m.group(1) + value + m.group(3), text)
    if n != 1:
        fail(f"{os.path.relpath(path, ROOT)}: expected one match of its marker, found {n}")
    return new


def main():
    if unicodedata.unidata_version != UNICODE_VERSION:
        fail(f"Unicode {unicodedata.unidata_version}, expected {UNICODE_VERSION}; run the pinned Python")
    css = open(CSS, encoding="utf-8").read()
    full = cmap(os.path.join(FONTS, "pretendard", "woff2", "PretendardVariable.woff2"))
    slices = slice_coverage(css)
    category = lambda c: unicodedata.category(chr(c))
    in_blocks = lambda c, blocks: any(a <= c <= b for a, b in blocks)

    fallback = {c for c in full - slices if category(c)[0] in "LM" or in_blocks(c, SCRIPT_BLOCKS)}
    ascii_letter = lambda c: chr(c).isascii() and chr(c).isalpha()
    if any(ascii_letter(c) or 0xAC00 <= c <= 0xD7A3 for c in fallback) or fallback & slices:
        fail("the fallback range would hold ASCII letters, Hangul syllables or slice code points")

    covered = slices | fallback | covered_by_all("ubuntu/*.woff2") | covered_by_all("roboto/*.woff2")
    symbols = {
        c for a, b in SYMBOL_BLOCKS for c in range(a, b + 1) if category(c) in ("So", "Sm")
    } | {c for c in full if category(c) == "Co"}
    fontless = symbols - covered - parse_ranges(EMOJI_PRESENTATION)
    rng, cls = css_range(fallback), js_class(fontless)

    if "--write" not in sys.argv[1:]:
        print(f"/* fallback unicode-range: {len(fallback)} code points */")
        print(rng)
        print(f"// fontlessGlyph: {len(fontless)} code points")
        print(cls)
        return
    css_out = replace_once(CSS, FALLBACK_RANGE, rng)
    eslint_out = replace_once(ESLINT, ESLINT_CLASS, cls)
    for path, text in ((CSS, css_out), (ESLINT, eslint_out)):
        open(path, "w", encoding="utf-8").write(text)
        print(f"wrote {os.path.relpath(path, ROOT)}")


if __name__ == "__main__":
    main()
