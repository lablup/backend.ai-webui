# lodash-es Namespace Import and BUI Wrapper Imports

**Import lodash as `import * as _ from 'lodash-es'`, and import a ui-common
component through its BUI wrapper when one exists.** Both are lint errors in
`react/` and `packages/backend.ai-ui/`: `bai/lodash-namespace-import` and
`no-restricted-imports`. The decision is ADR 0059
(`docs/adr/0059-lint-enforced-lodash-es-and-bui-wrapper-imports.md`).

## Why

The CommonJS `lodash` package cannot be tree-shaken, so it put all of lodash in
the bundle next to `lodash-es`. A static `_.sumBy` on the `lodash-es` namespace
keeps only what it reaches, the same bytes as a named import, and one import
line serves the whole file. A wrapper carries the project defaults (`BAICard`'s status border and
header layout, `BAITabList`'s divider), so a direct ui-common import draws a
component that looks different from its neighbours.

## Rules

1. **lodash comes from `lodash-es`, as `_`**: `import * as _ from 'lodash-es'`, then
   `_.sumBy(...)`. `lodash`, `lodash/*`, `import _ from 'lodash-es'`,
   `import { sumBy } from 'lodash-es'` and a namespace under another name are errors.
   A type import (`import type { DebouncedFunc } from 'lodash-es'`) is fine.
2. **Reach members statically.** `_[name]`, or passing `_` itself as a value, pulls in
   all of lodash-es. A local `_` (an unused `(_, record) =>` parameter) hides the
   namespace in its scope: rename it before calling lodash there.
3. **Use the BUI wrapper** for the components in the table below. Types on the same
   subpath (`CardProps`, `Tab`) stay importable from ui-common.

   | ui-common                                                           | BUI wrapper                              |
   | ------------------------------------------------------------------- | ---------------------------------------- |
   | `@lablup/ui-common/Card` `Card`                                     | `BAICard`                                |
   | `@lablup/ui-common/MetadataList` `MetadataList`, `MetadataListItem` | `BAIMetadataList`, `BAIMetadataListItem` |
   | `@lablup/ui-common/TabList` `TabList`                               | `BAITabList`                             |

   The table is `buiWrappers` in `packages/eslint-config-bai/imports.js`. Switching keeps
   what the call site had: a `Card` without `padding` gets `padding={3}` (`BAICard`
   defaults to 6), a `TabList` without `hasDivider` gets `hasDivider={false}`.

4. **A new wrapper that takes its ui-common component's props joins the table** in the PR
   that converts its call sites. `BAIAlert`, `BAIModal` and `BAIDrawer` have a different
   prop shape and are not in it yet, so `Banner`, `Modal` and `Drawer` stay importable
   until their call sites are converted.
5. **A component ui-common lacks goes into ui-common first** (`bui-component-home.md`
   rule 1, the `ui-common-change` skill), not into BUI as a direct Astryx import.
6. **A direct `@astryxdesign/*` import in BUI is a named exemption**, used only when
   ui-common cannot support the component (it needs Astryx internals ui-common does not
   export). List the file by path in its own block of
   `packages/backend.ai-ui/eslint.config.js`, after the blocks it relaxes, repeating that
   file's normal `no-restricted-imports` options without `astryxImportBan`. The block's
   comment names the file, what ui-common lacks, and the ui-common issue that would remove
   the need. When ui-common ships it, the file moves to the ui-common import and leaves the
   block. Never an `eslint-disable` comment.
7. **Add a ban entry to every block.** A flat-config block that declares
   `no-restricted-imports` replaces earlier options for its files: add react entries to
   `baseRestrictedImportPatterns`, and BUI entries to each of its blocks. BUI tests and stories
   skip only the wrapper ban; they keep the Astryx and lodash bans (ADR 0059, section 2,
   Scope).

## Pattern

```tsx
// ❌ Wrong
import { sumBy } from "lodash-es";
import { Card } from "@lablup/ui-common/Card";

<Card padding={4}>{sumBy(rows, "size")}</Card>;

// ✅ Correct
import * as _ from "lodash-es";
import { BAICard } from "backend.ai-ui";

<BAICard padding={4}>{_.sumBy(rows, "size")}</BAICard>;
```

## Verification

- No `lodash` / `lodash/*` import; `lodash-es` only as `import * as _` (plus type imports).
- No `Card`, `MetadataList`, `MetadataListItem` or `TabList` import from ui-common outside
  the wrapper's own file and BUI's tests and stories (rule 7).
- No new `eslint-disable` for `no-restricted-imports`. The one recorded exception is
  `AstryxStylexProbePage.tsx`, which probes the ui-common `Card`'s `xstyle` prop that
  `BAICard` does not take (ADR 0059, Consequences).
- `bash scripts/verify.sh` passes.

## Related

- ADR 0059, ADR 0009 (ui-common as the only path to Astryx), ADR 0014 (form controls).
- `bui-component-home.md`, `use-bai-card.md`, `component-props-extension.md`.
