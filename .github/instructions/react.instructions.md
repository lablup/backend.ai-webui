---
applyTo: "react/**/*.tsx,react/**/*.ts,packages/backend.ai-ui/src/**/*.tsx,packages/backend.ai-ui/src/**/*.ts"
---

# React Guidelines for Backend.AI WebUI

Project-specific deltas only. Generic React 19 / TypeScript practice is assumed and not
repeated here. For anything deeper, read the source: existing sibling components are the
canonical reference, and each BAI wrapper's file header documents its deliberate quirks.

## React Compiler — infer mode

- The React Compiler (Oxc, through `@vitejs/plugin-react`) runs with its default options,
  **infer mode** (ADR 0061): it compiles every top-level function named like a component
  (PascalCase) or a hook (`use…`) that renders JSX or calls a hook. No directive is needed.
- Do not add `'use memo'`. Write a new component or hook as a named top-level function, which
  the compiler picks up; an anonymous inline component or a hook defined inside a factory is
  not picked up, and does not get the directive either.
- Start a body with `'use no memo'` only when compiling it changes what it does: it reads
  form values or errors through a form instance (`getFieldValue`, `getFieldError`, …) or the
  current time during render, or it is a component defined inside another function (a test
  body) whose effect or callback touches a variable of that function. Put the one-line reason
  above the directive (comments are fine before it; it must be the first statement).
- No `useMemo` / `useCallback` in new code: `.claude/rules/react-compiler-memoization.md`.
- An effect callback that must read the latest props or state uses `useEffectEvent`, never
  an `exhaustive-deps` disable: `.claude/rules/use-effect-event.md`. `ahooks` is not a
  dependency.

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
- Draw icons with `lucide-react` (`size="1em"`) and keyboard keys with `Kbd` / `BAIText keyboard`, never a symbol character such as `⏎ ✓ ⚠ ⌘` the text fonts do not cover (`.claude/rules/icons-not-font-glyphs.md`).

### Shims — same call shape, different import

Two antd surfaces were replaced by drop-in compatible stand-ins: the `app-shim` and the
form engine (`@lablup/ui-common/Form` via the `form-engine` alias). Adjust
the `../` depth to the file; the same specifiers exist on both sides of the workspace
(`react/src/*` re-exports the implementation in `packages/backend.ai-ui/src/*`).

| Was                           | Now (host `react/src/**` and BUI `packages/backend.ai-ui/src/**`) |
| ----------------------------- | ----------------------------------------------------------------- |
| `import { App } from 'antd'`  | `import { App } from '../app-shim'`                               |
| `import { Form } from 'antd'` | `import { Form } from '../form-engine'`                           |

- `App.useApp()` gives `{ message, modal }` with antd's exact call shape — `modal.confirm()`
  for throwaway confirmations, `message.*` for toasts. There is **no `notification`** on the
  shim; long-running notifications are the Jotai store in
  `react/src/hooks/useBAINotification.tsx`. The root `<BAIApp>` is mounted in
  `DefaultProviders`; a nested `<BAIApp>` renders the `modal` dialogs opened inside it, so
  they keep that region's theme. `MainLayout` nests one inside the shell theme in every
  scope (so switching consoles does not remount the shell) and one inside the admin body
  theme.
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

`BAIAlert`, `BAICard`, `BAIModal`, `BAISelect`, `BAITable`, … keep an antd-**v6**-shaped prop
surface so inherited call sites needed no edit. Do not rename these props to Astryx
spellings or invent a third one (`BAIAlert` takes `title`, not `message`). Some props are
accepted and ignored; the wrapper's file header says which. The rule, and how a wrapper
extends the props of what it wraps: `.claude/rules/component-props-extension.md`. New
comments follow `.claude/rules/comment-density.md`; the file headers are not a template.

## Forms (ADR 0040)

- Reach a form through `<Form ref={formRef}>` by default; keep `Form.useForm()` only when the
  instance is read during render outside the `<Form>` or the input must survive a brief
  unmount. Full rule: `.claude/rules/form-store-ownership.md`.

## Relay

- **Architecture**: split the query orchestrator (`useLazyLoadQuery`, owns the fetch policy) from
  the fragment component (`useFragment`, owns presentation).
- **Suspense**: a component never wraps its own output in `<Suspense>`, nor through another
  component in its file; whoever renders it places the boundary (ADR 0051,
  `.claude/rules/suspense-boundary-at-caller.md`).
