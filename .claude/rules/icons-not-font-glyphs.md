---
description: Draw UI icons with lucide-react and keyboard keys with Kbd, never with a symbol character such as ⏎ ✓ ⚠ ⌘ that the text fonts do not cover
paths:
  - "react/**/*.{tsx,ts}"
  - "packages/backend.ai-ui/**/*.{tsx,ts}"
  - "resources/i18n/**/*.json"
  - "packages/backend.ai-ui/src/locale/**/*.json"
---

# Icons Are Lucide Icons, Not Font Glyphs

**An icon in the UI is a `lucide-react` icon and a keyboard key is a key component, never a
symbol character that depends on the text font.**

## Why

Pretendard is served as `unicode-range` slices plus a fallback face for letters only
(`resources/fonts/ADDING_FONTS.md`). A symbol outside the slices, Ubuntu and Roboto is drawn
by the operating system's font, so it looks different on every OS and can be missing
altogether. Before the fallback face was limited to letters, one such glyph made English and
Korean users download a 2 MB font file.

## Rules

1. Use a `lucide-react` icon sized `1em` for UI affordances: check, warning, menu, chevrons,
   close, … (`Check`, `TriangleAlert`, `Menu`, `ChevronDown`, `X`).
2. Show a keyboard key with a key component, which draws the key glyphs itself: Astryx `Kbd`
   through `@lablup/ui-common` (`<Kbd keys="mod+k" />`) or `<BAIText keyboard>`. Hand-written
   key symbols (`⌘ ⌥ ⇧ ⏎ ↵`) are not the way to show a key.
3. Common typographic symbols the slices cover are fine in text: arrows `→`, `≥`, `×`, `…`,
   en and em dashes, quotes. Currency signs and ordinary punctuation are text, not icons.
4. Emoji are fine (the emoji font draws them).
5. Translation strings follow the same rule, although lint does not read them.

## Pattern

### ❌ Wrong — the glyph depends on the OS font

```tsx
<BAIText type="secondary">Press ⏎ to save</BAIText>
```

### ✅ Correct — a key component

```tsx
import { Kbd } from '@lablup/ui-common/Kbd';

<BAIText type="secondary">
  Press <Kbd keys="enter" /> to save
</BAIText>
```

## Verification

- ESLint reports icon-like symbols (the arrow, technical, geometric, dingbat, … blocks) that
  no self-hosted font covers, in string literals, template text and JSX text. It does not
  read locale files or library code, and it allows emoji.
- It runs on `react/src` and `packages/backend.ai-ui/src`, except tests (`*.test.*`,
  `__test__/`, `__tests__/`), stories (`*.stories.*`), `*.doc.ts`, react's generated
  `src/astryx-theme/built/` and BUI's `src/astryx-docs/` (`iconGlyphRestrictions` in
  `packages/eslint-config-bai/react.js`).
- `bash scripts/verify.sh` passes.

## Related

- `resources/fonts/ADDING_FONTS.md` — how the fonts are split and loaded.
- `scripts/pretendard-ranges.py` — derives the fallback range and the lint's character class.
