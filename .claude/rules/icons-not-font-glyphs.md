---
description: Draw UI icons with lucide-react, never with a symbol character such as ⏎ ✓ ⚠ ⌘ that the text fonts do not cover
---

# Icons Are Lucide Icons, Not Font Glyphs

**An icon in the UI is a `lucide-react` icon, never a symbol character that depends on the
text font.**

## Why

Pretendard is served as `unicode-range` slices plus a fallback face for letters only
(`resources/fonts/ADDING_FONTS.md`). A symbol outside the slices, Ubuntu and Roboto is drawn
by the operating system's font, so it looks different on every OS and can be missing
altogether. Before the fallback face was limited to letters, one such glyph made English and
Korean users download a 2 MB font file.

## Rules

1. Use a `lucide-react` icon sized `1em` for UI affordances: Enter, check, warning,
   keyboard-key hints (`CornerDownLeft`, `Check`, `TriangleAlert`, `Command`, …).
2. Common typographic symbols the slices cover are fine in text: arrows `→`, `≥`, `×`, `…`,
   en and em dashes, quotes.
3. Emoji are fine (the emoji font draws them).
4. Translation strings follow the same rule, although lint does not read them.

## Pattern

### ❌ Wrong — the glyph depends on the OS font

```tsx
<BAIText type="secondary">Press ⏎ to save</BAIText>
```

### ✅ Correct — an icon

```tsx
import { CornerDownLeft } from 'lucide-react';

<BAIText type="secondary">
  Press <CornerDownLeft size="1em" aria-label="Enter" /> to save
</BAIText>
```

## Verification

- ESLint reports such a character in string literals, template text and JSX text of
  `react/src` and `packages/backend.ai-ui/src` (`iconGlyphRestrictions` in
  `packages/eslint-config-bai/react.js`); tests, stories and `*.doc.ts` are exempt.
- `bash scripts/verify.sh` passes.

## Related

- `resources/fonts/ADDING_FONTS.md` — how the fonts are split and loaded.
- `resources/fonts/pretendard/pretendard.css` — the slices and the letters-only fallback face.
