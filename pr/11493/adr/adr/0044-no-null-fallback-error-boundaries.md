# 0044 — No null-fallback error boundaries

## Summary

- An error boundary never renders nothing for an error it caught, unless its `onError` reports the error visibly elsewhere or the wrapped component renders no content of its own and the error is logged. New code does not use `ErrorBoundaryWithNullFallback`, and writes a `null` fallback only in those two cases, with `onError` on `react-error-boundary`'s `ErrorBoundary`.
- An error a component can foresee (a validation failure, a 4xx it can explain, a manager version without the feature, absent or empty data, a denied permission it was built to show) is handled by that component, which renders a visible state for it: a message, a disabled control with a reason, or an explicit "not available" value.
- Every other error propagates to the nearest boundary that shows a real fallback (`BAIErrorBoundary`, `BAIBoardItemErrorBoundary`, or a section boundary with a message and a way to retry).
- A boundary sits where a meaningful fallback and a recovery can be offered: the page, or an independent section such as a card, a drawer, a modal body or a table cell that can fail on its own. A component does not get a boundary only because it fetches data.
- A filtering boundary may catch one error class and re-throw the rest (`StorageHostFetchErrorBoundary`, `PanelPermissionBoundary`).
- The rule is written in `.github/instructions/react.instructions.md`. Existing null-fallback call sites are converted when their file is edited for another reason.

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

## Context

- **The boundaries in the tree**: `BAIErrorBoundary` (`react/src/components/BAIErrorBoundary.tsx`) logs the error through `useBAILogger`, counts itself in the active-boundary atom and renders a full fallback with a reload button. `BAIBoardItemErrorBoundary` (BUI) renders a board card's title with an error icon. `StorageHostFetchErrorBoundary` and `PanelPermissionBoundary` render a fallback for one error class and re-throw the rest. `ErrorBoundaryWithNullFallback` (`react/src/components/ErrorBoundaryWithNullFallback.tsx`) renders `null` and logs nothing unless the caller passes `onError`.
- **The failure**: A null fallback turns an error into an absence. The user cannot tell "this value does not exist" from "this value failed to load": a mount permission the user holds looks missing, a toolbar button that failed looks unsupported, a settings panel in a drawer is simply not there. No log records it, so nobody learns that it happened.
- **How it spread**: `AGENTS.md`, `CLAUDE.md` and `.github/instructions/react.instructions.md` listed `ErrorBoundaryWithNullFallback` as one of the two pre-defined boundaries, labelled "silent", so wrapping a fetching component in it became a default. 45 call sites in `react/src` use it (11 in `routes.tsx`, 11 in `MainLayout.tsx`), and none passes `onError` except `DeploymentRevisionHistoryTab.tsx`.
- **Why a decision is needed**: The team decided that a failure to query permissions must propagate to an error boundary instead of hiding a value, and that which actions to block is decided per action. The same reasoning applies to every null fallback, and review had no written rule to point at.

## Diagram

```mermaid
flowchart TB
  e["A component throws or receives an error"] --> q{"Can the component foresee this error?"}
  q -- "yes" --> h["The component handles it and renders a visible state"]
  q -- "no" --> p["The error propagates"]
  p --> b{"Nearest boundary"}
  b -- "section boundary" --> s["Section fallback with a message and a retry"]
  b -- "page boundary" --> g["BAIErrorBoundary fallback"]
  b -- "filtering boundary, other error class" --> p
```

## Decision

### 1. A boundary never renders nothing

- **Banned shapes in new code**: `<ErrorBoundaryWithNullFallback>`, `<ErrorBoundary fallback={null}>`, `fallbackRender={() => null}`, and any fallback that renders an empty fragment or an empty container, outside the two cases of section 5.
- **Placeholders are not fallbacks either**: A fallback that renders the same thing the content would render with no data (a `-` cell, the statistics without values) hides the failure the same way. A cell fallback says that the value failed, for example an error icon with a tooltip.

### 2. A component handles the errors it can foresee

- **Where**: In the component that knows the case, before the error reaches a boundary. Typical cases are a validation failure, an HTTP 4xx the component can explain, a manager version that lacks the field (checked with the version gate before the query, ADR 0010), absent or empty data, and a permission denial the component is designed to report.
- **How**: The component checks the condition, or catches the error in the handler or the query result, and renders a visible state: a message, a disabled control with its reason, or a "not available" value. It does not throw to have a boundary hide the result.
- **Permissions**: A failed permission query propagates. A component does not render a value as absent because the query that would show it failed. Which actions are blocked while permissions are unknown is decided per action.

### 3. Every other error propagates to a boundary with a real fallback

- **The fallback**: `BAIErrorBoundary` at the page, or a section boundary whose fallback says that the section failed and offers a recovery: `resetKeys` tied to the section's fetch key, a retry button that calls `resetErrorBoundary`, or a reload.
- **Logging**: A boundary that is not `BAIErrorBoundary` logs the error with `useBAILogger` in `onError`.

### 4. Boundary placement

