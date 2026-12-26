---
description: Before editing a file one of the .github/instructions/ files covers, read that instruction file; nothing loads them into Claude Code on its own
paths:
  - "react/**/*.{tsx,ts}"
  - "packages/backend.ai-ui/**/*.{tsx,ts}"
  - "resources/i18n/**/*.json"
  - "packages/backend.ai-ui/src/locale/**/*.json"
  - "e2e/**/*.ts"
  - "packages/backend.ai-webui-docs/**/*.md"
  - "docs/adr/**/*.md"
  - "docs/ARCHITECTURE.md"
---

# Instruction Files

`.github/instructions/*.instructions.md` hold this project's deltas per area. Their
`applyTo` front matter is read by GitHub Copilot only. Before the first edit of a matching
file in a session, read the instruction file for it:

| File you edit                                                    | Read first                                       |
| ---------------------------------------------------------------- | ------------------------------------------------ |
| `react/**`, `packages/backend.ai-ui/src/**` (`.ts`, `.tsx`)      | `.github/instructions/react.instructions.md`     |
| `packages/backend.ai-ui/**/*.stories.{ts,tsx}`                   | `.github/instructions/storybook.instructions.md` |
| `resources/i18n/**`, `packages/backend.ai-ui/src/locale/**`      | `.github/instructions/i18n.instructions.md`      |
| `e2e/**/*.ts`                                                    | `.github/instructions/e2e.instructions.md`       |
| `packages/backend.ai-webui-docs/**/*.md`                         | `.github/instructions/docs.instructions.md`      |
| `docs/adr/**/*.md`, `docs/ARCHITECTURE.md`                       | `.github/instructions/adr.instructions.md`       |
