# 0047 — Router state updates outside React transitions

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The WebUI uses React Router 7 (`react-router-dom` and `react-router` 7.18.7) and keeps the navigation rendering it had on React Router 6.
- `App.tsx` renders `<RouterProvider router={router} useTransitions={false} />`, so the router commits every location change as an urgent update, not inside `React.startTransition`.
- On a navigation to a route whose content suspends, the nearest `<Suspense>` boundary shows its fallback, as it did on React Router 6.
- A test that renders `RouterProvider` passes `useTransitions={false}` too, so it runs the router the way the app does.
- **Out of scope**: adopting [transitions](#glossary) for navigation.

## Context

- **Version 6 behaviour**: React Router 6 wrapped router state updates in `React.startTransition` only with the `future.v7_startTransition` flag. The WebUI never set it, so a location change committed at once and a suspending page showed its `<Suspense>` fallback.
- **Version 7 default**: React Router 7 removed the flag. With `useTransitions` left `undefined`, `RouterProvider` wraps each state update in `React.startTransition`. React then keeps the previous screen until the new route stops suspending. While a component's own transition is pending, such as a `BAIButton` `action`, React does not commit the router's transition before it.
- **Code that depends on version 6 behaviour**: ADR 0021 section 6 has a router-driven tab host read `useWebUILocation().search` instead of nuqs, because nuqs applies a router change inside a transition. Under the version 7 default the router location would update inside a transition as well. The tests of `UserSettingsModalOpener`, `FolderExplorerOpener`, `RecentlyCreatedSession` and `useCreateActionArrival` navigate while an async action is pending and fail when the router runs in a transition.
- **Upgrade trigger**: Two advisories of 2026-12-01 against `react-router`, a ReDoS in route matching and an open redirect, have no fixed 6.x release.

## Diagram

```mermaid
flowchart LR
  nav["router.navigate or Link click"]
  router["DataRouter<br/>computes the new state"]
  provider["RouterProvider<br/>useTransitions false"]
  tree["Route elements<br/>Suspense fallback on suspend"]
  nav -- "location" --> router
  router -- "subscribe callback: new state" --> provider
  provider -- "setState, urgent update" --> tree
```

## Decision

### 1. React Router 7 with transitions turned off

- **Prop**: `react/src/App.tsx` passes `useTransitions={false}` to `RouterProvider`. In 7.18.7 the provider's state callback then calls `setStateImpl(newState)` directly, outside `React.startTransition` and `useOptimistic`. A navigation that asks for `flushSync` or a view transition takes the router's own branch for it, which the WebUI does not use.
- **Entry point**: `RouterProvider` stays imported from `react-router-dom`, which re-exports the `react-router/dom` build that wires `ReactDOM.flushSync`.
- **Imports**: Application code keeps importing from `react-router-dom`. `react/package.json` also lists `react-router`, because the nuqs adapter `nuqs/adapters/react-router/v7` imports from it; both resolve to one installed copy.

### 2. Tests run the router the way the app does

- **Test prop**: Every `RouterProvider` in a `*.test.tsx` passes `useTransitions={false}`. Review is the only check; no lint rule enforces it.
- **MemoryRouter**: A test that uses `MemoryRouter` keeps its default, so it runs the router inside transitions. No app code renders `MemoryRouter`, and such a test does not assert navigation loading states.

## Rejected alternatives

- **Accept the version 7 default**: It needs no prop. It is rejected because a navigation to a suspending page keeps the old page on screen instead of the fallback, and a navigation made while an async action is pending stays uncommitted.
- **`useTransitions={true}`**: It surfaces the pending location through `useOptimistic`. It is rejected because it still renders the new route inside a transition, so the fallback does not show.
- **Stay on React Router 6 with an allowlist entry**: It changes no code. It is rejected because no 6.x release fixes GHSA-7m2v-44vx-v55w or GHSA-x8j4-g9rr-8j87.

## Consequences

- **Prop removal**: Removing `useTransitions={false}` from `App.tsx` changes the loading state of every page and breaks the ADR 0021 tab read; such a change needs a new ADR.
- **Relative links in splat routes**: React Router 7 resolves a relative path inside a `path: '*'` route against the full URL. The four `path: '*'` routes in `routes.tsx` render `UnknownRoutePage`. Its only navigation is the button of `Page404`, which goes to the absolute path from `getPathFromMenuKey` or `/start`, so no link changed.

## Sources

- #11547 (this upgrade) and #11544 (the audit gate that carried the GHSA-x8j4-g9rr-8j87 allowlist entry).
- React Router 7.15.0 changelog: `unstable_useTransitions` stabilized as `useTransitions`.
- `RouterProvider` in `react-router` 7.18.7 (`lib/components.tsx` in the React Router repository).
- Decision date: 2026-12-02.
- Related: [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.md).

## Glossary

| Term       | Meaning                                                                                                                               |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| transition | A React state update marked with `React.startTransition`: React keeps the current screen until the update renders without suspending. |
