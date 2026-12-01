---
description: No error boundary renders null; a region gets BAIErrorBoundary, an inline piece propagates, an expected error is handled in the component, a headless helper gets HeadlessErrorBoundary
paths:
  - "react/**/*.{tsx,ts}"
  - "packages/backend.ai-ui/**/*.{tsx,ts}"
---

# Error Boundary Fallback Rule

**No error boundary renders `null`.** An error the component expects is handled in
the component with a visible state; an unexpected error propagates to a boundary
that shows a message and a way to recover. The decision is ADR 0045
(`docs/adr/0045-error-boundary-fallback-policy.md`).

## Why

A boundary that renders nothing hides the failure: a permission that failed to load
looks like a permission the user does not have, and a tab that failed looks empty.
`ErrorBoundaryWithNullFallback` spread from the app shell into data-showing
components this way and was deleted.

## Rules

1. **Never** `fallback={null}`, `fallbackRender={() => null}`, or a `FallbackComponent`
   that returns `null`. ESLint reports each as an error (`no-restricted-syntax`).
2. **Region** (page, card, tab panel, drawer panel, modal body, popover body) that can
   fail on its own → `BAIErrorBoundary`. When its `EmptyState` is too large for the
   region, a `react-error-boundary` `ErrorBoundary` whose `fallbackRender` renders
   ui-common `ErrorState` with a `button.Retry` action calling `resetErrorBoundary`.
3. **Inline piece** (one field, button, link, or summary line) → no boundary. Let the
   error reach the region around it.
4. **Expected error** (validation, a 4xx the component can explain, a feature the
   manager does not support, absent data) → the component renders it: an alert, a
   disabled control with a tooltip, a short message.
5. **Headless helper** (an event handler, opener, notifier, tour, plugin loader, or an
   optional banner strip, mounted next to the shell) → `HeadlessErrorBoundary`
   (`react/src/components/HeadlessErrorBoundary.tsx`). It logs and shows an error
   notification. An opener passes `resetKeys` on what opens it and closes itself in
   `onError`.
6. **Not every fetching component needs a boundary.** Place one where a fallback and a
   retry make sense on their own.
7. A failed permission query propagates; it never hides a value or silently disables
   an action.

## Pattern

```tsx
// ❌ The failure disappears
<ErrorBoundary fallback={null}>
  <MyMountPermission vfolderId={id} />
</ErrorBoundary>

// ✅ Inline piece: no boundary
<MyMountPermission vfolderId={id} />

// ✅ Region
<BAIErrorBoundary>
  <Suspense fallback={<BAISkeleton />}>
    <UserFolderPermissionPanelV2 storageVolumeFrgmt={storageVolume} />
  </Suspense>
</BAIErrorBoundary>

// ✅ Headless helper
<HeadlessErrorBoundary resetKeys={[folderId]} onError={close}>
  <FolderExplorerModal vfolderID={folderId} open={!!folderId} />
</HeadlessErrorBoundary>
```

## Verification

- `bash scripts/verify.sh` passes; the lint lane fails on any null fallback.
- No `eslint-disable` for `no-restricted-syntax` outside `HeadlessErrorBoundary.tsx`.

## Related

- ADR 0045 — `docs/adr/0045-error-boundary-fallback-policy.md`
- `BAIErrorBoundary` — `react/src/components/BAIErrorBoundary.tsx`
- `HeadlessErrorBoundary` — `react/src/components/HeadlessErrorBoundary.tsx`
- Lint selectors — `nullFallbackErrorBoundaryRestrictions` in `packages/eslint-config-bai/react.js`
