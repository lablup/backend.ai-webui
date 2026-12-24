---
description: Rely on the React Compiler (`'use memo'`) instead of manual `useMemo` / `useCallback`
paths:
  - "react/**/*.{tsx,ts}"
  - "packages/backend.ai-ui/**/*.{tsx,ts}"
---

# React Compiler Memoization Rule

This project runs **React 19** (the exact version is the `react` pin in `pnpm-workspace.yaml`) with the **React Compiler in annotation mode** (Oxc, through `@vitejs/plugin-react`). The compiler owns memoization. Add the `'use memo'` directive to each component and hook body, and write plain values and plain functions.

## Why

- Manual `useMemo` / `useCallback` dependency arrays drift out of sync as code evolves; the compiler's view is always current with the code it compiles.
- `useCallback` forces every identity-sensitive caller (child components, other hooks) to also memoize. The compiler short-circuits this cascade.
- Consistent adoption keeps the memoization story legible across the codebase — reviewers don't decide case-by-case whether a given `useCallback` is load-bearing or ceremonial.

## Rules

1. **Add `'use memo'` at the top of every component body and every custom hook body** that would benefit from memoization. This is almost all of them. Never remove an existing `'use memo'` directive.
2. **Do not introduce `useMemo` or `useCallback`** in new code. Replace existing usages with plain values and plain functions when you touch them, and add `'use memo'` if the enclosing function doesn't already have it. The lint rule `bai/no-manual-memoization` (ADR 0060) fails a new usage in `react/` and `packages/backend.ai-ui/`. #12066 emptied its suppressions baseline (ADR 0054); each usage left in the tree carries a disable comment with its reason (rule 6).
3. **Callbacks passed to JSX** (`onClick`, `onChange`, `action`, `onSubmit`, …) must be plain inline or named functions. The compiler memoizes them.
4. **Values derived from props / state** should be plain `const` declarations. If the derivation is expensive *and* measurably slow, consider extracting to a separate module or a hook — but still no `useMemo`.
5. **Exception — `useEffectEvent`**: when you need a callback inside an effect that should read the latest props/state without triggering re-runs, use `useEffectEvent` (see `use-effect-event.md`). This is complementary to `'use memo'` and does not replace it.
6. **Exception — identity-sensitive external APIs**: if a third-party API requires a stable reference across renders (e.g., a subscription that can only be installed once), prefer `useRef` or an effect-scoped closure over `useCallback`. `useCallback`'s identity guarantees are still weaker than the compiler's. When neither fits, keep the hook behind `// eslint-disable-next-line bai/no-manual-memoization -- <reason>` as a last resort; the reason is what review reads.

## Pattern

### ✅ Correct — plain functions, `'use memo'` directive

```tsx
const UserProfile: React.FC<Props> = ({ user, onSelect }) => {
  'use memo';
  // Host component (`react/src/**`) — use `useTranslation` from
  // `react-i18next`. Inside `packages/backend.ai-ui/src/**`, swap this
  // for `useBAIi18n` from BUI's internal hook (see
  // `.github/instructions/i18n.instructions.md` and FR-2986).
  const { t } = useTranslation();

  const fullName = `${user.firstName} ${user.lastName}`;

  const handleClick = () => {
    onSelect(user.id);
  };

  return (
    <button onClick={handleClick}>
      {t('userProfile.Greet', { name: fullName })}
    </button>
  );
};
```

### ✅ Correct — custom hook with plain returned functions

```tsx
export const useSomething = (): [Value, (next: Value) => void] => {
  'use memo';
  const [value, setValue] = useState<Value>(initial);

  const update = (next: Value) => {
    setValue(next);
    // side effects here, reading latest closure values
  };

  return [value, update];
};
```

### ❌ Wrong — manual `useCallback` wrapping a simple handler

```tsx
const UserProfile: React.FC<Props> = ({ user, onSelect }) => {
  // no 'use memo'
  const handleClick = useCallback(() => {
    onSelect(user.id);
  }, [onSelect, user.id]);

  return <button onClick={handleClick}>...</button>;
};
```

### ❌ Wrong — `useMemo` for trivial derivations

```tsx
const UserProfile: React.FC<Props> = ({ user }) => {
  // no 'use memo'
  const fullName = useMemo(
    () => `${user.firstName} ${user.lastName}`,
    [user.firstName, user.lastName],
  );
  return <span>{fullName}</span>;
};
```

## Migration

When editing a file that contains `useMemo` or `useCallback`:

1. Add `'use memo'` to the enclosing component / hook body if it is not already there.
2. Unwrap each `useMemo(() => expr, deps)` into `const value = expr;`.
3. Unwrap each `useCallback(fn, deps)` into the original function body, as a plain `const fn = (...)` or inline in JSX.
4. Drop the `useMemo` / `useCallback` import if it becomes unused.
5. Keep a usage that carries a `bai/no-manual-memoization` disable comment unless its reason no longer holds. The compiler skips a body with a `react-hooks/*` disable comment or a dynamic `import()`, so unwrapping there removes the memoization.
6. Run `bash scripts/verify.sh` — the React Compiler is part of the build pipeline; if the compiler cannot safely memoize something (e.g., mutation in a closure), the lint rule `react-hooks/*` or the build itself will surface the problem.

## Verification

After editing a memoization-relevant file, confirm:

- `'use memo'` appears on the first line of the component / hook body.
- No new `useMemo` or `useCallback` imports or calls were introduced; `bai/no-manual-memoization` reports any that were.
- `bash scripts/verify.sh` passes — the compiler is exercised during `pnpm run lint` and the TypeScript build.
- For hooks: existing call sites still behave correctly. The compiler's output is observably equivalent to the hand-rolled version in almost every case; if not, the compiler surfaces a diagnostic.

## Related

- `use-effect-event.md` — companion rule for the `useEffectEvent` primitive used inside effects.
- ADR 0060 — `docs/adr/0060-lint-rule-for-manual-memoization-hooks.md`, the lint rule and the forms it reports.
- `eslint-bulk-suppressions.md` — how the baseline shrinks (ADR 0054).
- `CLAUDE.md` → "React Essentials" — project-wide React conventions, including the `'use memo'` requirement.
