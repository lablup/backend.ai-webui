---
description: Rely on the React Compiler (infer mode) instead of manual `useMemo` / `useCallback`
paths:
  - "react/**/*.{tsx,ts}"
  - "packages/backend.ai-ui/**/*.{tsx,ts}"
---

# React Compiler Memoization Rule

This project runs **React 19** (the exact version is the `react` pin in `pnpm-workspace.yaml`) with the **React Compiler in its default infer mode** (Oxc, through `@vitejs/plugin-react`; ADR 0061). The compiler owns memoization: it compiles every component and hook without a directive, so write plain values and plain functions.

## Why

- Manual `useMemo` / `useCallback` dependency arrays drift out of sync as code evolves; the compiler's view is always current with the code it compiles.
- `useCallback` forces every identity-sensitive caller (child components, other hooks) to also memoize. The compiler short-circuits this cascade.
- Consistent adoption keeps the memoization story legible across the codebase — reviewers don't decide case-by-case whether a given `useCallback` is load-bearing or ceremonial.

## Rules

1. **Write no `'use memo'` directive.** The compiler picks a top-level function named like a component (PascalCase) or a hook (`use…`) that renders JSX or calls a hook. A new component or hook is such a named top-level function; an anonymous inline component, a component that returns an array instead of JSX, a hook defined inside a factory, or a hook that calls no hook is not picked up, and does not get the directive either: return a fragment, or make the body call a hook (ADR 0061, Decision 2).
2. **Do not introduce `useMemo` or `useCallback`** in new code. Replace existing usages with plain values and plain functions when you touch them. The lint rule `bai/no-manual-memoization` (ADR 0060) fails a new usage in `react/` and `packages/backend.ai-ui/`. #12066 emptied its suppressions baseline (ADR 0054); each usage left in the tree carries a disable comment with its reason (rule 6).
3. **Callbacks passed to JSX** (`onClick`, `onChange`, `action`, `onSubmit`, …) must be plain inline or named functions. The compiler memoizes them.
4. **Values derived from props / state** should be plain `const` declarations. If the derivation is expensive *and* measurably slow, consider extracting to a separate module or a hook — but still no `useMemo`.
5. **Exception — `useEffectEvent`**: when you need a callback inside an effect that should read the latest props/state without triggering re-runs, use `useEffectEvent` (see `use-effect-event.md`). This is complementary to the compiler and does not replace it.
6. **Exception — identity-sensitive external APIs**: if a third-party API requires a stable reference across renders (e.g., a subscription that can only be installed once), prefer `useRef` or an effect-scoped closure over `useCallback`. `useCallback`'s identity guarantees are still weaker than the compiler's. When neither fits, keep the hook behind `// eslint-disable-next-line bai/no-manual-memoization -- <reason>` as a last resort; the reason is what review reads.
7. **Opt out with `'use no memo'`** only when compiling a body changes what it does (ADR 0061, Decision 3):
   - it reads form values or errors through a form instance (`getFieldValue`, `getFieldError`, `getFieldWarning`, …) or the current time (`dayjs()`, `Date.now()`, …) during render. The compiler keys those reads on a value that never changes (the form instance) or on nothing, so the rendered output stops updating;
   - it is a component defined inside another function, such as a test body, and an effect or callback of it reads or writes a variable of that function. The compiler moves the callback to module scope, where the variable does not exist, and the call throws `ReferenceError`.

   Put a one-line reason above the directive, which must be the body's first statement. Prefer `Form.useWatch` or a `Form.Item` with `shouldUpdate` (`form-store-ownership.md`) when you are rewriting the component anyway.

