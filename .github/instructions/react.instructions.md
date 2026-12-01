---
applyTo: "react/**/*.tsx,react/**/*.ts,packages/backend.ai-ui/src/**/*.tsx,packages/backend.ai-ui/src/**/*.ts"
---

# React Guidelines for Backend.AI WebUI

Project-specific deltas only. Generic React 19 / TypeScript practice is assumed and not
repeated here. For anything deeper, read the source: existing sibling components are the
canonical reference, and each BAI wrapper's file header documents its deliberate quirks.

## React Compiler — `'use memo'`

- The React Compiler (Oxc, through `@vitejs/plugin-react`) runs in **annotation mode**: memoization happens only in
  function bodies that start with `'use memo'`.
- Add `'use memo'` as the **first statement of every component body and every custom hook
  body** (function bodies, not files). Never remove, rename, or backtick an existing one.
- Placement is strict: before any other code (comments are fine), quoted (`'use memo'` /
  `"use memo"`), never conditional. Only the first directive is processed.
- TypeScript/ESLint may report `Unknown directive: 'use memo'`. That is expected — do not
  "fix" it, and do not comment that it is invalid or deprecated.
- **Do not add `useMemo` / `useCallback` in new code.** Plain values, plain inline handlers.
  Manual memoization is only for a profiled bottleneck, and reviewers will push back.
  Full rule: `.claude/rules/react-compiler-memoization.md`.
- For effect callbacks that must read latest props/state without re-triggering, use
  `useEffectEvent` — never `// eslint-disable-next-line react-hooks/exhaustive-deps`.
  See `.claude/rules/use-effect-event.md`. (The old ahooks `useMemoizedFn` pattern is gone;
  `ahooks` is not a dependency.)

## Component system: BAI first, Astryx second, antd never

- **Reach for a `backend.ai-ui` component first** — `BAIFlex`, `BAIButton`, `BAIModal`,
  `BAICard`, `BAIText`, `BAITable`, … They own this project's defaults and wrap the
  Astryx internals.
- When no BAI equivalent exists, use **Astryx** directly, imported through its
  `@lablup/ui-common` mirror: `@lablup/ui-common/<Name>`, never `@astryxdesign/*`
  (ESLint rejects it; ADR 0009). Discover
  before writing: `ui-common search "<thing>"`, `ui-common component <Name>`. The CLI comes
  from `@lablup/ui-common-cli`, a devDependency of `react/` only, so run it as
  `pnpm exec ui-common …` from `react/`, `pnpm run ui-common …` from the repository root,
  and `pnpm -w run ui-common …` from anywhere else (BUI included) — `pnpm exec` finds no
  binary outside `react/`.
  See the `UI-COMMON` block in `AGENTS.md` / `react/AGENTS.md`.
- **antd is not a dependency.** `import … from 'antd'` does not resolve and fails `tsc`;
  the workspace is exact-pinned so it cannot re-enter transitively. Never add one.
- `antd-style` (`createStyles` / `createGlobalStyle`) is also gone. Styling that props and
  tokens cannot express goes in a **co-located `.css` file** the component imports, written
  with `var(--…)` Astryx custom properties. No raw hex / px.
- Use `BAIFlex` for layout (`direction="row" | "column"`, `gap`), not a hand-rolled flex div.

### Shims — same call shape, different import

Two antd surfaces were replaced by drop-in compatible stand-ins: the `app-shim` and the
form engine (`@lablup/ui-common/Form` via the `form-engine` alias). Adjust
the `../` depth to the file; the same specifiers exist on both sides of the workspace
(`react/src/*` re-exports the implementation in `packages/backend.ai-ui/src/*`).

| Was | Now (host `react/src/**` and BUI `packages/backend.ai-ui/src/**`) |
|---|---|
| `import { App } from 'antd'` | `import { App } from '../app-shim'` |
| `import { Form } from 'antd'` | `import { Form } from '../form-engine'` |

- `App.useApp()` gives `{ message, modal }` with antd's exact call shape — `modal.confirm()`
  for throwaway confirmations, `message.*` for toasts. There is **no `notification`** on the
  shim; long-running notifications are the Jotai store in
  `react/src/hooks/useBAINotification.tsx`. `<BAIAppProvider>` is mounted once in
  `DefaultProviders`.