- **A modal opened by a button gets its query preloaded**
  ([ADR 0053](../../docs/adr/0053-preloaded-queries-for-click-opened-modals.md), which has
  the full contract and the cases out of scope). The modal takes a `queryRef`
  (`PreloadedQuery<…>`) and reads it with `usePreloadedQuery`, never `useLazyLoadQuery`. The
  opener owns `useQueryLoader`, and calls `loadQuery` and opens the modal in the button's
  action (`BAIButton` `action`, Astryx `clickAction`, a `BAINameActionCell` action's
  `action`), never `onClick`:

  ```tsx
  const [queryRef, loadQuery, disposeQuery] =
    useQueryLoader<FooModalQuery>(FooQuery);
  const [open, setOpen] = useState(false);

  return (
    <>
      <BAIButton
        action={async () => {
          loadQuery(variables, { fetchPolicy: "network-only" });
          setOpen(true);
        }}
      />
      {queryRef != null && (
        <FooModal
          open={open}
          queryRef={queryRef}
          onReload={loadQuery}
          onCancel={() => {
            setOpen(false);
            disposeQuery();
          }}
        />
      )}
    </>
  );
  ```

  - Await nothing before the two calls; no `fetchQuery`, no standalone `startTransition`.
    Open with `network-only`, and set the open state, never toggle it.
  - No `<Suspense>` inside the `queryRef != null &&` condition. One that stays mounted
    around the condition is allowed, and needed when a child of the modal can suspend after
    the modal is open. #11905 adds a lint selector
    (`suspenseWithPreloadedModalRestriction`) that reports a `<Suspense>` directly under a
    `queryRef` / `…QueryRef` condition.
  - Do not catch a failed request, and put no `null`-fallback error boundary in the modal
    (ADR 0049). A modal that edits one record never renders a `null` record as "create".
  - A modal that reloads takes `onReload` (the opener's `loadQuery`), calls it from an event
    handler with `{ ...queryRef.variables, …changes }` and a fetch policy, and reads
    `usePreloadedQuery(Query, useDeferredValue(queryRef))`.
  - The close handler calls `disposeQuery()`, which unmounts the modal and resets its state.
    Do not wrap it in `BAIUnmountAfterClose`; `afterClose` does not fire for it.
  - `RouteSchedulingHistoryModal.tsx` shows the `queryRef` and `onReload` contract.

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

| Kind                                             | Convention                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shared component under `packages/backend.ai-ui/` | `BAI*` (`BAIButton`, `BAIFlex`, `BAIUserNodes`)                                                                                                                                                                                                                                                                              |
| Relay-backed table bound to a GraphQL type       | `*Nodes` (`SessionNodes`, `VFolderNodes`) — colocates a `@relay(plural: true)` fragment                                                                                                                                                                                                                                      |
| Top-level route component                        | `react/src/pages/<Name>Page/<Name>Page.tsx` (tests in `<Name>Page.test.tsx`, no `index.tsx` barrel; importers name the file); the folder carries the route component's name (`SchedulerPage/`), its page-only code sits in `components/` / `hooks/` / `helper/` beside it, and its `CLAUDE.md` describes the page (ADR 0024) |
| Modal / drawer shell                             | `*Modal` / `*Drawer`                                                                                                                                                                                                                                                                                                         |
| Reusable group of `Form.Item`s                   | `*FormItems` (`ResourceAllocationFormItems`)                                                                                                                                                                                                                                                                                 |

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
- Before moving code out of a component into a function, an inner component or a hook,
  read `.claude/rules/extracting-functions-and-hooks.md`: repetition is not a reason.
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
  A modal's `onOk` returns its promise instead of setting `confirmLoading` from a local state.
  Lint reports both (`bai/no-manual-button-loading`, ADR 0068).
  Keep the state when it does more than track that one handler: it locks the buttons of
  other rows, or a timer or listener clears it.
- `useFetchKey` drives manual refetch / cache invalidation; wire it into the query that must
  re-run after a mutation.
- `BAIUnmountAfterClose` must wrap modal/drawer content that holds a form — otherwise form
  state goes stale across open/close. A preloaded modal (ADR 0053) resets by disposing its
  query on close instead.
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
- No error boundary renders `null` (ESLint error, ADR 0049): a card or tab panel gets
  `BAIErrorBoundary`, everything else lets the error propagate, and an expected error is
  handled in the component. Detail: `.claude/rules/error-boundary-fallback.md`.

## File conventions

- Import order is enforced by `@trivago/prettier-plugin-sort-imports` with **no groups
  configured** — one block sorted by module specifier (ASCII). Do not insert blank lines or
  group comments between imports; `pnpm format-fix` strips them.
- Use `lodash-es` as `import * as _ from 'lodash-es'` (`_.sumBy`), never `lodash` (ADR 0059).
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

- [ ] No `'use memo'` directive; `'use no memo'` only with its reason; no speculative
      `useMemo` / `useCallback`; no `exhaustive-deps` disables.
- [ ] Forms (ADR 0040): `<Form ref={formRef}>` by default. Every new `Form.useForm()` is one
      of the rule 2 cases in `.claude/rules/form-store-ownership.md` (render-time read outside the `<Form>`, or input that
      must survive a brief unmount).
