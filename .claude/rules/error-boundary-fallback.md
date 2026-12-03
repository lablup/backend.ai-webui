---
description: No error boundary renders null; a card or tab panel gets BAIErrorBoundary, everything else propagates, an expected error is handled in the component
paths:
  - "react/**/*.{tsx,ts}"
  - "packages/backend.ai-ui/**/*.{tsx,ts}"
---

# Error Boundary Fallback Rule

**No error boundary renders `null`.** An error the component expects is handled in
the component with a visible state; an unexpected error propagates to a boundary
that shows it. The decision is ADR 0045
(`docs/adr/0045-error-boundary-fallback-policy.md`).

## Rules

1. **Never** `fallback={null}`, `fallbackRender={() => null}`, or a `FallbackComponent`
   that returns `null`. ESLint reports each as an error (`no-restricted-syntax`).
2. **Card or tab panel** → `BAIErrorBoundary` around its content.
3. **Everything else** → no boundary: modals, drawers, popovers, inline pieces (one
   field, button, link or line), helpers that render nothing, banners. The error
   reaches the nearest boundary around them.
4. **Expected error** (validation, a 4xx the component can explain, a feature the
   manager does not support, absent data) → the component renders it.
5. A failed permission query propagates; it never hides a value or silently disables
   an action.
6. **Exception:** a `null` fallback with an
   `eslint-disable-next-line no-restricted-syntax` comment naming ADR 0045, only where
   the failure has nothing to show (`AutoDiagnosticsEffect`) or `onError` already
   shows it (`EduAppLauncher`'s session lookup).

## Pattern

```tsx
// ❌ The failure disappears
<ErrorBoundary fallback={null}>
  <MyMountPermission vfolderId={id} />
</ErrorBoundary>

// ✅ Inline piece, modal, helper: no boundary
<MyMountPermission vfolderId={id} />

// ✅ Tab panel
<BAIErrorBoundary>
  <Suspense fallback={<BAISkeleton />}>
    <UserFolderPermissionPanelV2 storageVolumeFrgmt={storageVolume} />
  </Suspense>
</BAIErrorBoundary>
```