- The antd `theme.useToken()` has no shim any more (FR-3605): read a token with
  `useTheme().token('--color-text-secondary')` from `@lablup/ui-common/theme`, or better,
  write `'var(--color-text-secondary)'` straight into the style. Use tokens, never
  hard-coded colours — every component must work in light and dark. Responsive
  breakpoints are `useBAIBreakpoint()` from `backend.ai-ui`.
- `Form` / `Form.Item` / `Form.List` / `Form.useForm` / `Form.useWatch` resolve to
  `@lablup/ui-common/Form` via the `form-engine` alias; `Form.Item` **is** `BAIFormItem`.
- Everything else that used to come from antd is a `BAI*` wrapper from `backend.ai-ui` or an
  Astryx primitive from `@lablup/ui-common/<Name>`.

### The antd-v6-shaped prop vocabulary is frozen deliberately

antd is gone but its prop **names** survived on purpose: `BAIAlert`, `BAICard`, `BAIModal`,
`BAISelect`, `BAITable`, … were given an antd-**v6**-shaped surface so the hundreds of
inherited call sites needed no edit when their internals were rebuilt on Astryx.

- Do **not** rename these props to Astryx spellings or invent a third one. `BAIAlert` takes
  `title` (not `message`); steps take `orientation` (not `direction`).
- When a wrapper's props `Omit<>` a name, that Omit targets the **v6** name.
- Some props describe a mechanism Astryx does not have and are accepted-and-ignored; each
  such case is recorded in the wrapper's own file header — check there before assuming a prop
  does something.
- Conventions for extending a wrapped component's props (`Omit<>` + `...rest`):
  `.claude/rules/component-props-extension.md`.
- Those file-header notes are for **reading**, not a template to match when you write. New
  comments follow `.claude/rules/comment-density.md`: only what the code cannot say, ≤2
  lines by default, with the reasoning in the commit body and the PR instead.

## Forms (ADR 0040)

- Reach a form through `<Form ref={formRef}>` by default; keep `Form.useForm()` only when the
  instance is read during render outside the `<Form>` or the input must survive a brief
  unmount. Full rule: `.claude/rules/form-store-ownership.md`.

## Relay

- **Architecture**: split the query orchestrator (`useLazyLoadQuery`, owns fetch policy and
  Suspense boundary) from the fragment component (`useFragment`, owns presentation).
- **Prop naming**: `queryRef` for a `Query` type ref; `{typeName}Frgmt` for everything else
  (`userFrgmt`, `vfolderNodeFrgmt`, plural `usersFrgmt`).
- Colocate fragments with the component that reads them; request only the fields you need;
  paginate lists. Type refs with the generated `$key` types.
- Name the fragment result after the GraphQL type (`const users = useFragment(...)`), not
  `data` / `result`.
- Export the "one row" type so consumers don't re-derive it:
  `export type UserNodeInList = NonNullable<BAIUserNodesFragment$data[number]>;`
- Pagination argument modes are mutually exclusive — see `.claude/rules/graphql-pagination.md`.
- **Local ids**: when a type exposes `entityId` (or `fieldId` when it has no `entityId`),
  select it and use it for values, filters, mutation inputs and React keys. Do not add new
  `toLocalId(node.id)`, `row_id` or nested `{ id }` decoding for such a type (#10494).
  A type with neither field keeps the existing approach.
- **Bulk mutations**: a `partialBulk*` mutation reports each item. Select the success
  list's ids and the failure list with its id and `message` (the field names differ per
  payload: read the schema, do not assume `successes`/`failed { id }`). All succeeded →
  `message.success`. Some failed → `message.error` with the count, keep the failed items
  selected for a retry, and list them in `BAIBulkErrorModal`. The request itself rejected →
  list every requested item as failed in the same modal. An `atomicBulk*` mutation succeeds
  or fails as a whole: one success path, one error path (`onCompleted` errors and a null
  payload, `onError`), no per-item UI. After any success, refetch when list membership
  changed (see the `relay-mutation-store-updates` skill). References:
  `RoleAssignmentTab.tsx` (partial), `FairShareWeightSettingModal.tsx` (atomic).