- **Page**: Every route renders under `BAIErrorBoundary` already. A component needs no boundary of its own when the page fallback is the right outcome.
- **Independent section**: A card, a drawer, a modal body, a tab panel, a board item or a table cell gets its own boundary when the rest of the page stays usable without it. The boundary sits on the section's outer edge, inside the frame that keeps its title visible (inside `BAICard`, like `Suspense`).
- **Not by data fetching alone**: A component does not get a boundary only because it runs a query. Nested boundaries inside one section are added only when each one can show its own fallback.
- **Filtering boundaries**: A boundary that handles one error class renders its fallback for that class and re-throws every other error (`if (!(error instanceof StorageHostFetchError)) throw error;`).

### 5. The two cases where a `null` fallback is allowed

- **The error is shown elsewhere**: The boundary's `onError` turns the error into a visible state outside the boundary, such as a toast and a closed modal (`FolderExplorerOpener.tsx`) or the error step of a state machine (`EduAppLauncher.tsx`). The fallback renders nothing because the error is reported in another place, not hidden.
- **The component renders nothing of its own**: An effect-only or opener component mounted in the app shell (`RoutingEventHandler`, `RouteDocumentTitle`, `ProductAnalyticsGate`) has no content to replace, and its failure must not unmount the shell. It may sit under a boundary whose fallback is `null` only when the boundary logs the error (`onError` with `useBAILogger`).
- **The shape**: `<ErrorBoundary fallbackRender={() => null} onError={…}>` from `react-error-boundary`, with the `onError` that reports or logs. `ErrorBoundaryWithNullFallback` is not used for either case, because its name and its optional `onError` invite the silent use.
- **Never content**: A banner, an alert, a button, a value, a form field or a panel is content the user relies on, so neither case covers it.

### 6. Scope and enforcement

- **Where it is written**: the "Error boundaries" section of `.github/instructions/react.instructions.md`, which applies to `react/**` and `packages/backend.ai-ui/src/**`, with a review checklist item there, and one line in `AGENTS.md` and `CLAUDE.md`. The one-line "pre-defined error boundaries" guidance in those files no longer names `ErrorBoundaryWithNullFallback`.
- **No sweep**: Existing call sites are converted when their file is edited for another reason. No ESLint rule enforces this; review does.

## Rejected alternatives

- **Keep `ErrorBoundaryWithNullFallback` as a default for optional UI**: It keeps a broken widget from taking a page down. It is rejected because the user cannot tell a failure from an absence, and a section boundary with a visible fallback keeps the page up as well.
- **A boundary around every data-fetching component**: It contains every failure locally. It is rejected because most of those boundaries have no meaningful fallback or recovery to offer, and the page boundary already covers them.
- **Delete `ErrorBoundaryWithNullFallback` now**: It would end new uses at once. It is rejected for this change because 45 call sites need a per-site decision (section 2, 3 or 5); the component goes when the last call site does.
- **An ESLint rule**: A lint rule could reject `fallback={null}` and the component import. It is rejected for now because section 5 allows a null fallback with logging, which a syntactic rule cannot tell apart without false positives.

## Consequences

- A failure shows as a failure: the user sees a message or the page fallback instead of a missing value, and the error reaches the log.
- Components take on the foreseeable cases explicitly, which adds a little code per case (a version check, an empty state, a reason on a disabled control).
- A page with several independent sections needs a decision about which sections get their own boundary; review checks the placement against section 4.
- The tree stays mixed until each null-fallback call site is revisited. At the time of this decision they are:
  - `ErrorBoundaryWithNullFallback`: `routes.tsx` (11), `MainLayout/MainLayout.tsx` (11), `DiagnosticsPage.tsx` (4), `StorageHostDetailDrawerContent.tsx` (3), `FolderExplorerHeaderV2.tsx` (2), `FolderExplorerModalV2.tsx` (2), `SessionMonitorButton.tsx` (2), `SessionActionButtons.tsx`, `ModelCardDrawer.tsx`, `SessionMonitorPopoverContent.tsx`, `UserDropdownMenu.tsx`, `VFolderNodeDescriptionV2.tsx`, `DashboardPage.tsx`, `AutoScalingRuleEditorModal.tsx`, `DeploymentRevisionCard.tsx`, `DeploymentRevisionHistoryTab.tsx`, `TensorParallelFgpuWarning.tsx`.
  - `react-error-boundary` with a null fallback and no visible report: `MemoryInUseNote.tsx`, `SessionLauncherPage.tsx` (2).
  - Placeholder fallbacks (section 1): `BAIEntityLabelTargetCell.tsx` (`-`).

## Sources

- GitHub issue #11492, decided 2026-12-01; the team decision on permission query failures recorded there.
- Boundaries read from `react/src/components/BAIErrorBoundary.tsx`, `ErrorBoundaryWithNullFallback.tsx`, `StorageHostFetchErrorBoundary.tsx`, `DashboardPanels/panelPermission.tsx` and `packages/backend.ai-ui/src/components/BAIBoardItemErrorBoundary.tsx`.
- Related: ADR 0010 (component-level manager version gates).

## Glossary

| Term               | Meaning                                                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| null fallback      | An error boundary fallback that renders nothing, so the caught error leaves no trace on screen                                          |
| section boundary   | An error boundary around one independent part of a page (a card, a drawer, a modal body, a cell) whose fallback replaces only that part |
| filtering boundary | An error boundary that renders a fallback for one error class and re-throws every other error to the boundary above                     |
| foreseeable error  | An error the component's author knows can happen and can describe to the user, such as a validation failure or a missing feature        |
