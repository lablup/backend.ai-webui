---
description: A component never wraps its own output in Suspense; each caller places the boundary
paths:
  - "react/**/*.{tsx,ts}"
  - "packages/backend.ai-ui/**/*.{tsx,ts}"
---

# Suspense Boundary at the Caller

**The suspension a component causes is handled where it is used.** A component never wraps its
own output in `<Suspense>`. It renders what it renders and suspends; each caller decides where the
boundary goes and what the fallback looks like. The decision is ADR 0051
(`docs/adr/0051-suspense-boundary-placed-by-the-caller.md`).

## Why

A component that wraps itself hides that it suspends. The caller cannot choose the fallback or
where the boundary sits, gets a boundary nested inside the one it already has, and the file grows
an `Inner` / `Content` twin that exists only to sit inside the boundary.

## Rules

1. **Never wrap a component's own output in `<Suspense>`** — in any return shape: a plain return,
   an arrow body, an early return inside `if` / `switch`, a ternary or `&&`, a `React.memo` /
   `forwardRef` definition.
2. **Never work around rule 1 inside the component's file.** Do not add another component, helper,
   render function or `*Inner` / `*Content` / `Suspended*` / `*WithSuspense` twin in the same file
   whose job is to put the `<Suspense>` around the first one. Do not reshape a return so the lint
   selector stops matching. The boundary leaves the file; it goes to the caller.
3. **Every caller places the boundary.** Render the component inside a `<Suspense>` whose fallback
   keeps that place's layout: `null` for an icon or a closed modal, a skeleton the size of the
   content for a card body or a cell. A call site already inside a boundary with the right
   fallback adds none. For a modal whose query a button's action preloads (ADR 0053), the
   boundary is mounted before the click, around the `queryRef != null` condition, and never
   together with the modal.
4. **A boundary around part of the output is fine.** A component may put `<Suspense>` around one
   child it renders from another module (a card body under the `BAICard` header, one table cell)
   while the rest stays on screen. That is the component acting as a caller, not wrapping itself.
5. **`React.lazy` keeps the lazy load.** The module that declares the lazy component exports it
   without a boundary; the caller wraps it.
6. **No new `eslint-disable` for this rule.** The `no-restricted-syntax` disables that carry
   `grandfathered; … (ADR 0051)` mark code that predates the rule. Do not copy that line into new
   code. When you change such a component for another reason, move its boundary to the callers and
   delete the disable.

## Pattern

```tsx
// ❌ The component wraps itself
const OwnerAvatar = (props) => (
  <Suspense fallback={null}>
    <OwnerAvatarInner {...props} />
  </Suspense>
);

// ❌ The workaround: another component in the same file does the wrapping
const OwnerAvatar = (props) => {
  /* suspends */
};
export const OwnerAvatarWithSuspense = (props) =>
  props.owner ? (
    <Suspense fallback={null}>
      <OwnerAvatar {...props} />
    </Suspense>
  ) : null;

// ✅ The component suspends; the caller places the boundary
const OwnerAvatar = (props) => {
  /* suspends */
};

// The caller, in another file
<Suspense fallback={null}>
  <OwnerAvatar owner={team.owner} />
</Suspense>;
```

## Enforcement

`suspenseRootRestriction` in `packages/eslint-config-bai/react.js` (wired into the UI-source
blocks of `react/eslint.config.js` and `packages/backend.ai-ui/eslint.config.js`; tests, stories
and `.storybook/` are not checked) flags a top-level function in a
file whose returned or arrow-body element is `<Suspense>`, directly, after `?:` / `&&`, inside
`if` / `switch` / `try`, or through `React.memo` / `forwardRef`. Review covers what the selector
cannot see; a passing lint is not permission to wrap.

## Verification

- No component you added or changed returns `<Suspense>` around its own output, and its file has
  no helper that does it for it.
- Every call site of a component that suspends sits inside a boundary with a fitting fallback.
- No `<Suspense>` sits inside the `queryRef != null &&` condition of a modal that a button's
  action preloads; a boundary for it stays mounted outside that condition (ADR 0053).
  An opener that is not a button's action (a row click, a link) is not bound by this: it keeps
  its own boundary, which may mount with the modal (ADR 0053, section 6). #11905 adds the
  lint selector `suspenseWithPreloadedModalRestriction` for this; until it lands, review
  checks it.
- No new `eslint-disable … no-restricted-syntax` for this rule.
- `bash scripts/verify.sh` passes.

## Related

- `use-bai-card.md` — the Suspense boundary goes inside the `BAICard`, around the body.
- ADR 0051 — the decision and the selector's coverage.
- ADR 0053 — narrows rule 3 for a modal whose query a button's action preloads.