- `@since` / `@sinceMultiple` / `@deprecatedSince` / `@deprecatedSinceMultiple` /
  `@skipOnClient` in `graphql` tags are
  **client-side** directives defined in `data/client-directives.graphql` and stripped at
  runtime by `react/src/helper/graphql-transformer.ts` — they never reach the server. Do not
  remove them as "unknown directives".
- Auto-refresh must not flash Suspense fallbacks: pass query variables **and** `fetchKey`
  through `useDeferredValue` so a background refetch re-renders with stale data instead of
  unmounting to the fallback (FR-941).

## Naming

| Kind | Convention |
|---|---|
| Shared component under `packages/backend.ai-ui/` | `BAI*` (`BAIButton`, `BAIFlex`, `BAIUserNodes`) |
| Relay-backed table bound to a GraphQL type | `*Nodes` (`SessionNodes`, `VFolderNodes`) — colocates a `@relay(plural: true)` fragment |
| Top-level route component | `react/src/pages/<Name>Page/<Name>Page.tsx` (tests in `<Name>Page.test.tsx`, no `index.tsx` barrel; importers name the file); the folder carries the route component's name (`SchedulerPage/`), its page-only code sits in `components/` / `hooks/` / `helper/` beside it, and its `CLAUDE.md` describes the page (ADR 0024) |
| Modal / drawer shell | `*Modal` / `*Drawer` |
| Reusable group of `Form.Item`s | `*FormItems` (`ResourceAllocationFormItems`) |

Callback props: `onChange` (never `setValue` — migrated away in FR-1720), `onChangeOrder`,
`onRequestClose`, `customizeColumns`. Boolean props are descriptive, not `isXxx`
(`disableSorter`, `showResetButton`).

Variables and props start lowercase (camelCase). Exceptions: component names, types /
interfaces, enum members.

## Composition

- Prefer function-based extension over array-based: `customizeColumns?: (base: BAIColumnType[]) => BAIColumnType[]`
  lets consumers insert, filter, reorder or replace — `extraColumns` can only append.
- Use discriminated unions for component variants, with `neverProps?: never` on the other
  arm, and narrow the `*Props` bag to the fields call sites actually pass rather than
  re-exporting a whole upstream props type.
- Jotai for global state, Relay for GraphQL-backed state, React Context only for simple
  non-persisted UI state. Compose instead of drilling props 3+ levels.
