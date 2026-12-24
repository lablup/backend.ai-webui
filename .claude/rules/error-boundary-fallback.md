---
description: No error boundary renders null; a card or tab panel gets BAIErrorBoundary, everything else propagates, an expected error is handled in the component
paths:
  - "react/**/*.{tsx,ts}"
  - "packages/backend.ai-ui/**/*.{tsx,ts}"
---

# Error Boundary Fallback Rule

**No error boundary renders `null`.** An error the component expects is handled in
the component with a visible state; an unexpected error propagates to a boundary
that shows it. The decision is ADR 0049
(`docs/adr/0049-error-boundary-fallback-policy.md`).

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
6. **Existing sites** keep their `null` fallback behind an
   `eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049`
   comment. Never add one to new code; when you change such a component for another
   reason, apply rules 2–4 and drop the comment.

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
