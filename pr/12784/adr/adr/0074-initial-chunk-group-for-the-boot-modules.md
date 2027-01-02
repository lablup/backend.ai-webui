# 0074 — Initial chunk group for the boot modules

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- Rolldown collects the [boot modules](#glossary) of `react/src/hooks` and `react/src/helper` into one [initial chunk group](#glossary) named `boot`.
- This replaces two parts of [ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.md) section 5: the **No group for `react/src`** item and the number of groups, which becomes eight. The rest of ADR 0048 stays in force.

## Context

- **Cycles removed**: [ADR 0073](0073-folder-dependency-direction.md) forbids file cycles. One cycle of ten files in `react/src` had kept the modules around it in a single chunk.
- **Split chunks**: Without the cycle, the modules that lazy chunks also import and the modules only the entry imports fall into separate automatic chunks. The login page then loads 35 chunks, above the budget of 32.
- **Stylesheet order**: The stylesheet of a module that the entry and a lazy chunk share is linked after the entry sheet, so `scripts/check-stylex-sheet.sh` fails.

## Diagram

```mermaid
flowchart LR
  entry["index.tsx"] -- "static import" --> boot["boot chunk: hooks, helper, their dependencies"]
  lazy["lazy chunks"] -- "static import" --> boot
  entry -- "static import" --> libs["seven library groups of ADR 0048"]
```

## Decision

### 1. `boot` is the eighth initial chunk group

- **Config**: `initialChunkGroups` in `react/vite.config.ts` holds `boot` with the test `/[\\/]react[\\/]src[\\/](hooks|helper)[\\/]/`, priority 10 and `tags: ['$initial']`, without `maxSize`.
- **Dependencies**: The group also takes the dependencies of its modules that no group of higher priority took, such as `react/src/jotaiStore.ts` and `react/src/global-stores.ts`.

Measured 2026-12-29 on a production build:

| Login page               | Without `boot`   | With `boot`      |
| ------------------------ | ---------------- | ---------------- |
| Initial chunks           | 35               | 12               |
| Raw, gzip                | 2.37 MB, 0.74 MB | 2.36 MB, 0.73 MB |
| Modules                  | 1,655            | the same 1,655   |
| Modules from `react/src` | 132              | the same 132     |
| `zod`, `ai`, `@ai-sdk/*` | 0                | 0                |
| StyleX check             | fails            | passes           |

- **AI libraries**: ADR 0048 rejected an `app` group because it pulled `zod` and the AI SDK into the login page. The `boot` group pulls in neither.

## Rejected alternatives

- **A group over the whole of `react/src`**: One rule would cover every app module and give 10 chunks. It is rejected because the group takes `index.tsx` and `stylex-output.css`, so the entry sheet no longer matches `cssInjectionTarget` and `scripts/check-stylex-sheet.sh` fails.
- **Raising the chunk budget**: It would need no new group. It is rejected because the login page would send the extra requests, and the stylesheet order would stay wrong.
- **Reverting the file moves**: The configuration would stay as ADR 0048 set it. It is rejected because the file cycles would return, which ADR 0073 forbids.

## Consequences

- **Login page**: The login page loads 12 chunks.
- **Cache**: A change to any module in `boot` makes the browser download the whole chunk again.
- **Scope of the rule**: A boot module that no initial chunk group takes stays in an automatic chunk and adds to the chunk count.

## Sources

- #11969 — the work item.
- Decision date: 2026-12-29.
- Related: [ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.md), [ADR 0073](0073-folder-dependency-direction.md).

## Glossary

| Term                | Meaning                                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| boot module         | A module the entry `react/src/index.tsx` loads statically, so the login page downloads it before it paints.                                            |
| initial chunk group | A Rolldown `codeSplitting` group tagged `$initial`: one output chunk that holds the modules it matches, and their dependencies, that are boot modules. |