- When a change fits an existing component, change that component: swap only what changed
  and keep its structure, instead of adding a wrapper or splitting out a sibling that does
  the same job (#10050, #10051, #11268). A new component is right when it has a job no
  existing one has: a different user task, a different data source, or a piece several
  places will share. A `BAI*` adapter over a ui-common or Astryx component is such a case
  (`.claude/rules/bui-component-home.md`), and a ui-common defect is fixed upstream. The
  props a new component adds are the ones call sites need (`columns`, `addButton`); it does
  not re-expose what it renders inside, such as the `Form.List` and `formItemProps` that
  #10444 was asked to drop. Base props and `...rest` follow `component-props-extension.md`.
- Reuse what exists before writing it: the current-domain hooks (`useCurrentDomain().id`
  for the domain id scoped V2 queries take, `useCurrentDomainValue` for its name),
  Relay-generated types and existing option types (`SelectorOptionData['disabled']`), and
  globals such as `globalThis.isElectron` (#10050, #10309, #10496, #9752). The current
  project is not one of them: leaf components take it as a `project` prop (ADR 0001).
- A data hook returns the response as it came and takes explicit options (`skip`, a boolean
  flag). Callers do the formatting (lower-casing, mapping), and a caller's reason to skip
  comes in as an option instead of being inferred inside the hook (#10278, #10279,
  #10496). A manager version check stays in the hook that uses the field (ADR 0010).
- Remove a path for a value no manager in the supported range sends any more, or a query
  the code no longer needs (#10046, #10051); the range runs from the floor to the branch's
  own line (ADR 0011). Whether a version gate is added, kept or removed follows ADR 0010
  and ADR 0011 (`pnpm run dev-env compat` lists the removable ones); a review bot asking
  for a gate or a legacy fallback is checked against them, not followed as is.

## Async actions and refetching

- Async work on a button goes through `BAIButton`'s **`action`** prop (React Transition +
  automatic loading state + double-click guard). Do not hand-roll `useState(isLoading)`, and
  do not pair `action` with `onClick` on the same button. `onClick` is for simple sync state.
- `useFetchKey` drives manual refetch / cache invalidation; wire it into the query that must
  re-run after a mutation.
- `BAIUnmountAfterClose` must wrap modal/drawer content that holds a form — otherwise form
  state goes stale across open/close.
- Irreversible destructive actions require typed confirmation, not a popconfirm — see
  `.claude/rules/destructive-confirmation.md`.

## i18n — two separate i18next instances (FR-2986)

- **Host** (`react/src/**`): `useTranslation()` / `<Trans>` from `react-i18next`.
- **BUI** (`packages/backend.ai-ui/src/**`): `useBAIi18n()` / `<BAITrans>`, imported by
  relative path from the package's own hook. These bind explicitly to BUI's i18next instance
  and bypass React Context; direct `react-i18next` imports inside BUI are blocked by ESLint.
- Never hard-code user-facing text; new strings need all supported locales.
  Depth: `fw:i18n-patterns` skill and `.github/instructions/i18n.instructions.md`.

## Logging and error handling

- **No `console.*`** (ESLint `no-console`). Use `const { logger } = useBAILogger();` —
  imported from `backend.ai-ui` — with the right level (`debug` / `info` / `warn` / `error`).
  The logger is disabled in production automatically and supports `withContext`.
- **No empty `catch {}`** — it trips the security scanner. Either log via `logger.error`, or
  make the ignore explicit: `catch { return undefined; }`.
- Use the pre-defined boundaries: `BAIErrorBoundary` (page), `BAIBoardItemErrorBoundary`
  (board item), or `react-error-boundary`'s `ErrorBoundary` with a visible section fallback.
  Do not write new error boundary components.

### Error boundaries: no null fallback (ADR 0044)

An error boundary never renders nothing for an error it caught. The user cannot tell "this
value does not exist" from "this value failed to load", and nothing is logged.

1. **No null fallback for content.** No `ErrorBoundaryWithNullFallback`,
   `<ErrorBoundary fallback={null}>`, `fallbackRender={() => null}` or empty fragment around
   anything the user sees (a value, a button, a banner, an alert, a form field, a panel). A
   placeholder that looks like "no data" (`-`, statistics without values) hides it the same way.
2. **Foreseeable errors are handled by the component.** Validation failures, a 4xx it can
   explain, a manager version without the feature (gate before the query, ADR 0010), absent or
   empty data, a permission denial it is built to report: check the condition or catch the
   error in the handler / query result, and render a message, a disabled control with its
   reason, or an explicit "not available" value.
3. **Permissions propagate.** A failed permission query is not a "no permission" answer: do not
   render the value as absent. Which actions to block while permissions are unknown is decided
   per action.
4. **Everything else propagates** to `BAIErrorBoundary` or a section boundary whose fallback
   says the section failed and offers a recovery (`resetKeys` tied to the fetch key, a retry
   calling `resetErrorBoundary`, or a reload). A boundary other than `BAIErrorBoundary` logs
   with `useBAILogger` in `onError`.
5. **Place a boundary where a fallback means something**: the page (routes already render under
   `BAIErrorBoundary`), or an independent section that can fail on its own — a card (inside
   `BAICard`, so the title stays), a drawer, a modal body, a tab panel, a board item, a table
   cell. A component does not get a boundary only because it fetches data.
6. **A filtering boundary** renders a fallback for one error class and re-throws the rest
   (`StorageHostFetchErrorBoundary`, `PanelPermissionBoundary`).
7. **A `null` fallback is allowed in two cases only**, written as
   `<ErrorBoundary fallbackRender={() => null} onError={…}>` (never
   `ErrorBoundaryWithNullFallback`): `onError` shows the error elsewhere (a toast and a closed
   modal in `FolderExplorerOpener.tsx`, the error step in `EduAppLauncher.tsx`), or the wrapped
   component renders no content of its own (an effect-only or opener component in the app shell,
   such as `RouteDocumentTitle`) and `onError` logs with `useBAILogger`.
8. No sweep: apply this to code you are writing or already changing. ADR 0044 lists the
   existing call sites.

```tsx
// ❌ The permission looks missing when the query fails
<ErrorBoundaryWithNullFallback>
  <MyMountPermission vfolderNodeFrgmt={vfolderNode} />
</ErrorBoundaryWithNullFallback>

// ✅ No local boundary: the error reaches the drawer's or the page's fallback
<MyMountPermission vfolderNodeFrgmt={vfolderNode} />

// ✅ An independent card fails on its own, visibly, and recovers on refetch
<BAICard title={t('section.Title')}>
  <ErrorBoundary
    resetKeys={[fetchKey]}
    onError={(error) => logger.error(error)}
    fallbackRender={({ resetErrorBoundary }) => (
      <SectionErrorState onRetry={resetErrorBoundary} />
    )}
  >
    <Suspense fallback={<BAISkeleton />}>
      <SectionContent fetchKey={fetchKey} />
    </Suspense>
  </ErrorBoundary>
</BAICard>
```

`SectionErrorState` stands for the section's own fallback content (a message and a retry
button).

## File conventions

- Import order is enforced by `@trivago/prettier-plugin-sort-imports` with **no groups
  configured** — one block sorted by module specifier (ASCII). Do not insert blank lines or
  group comments between imports; `pnpm format-fix` strips them.
- Use `lodash-es`, never `lodash`.
- Hook call order inside a body: i18n / theme / app → context hooks → router & URL state →
  Relay → `useState` → derived values → effects → handlers. Every hook above any early return.
- Derive, don't mirror: no `useState` + `useEffect` for a value computable from props/state.

## Verification

`bash scripts/verify.sh` (Relay compile, ESLint, Prettier, TypeScript) must pass. Unit tests
are Vitest — `VERIFY_TESTS=1 bash scripts/verify.sh` runs the suites CI runs; E2E is
Playwright under `e2e/` (see the `playwright-test-*` agents in `.claude/agents/`).

`verify.sh` prints the Astryx token gate **report-only** (it never fails the run). After
touching CSS, theme tokens, or any `var(--…)`, make sure its findings list gained nothing
and run `node scripts/migration-gates/astryx-token-gate.mjs --strict` yourself for the fix
hints. AGENTS.md § Verification Harness explains what it catches and why nothing else
reports it.

## On-demand skills

`fw:i18n-patterns` · `fw:storybook-patterns`. For component-authoring patterns, follow existing code:
sibling `*Nodes` tables, `*Select` selects, and `*Modal` components are the
templates — copy the nearest one and adapt.

## Review checklist (project-specific)

- [ ] `'use memo'` first line of every new component / hook body; no speculative
      `useMemo` / `useCallback`; no `exhaustive-deps` disables.
- [ ] No `antd` import, no `antd-style`; BAI component used where one exists, Astryx
      otherwise; `App` / `Form` imported from `../app-shim` / `../form-engine`.
- [ ] BAI wrapper props keep their antd-v6-shaped names; props interface extends the wrapped
      component's props via `Omit<>` with `...rest` forwarded.
- [ ] Relay: orchestrator/fragment split, `queryRef` / `{typeName}Frgmt` naming, `$key`
      types, colocated fragments, single pagination mode.
- [ ] A change that fits an existing component, hook or type extends it rather than
      duplicating it; a new one, a `BAI*` adapter over ui-common included, has a job of
      its own (see Composition).
- [ ] Data hooks return raw data and take explicit options; version gates follow
      ADR 0010 / ADR 0011.
- [ ] `BAIButton action` for async work; `useFetchKey` where refetch is needed;
      `BAIUnmountAfterClose` around form-bearing modals/drawers.
- [ ] Forms (ADR 0040): `<Form ref={formRef}>` by default. Every new `Form.useForm()` is one
      of the rule 2 cases in `.claude/rules/form-store-ownership.md` (render-time read outside the `<Form>`, or input that
      must survive a brief unmount).
- [ ] i18n: correct hook for the package (`useTranslation` vs `useBAIi18n`), no hard-coded
      user-facing strings.
- [ ] `useBAILogger` instead of `console.*`; no empty catch; pre-defined error boundaries.
- [ ] Error boundaries (ADR 0044): no new null fallback around content; foreseeable errors
      handled in the component; a new boundary sits on an independent section with a visible
      fallback and a recovery.
- [ ] Tokens/`var(--…)` instead of hard-coded colours or px; works in light and dark;
      `node scripts/migration-gates/astryx-token-gate.mjs --strict` reports no new findings.
- [ ] `bash scripts/verify.sh` passes.
