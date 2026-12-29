# 0073 — Folder dependency direction

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The folders of `react/src` and `packages/backend.ai-ui/src` have an order of [layers](#glossary). A file imports only from its own layer and the layers below it.
- The order in `react/src` is entry files, `pages`, `components`, `hooks`, `helper`, and [base files](#glossary).
- The order in `packages/backend.ai-ui/src` is the package entry, `components`, `app-shim`, `hooks`, `helper`, and the base folders.
- Type imports follow the same direction. The one exception is the import of a page entry file from [ADR 0024](0024-per-page-placement-by-usage-count.md).
- A file inside `backend.ai-ui` does not import the package entry.
- `BAIAlertDialog` lives in `app-shim`, and an entry file passes the post-sign-in preload function in as a callback.

## Context

- **Undocumented order**: no document orders `components`, `hooks` and `helper`. Only the direction between packages (`react`, `backend.ai-ui`, `@lablup/ui-common`) is in documents and lint.
- **Upward imports**: most imports go down the order `pages`, `components`, `hooks`, `helper`. Where a pure function, a constant or a type sits in a component file or a hook file, a lower layer imports a higher one.
- **File cycles**: some files import each other at run time. One group forms because a hook imports `jotaiStore` from `DefaultProviders`, and another because table components import the package entry of `backend.ai-ui`.
- **Unassigned duties**: no document says which layer holds permission checks, unit conversion, error messages or form rules, so each screen puts them in a different place.

## Diagram

### `react/src`

```mermaid
flowchart TD
  entry["Entry files"] -- "route, provider, callback" --> pages["pages"]
  pages -- "component, props" --> components["components, astryx-theme"]
  components -- "hook call" --> hooks["hooks"]
  hooks -- "function, constant, type" --> helper["helper, diagnostics, lib"]
  helper -- "store, environment, type" --> base["Base files"]
  components -. "page entry file, ADR 0024 exception" .-> pages
  hooks -. "page entry file, ADR 0024 exception" .-> pages
  helper -. "page entry file, ADR 0024 exception" .-> pages
```

### `backend.ai-ui/src`

```mermaid
flowchart TD
  index["index.ts"] -- "export" --> components["components"]
  components -- "modal, message" --> shim["app-shim"]
  shim -- "hook call" --> hooks["hooks"]
  hooks -- "function, constant, type" --> helper["helper"]
  helper -- "string, icon, theme value" --> base["locale, icons, theme, styles, form-engine, __generated__"]
```

## Decision

### 1. Layer order of `react/src`

A row is above the rows after it.

| Layer        | Path (under `react/src/`)                                                                                                                                                                                  |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Entry files  | `index.tsx`, `App.tsx`, `routes.tsx`, `legacyRedirects.tsx`, `preload.ts`, `components/DefaultProviders.tsx`                                                                                               |
| `pages`      | `pages/`                                                                                                                                                                                                   |
| `components` | `components/`, `astryx-theme/`                                                                                                                                                                             |
| `hooks`      | `hooks/`                                                                                                                                                                                                   |
| `helper`     | `helper/`, `diagnostics/`, `lib/`                                                                                                                                                                          |
| Base files   | `global-stores.ts`, `RelayEnvironment.ts`, `jotaiStore.ts`, `uuid.ts`, `reportWebVitals.ts`, `usePromiseTracker.ts`, `ambient.d.ts`, `types/`, `app-shim/`, `form-engine/`, `__generated__/`, `generated/` |

- **Entry files**: an entry file assembles the app. `components/DefaultProviders.tsx` sits in `components/` and is an entry file.
- **Files to create**: `react/src/jotaiStore.ts` and `react/src/uuid.ts` do not exist at the time of this decision. `jotaiStore` in `components/DefaultProviders.tsx` and `helper/uuid.ts` move to these two paths.
- **Page folders**: `components/`, `hooks/` and `helper/` of a page folder follow the same order.
- **New top-level paths**: a PR that adds a file or a folder directly under `react/src` writes the layer of that path into this table.

### 2. Layer order of `packages/backend.ai-ui/src`

| Layer         | Path (under `packages/backend.ai-ui/src/`)                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------- |
| Package entry | `index.ts`                                                                                                    |
| `components`  | `components/` (with `fragments/`, `Table/`, `baiClient/`, `provider/`)                                        |
| `app-shim`    | `app-shim/`                                                                                                   |
| `hooks`       | `hooks/`                                                                                                      |
| `helper`      | `helper/`                                                                                                     |
| Base          | `locale/`, `icons/`, `theme/`, `styles/`, `form-engine/`, `__generated__/`, `astryx-theme-augmentations.d.ts` |

### 3. Direction rules

- **Downward only**: a file imports files of its own layer and of lower layers. It may skip layers on the way down.
- **Type imports**: `import type` and `import()` follow the direction too. A type that several layers use lives below all of them, for example in `types/`.
- **File cycles**: following imports, without type imports and `import()`, leads from no file back to itself. This holds inside one layer too.
- **Excluded files**: these rules cover TypeScript files. Tests, stories, `*.doc.ts` files, `react/src/setupTests.ts`, and `__test__/`, `tests/` and `astryx-docs/` of `packages/backend.ai-ui/src` are outside them.
- **Page entry exception**: a layer below `pages` may import a page entry file `pages/<Name>Page/<Name>Page.tsx` (ADR 0024).
- **Lint**: no lint rule checks the direction at the time of this decision. A custom rule added to `packages/eslint-config-bai` checks the direction of both packages and the package entry imports of section 5, and the remaining violations go into the baseline of [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md).

### 4. Duties of each layer

| Duty              | Place                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Requests          | `pages`, `components` and `hooks` declare and commit the Relay operations that React hooks run. A function that runs an operation outside React hooks, with `fetchQuery` or `commitMutation`, declares it itself and lives in `helper`, as the sign-in functions, the functions that wait for a status, the image list functions and the functions that read and save user settings do. The user settings functions are in `hooks/useAppConfig.ts` at the time of this decision and move to `helper`. The Relay network is set up in `RelayEnvironment.ts`. A manager REST request of a signed-in client goes through a method of `backend.ai-client`, and a `helper` function takes that client as an argument or reads `globalThis.backendaiclient`. A `helper` function sends a request that needs no signed-in client, such as the public app config or the app proxy, with `fetch`. |
| Permission checks | Entry files apply route access conditions. Functions that read a permission denial from a response or an error live in `helper` (`helper/forbiddenError.ts`). `components` draw the notice that permission is missing.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Unit conversion   | It lives in `helper`. `react/src/helper/resourceSlotFormValues.ts` converts between form values and request values ([ADR 0072](0072-rounded-size-conversion-value-banned.md)).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Error messages    | `useErrorMessageResolver` in `hooks` turns a server error into a message. The `components` or `hooks` code that commits the operation shows the message.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Form rules        | A rule that uses `t()` or a form instance lives in the `components` file that draws the form. A function that only checks a value lives in `helper`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

### 5. No import of the package entry

- **Package entry**: a file inside `packages/backend.ai-ui/src` does not import `src/index.ts`. It names the path of the file it uses.
- **Folder index files**: this rule does not stop an import of a folder's `index.ts`. An import that forms a file cycle breaks the cycle rule of section 3.

### 6. Home of `BAIAlertDialog`

- **Location**: `BAIAlertDialog.tsx` moves from `components/` to `app-shim/`. `app-shim/modal.tsx` draws its confirmation modal with this component.
- **Public name**: the exported names `BAIAlertDialog` and `BAIAlertDialogProps` stay.

### 7. Preload after sign-in

- **Callback owner**: for the login routes that lead to the shell, `routes.tsx` passes `preloadAfterSignIn` of `preload.ts` as the `onManagerSupported` prop to `STokenLoginBoundary` and `LoginView`. `STokenLoginBoundary` has this prop, and `LoginView` gets it.
- **No direct import**: `components` do not import `preload.ts`. The preload still runs after the manager version check, as [ADR 0052](0052-sign-in-block-on-an-unsupported-manager-version.md) says.
- **Panel closing and preload**: the `waitForMainLayout` prop of `LoginView` stays and only decides when the login panel closes. `LoginView` preloads only when it receives `onManagerSupported`. A login route without the shell passes `waitForMainLayout={false}` and no callback.
- **Replaced sentences**: the Callers item of ADR 0052 and the "Login routes without the shell" item of [ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.md) say that `waitForMainLayout` decides the preload. A line under the title of each records that this section replaces that part. The PR that moves the preload to the callback changes code, not those two documents.

## Rejected alternatives

- **Single utility tier**: one layer for `hooks` and `helper` leaves fewer imports to move. It is rejected because a `helper` function could then import a hook file, and nothing would separate the sign-in code that runs outside React from hooks.
- **Base folder**: collecting the base files in `react/src/base/` gives lint one path and shows by folder where a new file goes. It is rejected because more than 200 files that import `types/`, `app-shim` or `form-engine` would change.
- **All index files banned**: banning every `index.ts` import prevents barrel cycles from the start. It is rejected because it also covers files that hold code themselves, such as `hooks/index.ts` and `app-shim/index.tsx`, and hundreds of imports would change.
- **Folder index ban in `components`**: covering each `index.ts` under `components/` of `backend.ai-ui` also catches the cycle in `fragments/` with the entry rule. It is rejected because files that use a folder index without a cycle, such as `Table/index.ts`, would change too.
- **Cycle check only**: checking cycles without a separate entry rule means one rule less. It is rejected because an entry import passes until it forms a cycle, which then appears in a later PR that adds one export.
- **Shared tier for `app-shim`**: one layer for `app-shim` and `components` moves no file. It is rejected because `components` use `app-shim`, so the two folders could then import each other.
- **Injected dialog**: `app-shim` could take the dialog component from a provider without moving a file. It is rejected because every app and test that uses `app-shim` would have to supply the component.
- **Preload file in `components`**: moving `preload.ts` to `components/` changes no prop. It is rejected because the sign-in screen would keep knowing the preload list of the whole app.
- **Type import exemption**: leaving type imports out of the direction means no type moves. It is rejected because a type that stays in a component file leads to a run-time upward import once a function joins it there.

## Consequences

- **Placement answer**: the layers of the importers decide the folder of a new function, constant or type.
- **One-way moves**: a function, constant or type that a lower layer needs leaves its component file or hook file, so the number of files grows.
- **Direct paths**: import paths inside `backend.ai-ui` get longer, and moving a file changes the files that import it.
- **Unchecked rules**: the lint rule of section 3 checks only the direction and package entry imports. Review checks file cycles and the places in section 4.

## Sources

- GitHub issue [#11969](https://github.com/lablup/backend.ai-webui/issues/11969), decided on 2026-12-29.
- Related: [ADR 0024](0024-per-page-placement-by-usage-count.md) (page entry file imports), [ADR 0048](0048-login-page-bundle-without-the-authenticated-shell.md), [ADR 0052](0052-sign-in-block-on-an-unsupported-manager-version.md), [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md), [ADR 0072](0072-rounded-size-conversion-value-banned.md).

## Glossary

| Term          | Meaning                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------- |
| layer         | A set of paths in one row of the tables of this document. A layer in an upper row imports layers in lower rows. |
| base file     | A file that every other layer may import and that imports no higher layer.                                      |
| entry file    | A file that assembles the app start, routes and providers. A page entry file (`<Name>Page.tsx`) is not one.     |
| package entry | `packages/backend.ai-ui/src/index.ts`, which collects the names that `backend.ai-ui` exports.                   |
| file cycle    | A path of imports that leads from a file back to the same file.                                                 |