8. **Keep the body compilable.** One construct the compiler does not support leaves the whole component or hook uncompiled, even when it sits in an event handler. The lint rule `bai/no-react-compiler-skip` (ADR 0075) runs the compiler on each file and reports the function with the compiler's reason:

   | Reason                                                    | Write instead                                                                 |
   | --------------------------------------------------------- | ----------------------------------------------------------------------------- |
   | `finally`, or `throw` inside `try`                        | `.then().catch().finally()` on the promise; keep the error handling as it was |
   | `import()`, or `++` on a module variable                  | a module-level function                                                       |
   | JSX, or a member of another parameter (`b = a.x`), as a default parameter value | a module-level constant, or the default chosen in the body                    |
   | `??=`, `++` on a variable a callback captures             | an `if` with an assignment, a value computed from the index                   |
   | An `eslint-disable` for `react-hooks/exhaustive-deps` or `react-hooks/rules-of-hooks` | fix what it reports, or move that code into a hook of its own |
   | A ref read or written during render                       | an effect or a handler                                                        |

   When the body is compiled for the first time, check rule 7: a form value or the time read during render stops updating, and an unnamed `Form.Item` with only `dependencies` misses `setFieldsValue` (`form-store-ownership.md`). A hook whose job needs the construct, such as a ref that is its state, keeps it behind `// eslint-disable-next-line bai/no-react-compiler-skip -- <reason>`.

## Pattern

### ✅ Correct — plain functions, no directive

```tsx
const UserProfile: React.FC<Props> = ({ user, onSelect }) => {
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
  const [value, setValue] = useState<Value>(initial);

  const update = (next: Value) => {
    setValue(next);
    // side effects here, reading latest closure values
  };

  return [value, update];
};
```

### ✅ Correct — opting out a body that reads the form during render

```tsx
const LaunchPreview: React.FC = () => {
  // Reads form values and errors during render, which the compiler would cache.
  'use no memo';
  const form = Form.useFormInstance<LaunchFormValue>();
  return <BAIText>{form.getFieldValue('sessionName')}</BAIText>;
};
```

### ❌ Wrong — manual `useCallback` wrapping a simple handler

```tsx
const UserProfile: React.FC<Props> = ({ user, onSelect }) => {
  const handleClick = useCallback(() => {
    onSelect(user.id);
  }, [onSelect, user.id]);

  return <button onClick={handleClick}>...</button>;
};
```

### ❌ Wrong — `useMemo` for trivial derivations

```tsx
const UserProfile: React.FC<Props> = ({ user }) => {
  const fullName = useMemo(
    () => `${user.firstName} ${user.lastName}`,
    [user.firstName, user.lastName],
  );
  return <span>{fullName}</span>;
};
```

## Migration

When editing a file that contains `useMemo` or `useCallback`:

1. Unwrap each `useMemo(() => expr, deps)` into `const value = expr;`.
2. Unwrap each `useCallback(fn, deps)` into the original function body, as a plain `const fn = (...)` or inline in JSX.
3. Drop the `useMemo` / `useCallback` import if it becomes unused.
4. Keep a usage that carries a `bai/no-manual-memoization` disable comment unless its reason no longer holds. The compiler skips a body with a disable comment for `react-hooks/exhaustive-deps` or `react-hooks/rules-of-hooks`, or a dynamic `import()`, so unwrapping there removes the memoization.
5. Run `bash scripts/verify.sh` — the React Compiler is part of the build pipeline; if the compiler cannot safely memoize something (e.g., mutation in a closure), the lint rule `react-hooks/*` or the build itself will surface the problem.

## Verification

After editing a memoization-relevant file, confirm:

- No `'use memo'` directive was added; a `'use no memo'` carries its one-line reason (rule 7).
- No new `useMemo` or `useCallback` imports or calls were introduced; `bai/no-manual-memoization` reports any that were.
- `bash scripts/verify.sh` passes — `bai/no-react-compiler-skip` runs the compiler in the `Lint` lane.
- For hooks: existing call sites still behave correctly. The compiler's output is observably equivalent to the hand-rolled version in almost every case; if not, the compiler surfaces a diagnostic.

## Related

- `use-effect-event.md` — companion rule for the `useEffectEvent` primitive used inside effects.
- ADR 0061 — `docs/adr/0061-react-compiler-in-infer-mode.md`, the compiler mode and the `'use no memo'` opt-out.
- ADR 0075 — `docs/adr/0075-lint-rule-for-functions-react-compiler-skips.md`, the lint rule behind rule 8.
- ADR 0060 — `docs/adr/0060-lint-rule-for-manual-memoization-hooks.md`, the lint rule and the forms it reports.
- `eslint-bulk-suppressions.md` — how the baseline shrinks (ADR 0054).
- `CLAUDE.md` → "React Essentials" — project-wide React conventions.
