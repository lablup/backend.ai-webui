# 0053 — Lint-enforced lodash-es and BUI wrapper imports

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- Source in `react/` and `packages/backend.ai-ui/` imports lodash only from `lodash-es`, and only by name (`import { sumBy } from 'lodash-es'`). `lodash`, `lodash/*` and the `lodash-es` default or namespace import are lint errors.
- When BUI has a [wrapper](#glossary) for a ui-common component, code imports the wrapper. The ui-common component names in the wrapper table of section 2 are lint errors outside the wrapper's own source file.
- Both bans live in `packages/eslint-config-bai/imports.js` as `no-restricted-imports` pattern entries, so every block of `react/eslint.config.js` and `packages/backend.ai-ui/eslint.config.js` that declares the rule spreads the same entries.
- A BUI file may import `@astryxdesign/*` directly only when ui-common cannot provide what it needs, and only through a named exemption block in `packages/backend.ai-ui/eslint.config.js` (section 3).

## Context

- **Two lodash packages**: Before this decision, nine files imported `lodash` (CommonJS) and 459 files imported the `lodash-es` default export. The bundler cannot drop unused functions from either form, so the build carried all of lodash, in part twice. The project documents said to use `lodash-es`, and nothing checked it.
- **Wrappers next to their components**: [ADR 0009](0009-ui-common-as-the-single-entry-point-to-astryx.md) says new webui code uses a BUI `BAI*` adapter when one exists. `.claude/rules/use-bai-card.md` says the same for `BAICard`. Fourteen files still rendered `@lablup/ui-common/Card`, 38 rendered `MetadataListItem`, and seven rendered `TabList`. Only form controls had a lint rule (ADR 0014).
- **Replaced, not merged**: In ESLint flat config, a block that declares `no-restricted-imports` replaces the options of earlier blocks for its files. `react/eslint.config.js` declares the rule in four blocks and BUI in three, so an entry added to one block is missing in the others.

## Diagram

```mermaid
flowchart LR
  subgraph shared["packages/eslint-config-bai/imports.js"]
    lodash["lodashImportBans"]
    wrap["buiWrapperImportBans"]
    files["buiWrapperFiles"]
  end
  subgraph reactcfg["react/eslint.config.js"]
    base["baseRestrictedImportPatterns"]
    blocks["every no-restricted-imports block"]
  end
  subgraph buicfg["packages/backend.ai-ui/eslint.config.js"]
    src["src block"]
    i18n["i18n source block"]
    exempt["Astryx-exempt files block"]
    tests["tests and stories block"]
    wrapper["wrapper files block"]
  end
  lodash -- "spread" --> base
  wrap -- "spread" --> base
  base -- "spread into patterns" --> blocks
  lodash -- "spread" --> src
  wrap -- "spread" --> src
  lodash -- "spread" --> i18n
  wrap -- "spread" --> i18n
  lodash -- "spread" --> exempt
  wrap -- "spread" --> exempt
  lodash -- "spread" --> tests
  lodash -- "spread" --> wrapper
  files -- "files glob" --> wrapper
```

## Decision

### 1. lodash comes from `lodash-es`, by name

- **Rule**: `lodashImportBans` bans the `lodash` and `lodash/*` paths, and the `default` import name of `lodash-es`. ESLint reports a namespace import (`import * as _`) under the same entry.
- **Name collisions**: When a lodash function name is already a binding in the file (a local `filter`, `keys`, `max`), the import takes a `lodash` prefix: `import { filter as lodashFilter } from 'lodash-es'`.
- **Dependencies**: The root `package.json` has no `lodash` dependency, and `react/vite.config.ts` does not pre-bundle it. The `lodash` entry in the `overrides` of `pnpm-workspace.yaml` stays: it pins the lodash that third-party packages bring in, for a security fix.

### 2. A BUI wrapper replaces its ui-common component

| ui-common subpath                | Banned component names             | Use instead                              |
| -------------------------------- | ---------------------------------- | ---------------------------------------- |
| `@lablup/ui-common/Card`         | `Card`                             | `BAICard`                                |
| `@lablup/ui-common/MetadataList` | `MetadataList`, `MetadataListItem` | `BAIMetadataList`, `BAIMetadataListItem` |
| `@lablup/ui-common/TabList`      | `TabList`                          | `BAITabList`                             |

- **Table**: `buiWrappers` in `packages/eslint-config-bai/imports.js` holds this table. Each row becomes one pattern entry whose `regex` matches the subpath and the ui-common root, and whose `importNames` lists only the component names. Types and other names of the same subpath (`CardProps`, `Tab`) stay importable.
- **Which wrappers belong**: A row is added when the wrapper takes the ui-common component's props, or a superset of them, so a call site switches by changing the import and the element name. A wrapper with a different prop shape (`BAIAlert` over `Banner`, `BAIModal` over `Modal`, `BAIDrawer` over `Drawer`) is added only after its call sites are converted.
- **Wrapper source**: `buiWrapperFiles` lists each wrapper's own source file (`src/components/BAICard.tsx`, …). The BUI wrapper files block applies every ban except the wrapper table to them.
- **Scope**: The ban applies to all of `react/` source, tests included, and to BUI source outside tests and stories. Form controls keep their own ban (ADR 0014).

### 3. A direct Astryx import in BUI is a named exemption

- **Order**: A component that BUI needs and ui-common lacks is added to ui-common first ([`bui-component-home.md`](../../.claude/rules/bui-component-home.md) rule 1). BUI imports `@astryxdesign/*` directly only when ui-common cannot support the component, for example when it needs Astryx internals that ui-common does not export.
- **Exemption**: Such a file is listed by path in its own block of `packages/backend.ai-ui/eslint.config.js`, placed after the blocks it relaxes. The block repeats the `no-restricted-imports` options of the file's normal block without `astryxImportBan`, and its comment names the file, what ui-common lacks, and the ui-common issue that would remove the need. An `eslint-disable` comment is not used for this.
- **Replaced item of ADR 0009**: This section replaces the **Exempt files** item of ADR 0009 Decision section 2 for this case only. The files the Astryx CLI generates or reads stay exempt as that item says.
- **Removal**: When ui-common ships the missing piece, the file moves to the ui-common import and leaves the block.

## Rejected alternatives

- **Ban lodash in one block**: Add the lodash entries only to the main block of each config. The advantage is a smaller diff. It is rejected because the later blocks replace the rule's options, so the files under those blocks (the project-agnostic pages, `ProductAnalytics.tsx`, BUI's i18n-exempt files) would not be checked.
- **Keep the `lodash-es` default import**: Ban only `lodash`. The advantage is that 459 files do not change. It is rejected because the default export is the whole library, so the bundle keeps all of lodash and the documented rule stays unchecked.
- **Ban every ui-common subpath that has a `BAI*` file**: The advantage is one rule for all wrappers. It is rejected because many `BAI*` files have a different prop shape, and banning their ui-common component before the call sites are converted would fail lint on code that follows the current rules.
- **Allow `@astryxdesign/*` with `eslint-disable` comments**: The advantage is no config edit. It is rejected because a disable comment is invisible from the config and does not record why ui-common could not help.

