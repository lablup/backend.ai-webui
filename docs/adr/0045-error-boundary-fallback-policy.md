# 0045 — Error boundary fallback policy

## Summary

- No error boundary in `react/` or `packages/backend.ai-ui/` renders `null` as its fallback. ESLint rejects it, and `ErrorBoundaryWithNullFallback` is deleted.
- A component handles an error it expects (validation, a 4xx it can explain, a feature the manager does not support, absent data) with a visible state of its own.
- A card or a tab panel gets `BAIErrorBoundary`. Everything else has no boundary of its own, and an unexpected error propagates to the nearest boundary around it.

## Context

- PR #4430 (FR-1578, 2025-10-22) added `ErrorBoundaryWithNullFallback` to keep the app shell alive around helpers and optional banners. It later spread to components that show data, where a failed query made the value disappear without a trace: a mount permission row that failed to load looked like a missing permission.
- A failed permission query must reach a boundary instead of making a value or an action look absent. The component that owns an action decides which actions a missing permission blocks.

## Decision

- **Lint**: `nullFallbackErrorBoundaryRestrictions` in `packages/eslint-config-bai/react.js` rejects `fallback={null}` on an `*ErrorBoundary`, and a `fallbackRender` or `FallbackComponent` that returns `null`. React and BUI both use it.
- **Card or tab panel**: `BAIErrorBoundary` around its content, so one failing card or tab leaves the rest of the page usable.
- **Everything else**: modals, drawers, popovers, inline pieces (one field, one button, one link), helpers that render nothing and banners have no boundary of their own.
- **Exception**: a `null` fallback with an `eslint-disable-next-line` comment naming this ADR, only where the failure has nothing to show (`AutoDiagnosticsEffect` in `routes.tsx`) or `onError` already shows it (`EduAppLauncher`'s session lookup moves to its error stage).

## Consequences

- A failing modal, drawer or inline piece takes its card, tab or page with it, and a failing shell helper or banner takes the shell with it, through the `/` route boundary or the `MainLayout` boundary.
- While a `BAIErrorBoundary` is in its error state, `WebUILink` uses a full page load.

## Sources

- #11492, decided on 2026-12-01.
- PR #4430 (FR-1578), which introduced `ErrorBoundaryWithNullFallback`.
