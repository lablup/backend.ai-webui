# 0045 — Error boundary fallback policy

## Summary

- No error boundary in `react/` or `packages/backend.ai-ui/` renders `null` as its fallback. ESLint rejects it, and `ErrorBoundaryWithNullFallback` is deleted.
- A component handles an error it expects (validation, a 4xx it can explain, a feature the manager does not support, absent data) with a visible state of its own.
- A region that can fail on its own, such as a tab panel, a drawer panel, a modal body or a section, gets `BAIErrorBoundary` or an `ErrorState` fallback with Retry.
- Everything else has no boundary of its own, and an unexpected error propagates to the nearest boundary around it.

## Context

- PR #4430 (FR-1578, 2025-10-22) added `ErrorBoundaryWithNullFallback` to keep the app shell alive around helpers and optional banners. It later spread to components that show data, where a failed query made the value disappear without a trace: a mount permission row that failed to load looked like a missing permission.
- A failed permission query must reach a boundary instead of making a value or an action look absent. The component that owns an action decides which actions a missing permission blocks.

## Decision

- **Lint**: `nullFallbackErrorBoundaryRestrictions` in `packages/eslint-config-bai/react.js` rejects `fallback={null}` on an `*ErrorBoundary`, and a `fallbackRender` or `FallbackComponent` that returns `null`. React and BUI both use it, and no file disables it.
- **Region**: `BAIErrorBoundary`, keeping any existing `key`, `resetKeys` and `onError`. Where its `EmptyState` is too large (a modal header, a popover), an `ErrorBoundary` renders ui-common `ErrorState` with a `button.Retry` action that calls `resetErrorBoundary`.
- **Placement**: A region gets its own boundary only when it can fail without its neighbours. Not every data-fetching component needs one.
- **Everything else**: An inline piece (one field, one button, one link), an event handler, an opener, a tour or a banner has no boundary of its own.

## Consequences

- A failing inline piece takes its region with it, and a failing shell helper or banner takes the shell with it, through the `/` route boundary or the `MainLayout` boundary.
- While a `BAIErrorBoundary` is in its error state, `WebUILink` uses a full page load.

## Sources

- #11492, decided on 2026-12-01.
- PR #4430 (FR-1578), which introduced `ErrorBoundaryWithNullFallback`.