## Consequences

- **One lodash in the bundle**: The bundle carries only the lodash-es functions the code uses.
- **New wrapper**: A new `BAI*` wrapper that takes its ui-common component's props adds a row to `buiWrappers` and converts the call sites in the same PR.
- **Lint scope**: `no-restricted-imports` sees static imports and re-exports only. A dynamic import of `lodash` is caught by review.
- **Remaining direct uses**: `Banner`, `Modal` and `Drawer` from ui-common stay allowed until their call sites move to `BAIAlert`, `BAIModal` and `BAIDrawer`. `AstryxStylexProbePage.tsx` keeps the ui-common `Card` behind a disable comment, because it tests the `xstyle` prop that `BAICard` does not take.

## Sources

- GitHub: #11940, part of #11852.
- Decided 2026-12-16.
- Related: [ADR 0009](0009-ui-common-as-the-single-entry-point-to-astryx.md) (ui-common as the only path to Astryx, BUI adapters), [ADR 0014](0014-bai-names-for-ui-common-form-controls.md) (the form-control ban).
- Rule: [`lodash-and-bui-wrapper-imports.md`](../../.claude/rules/lodash-and-bui-wrapper-imports.md), the working rules for this decision.

## Glossary

| Term    | Meaning                                                                                                                                                                      |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| wrapper | A wrapper is a `BAI*` component in `packages/backend.ai-ui/src/components/` that renders one ui-common component with the project's defaults, such as `BAICard` over `Card`. |
