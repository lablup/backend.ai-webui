# 0068 — Lint rule for manual button loading state

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- A button that runs async work shows its loading state through its [pending handler prop](#glossary): `action` on `BAIButton`, `clickAction` on Astryx `Button` and `IconButton`, and a promise returned from `onOk` on `BAIModal` and `BAIDeleteConfirmModal`.
- The custom ESLint rule `bai/no-manual-button-loading` in `packages/eslint-config-bai/plugin.js` reports a loading prop bound to a `useState` or `useTransition` flag that only tracks that button's own handler. `react/eslint.config.js` and `packages/backend.ai-ui/eslint.config.js` turn it on as `error`.
- The rule reports only a flag that the pending handler prop can replace. A flag that anything else reads or sets, that locks the buttons of other rows, or that a timer or listener clears is not reported.
- The PR that turns the rule on converts the 17 reported sites, so neither [baseline](0054-eslint-suppressions-baseline-for-new-lint-rules.md#glossary) holds an entry for it. An `eslint-disable-next-line bai/no-manual-button-loading -- <reason>` comment stays allowed.

## Context

- **Guide without a check**: `.github/instructions/react.instructions.md` sends async work on a button through `action`, and no lint rule checked it (#11949).
- **Pending state in the components**: Astryx's `Button` runs `clickAction` in a transition, shows the spinner and ignores a second click until the promise settles. `BAIButton` passes `action` to it. `BAIModal` runs `onOk` through the same prop and also blocks closing until the promise settles.
- **Flags with another job**: A refetch transition is often shared with a table, a flag can disable a form or change a label, and a flag can be set by an effect, a ref handle or a confirm dialog. One flag can lock the button of every table row, and a timer or an event can clear a flag long after the handler returned. The pending handler prop cannot replace these.
- **Closable modals**: A modal that must stay closable while its action runs returns no promise from `onOk` and sets `okButtonProps.loading`, which does not block closing.

## Diagram

```mermaid
flowchart TD
  prop["Loading prop of a button or modal"] --> bound{"Bound to a local useState or useTransition flag?"}
  bound -- "no" --> pass["No report"]
  bound -- "yes" --> reads{"Every read is in that element's own loading, disabled or icon prop?"}
  reads -- "no" --> pass
  reads -- "yes" --> once{"The component renders the element once, not per row?"}
  once -- "no" --> pass
  once -- "yes" --> sets{"Every use of the setter runs in that element's own handler, and one clears the flag?"}
  sets -- "no" --> pass
  sets -- "yes" --> report["bai/no-manual-button-loading reports the prop"]
```

## Decision

### 1. What the rule reports

The rule checks these elements by name:

| Element                             | Loading prop           | Handler                            | Props that may also read the flag |
| ----------------------------------- | ---------------------- | ---------------------------------- | --------------------------------- |
| `BAIButton`, `Button`, `IconButton` | `loading`, `isLoading` | `onClick`, `action`, `clickAction` | `disabled`, `isDisabled`, `icon`  |
| `BAIModal`, `BAIDeleteConfirmModal` | `confirmLoading`       | `onOk`                             | `okButtonProps`                   |

It reports the loading prop when all of these hold:

1. The value is an identifier, or an operand of `||`, that names the first element of a `const [flag, setter] = useState(…)` or `useTransition()` in the same component.
2. Every read of the flag is inside the loading prop or one of the other listed props of that one element.
3. No function between the element and the component that owns the flag can render the element more than once. A `.map` callback or a table column's `render` can. Only the function child of `Form.Item` or `BAIFormItem` is taken to render once.
4. Every use of the setter runs in that element's handler: in the handler prop itself, or in a local function that only the handler uses.
5. At least one use of a `useState` setter clears the flag: a call with a falsy literal, `undefined` or no argument. A transition clears its own flag.

- **Callbacks**: Inside the handler, a callback counts as part of it only when it is passed to `.then`, `.catch` or `.finally`, or to the `startTransition` of the same hook. A callback passed to anything else, such as `setTimeout`, `addEventListener` or `.subscribe`, assigned to a property, or held in an object such as `modal.confirm({ onOk })`, can run after the handler settles, so the rule does not report the flag.
- **`okButtonProps.loading`**: The rule does not report it, because it is how a modal stays closable while its action runs.

### 2. What the code does instead

- **Button**: The handler moves to `action` or `clickAction`, returns or awaits its promise, and the flag is deleted.
- **Modal**: `onOk` returns the promise and the flag is deleted.
- **State before the first `await`**: The handler runs in a transition, so a `setState` it makes before its first `await` is not shown until the promise settles. A handler that needs such an update on screen keeps its flag.

### 3. Packages, baseline and exceptions

- **React and BUI configs**: `react/eslint.config.js` and `packages/backend.ai-ui/eslint.config.js` set the rule to `error` next to `bai/no-manual-memoization`. `packages/eslint-config-bai` does not turn it on.
- **No baseline entry**: The rule found 14 sites in `react/` and 3 in `packages/backend.ai-ui/`, and the same PR converted them.
- **Exception**: A site the rule reports and that has to keep its flag carries `// eslint-disable-next-line bai/no-manual-button-loading -- <reason>`. The reviewer reads the reason. One such site is a flag cleared only when the request fails, because the page navigates away on success: the rule sees the clearing call and not that a path skips it.
- **Tests**: `scripts/eslint-plugin-bai-button-loading.test.ts` runs ESLint's `RuleTester` over the reported and the unreported forms.

## Rejected alternatives

- **Every local loading flag on a button**: One `no-restricted-syntax` selector could report any identifier in a loading prop. Rejected, because it cannot tell a mutation's `isInFlight` or a shared refetch transition from a replaceable flag.
- **Conversion without a rule**: #11949 allows leaving the rule out if it is noisy. Rejected, because each of the 17 reports was a site that could be converted.
- **Reports on `onCompleted` and `onError` callbacks**: A flag cleared in a mutation's callback object is often a copy of the mutation's own in-flight flag. Rejected, because the rule would have to tell these callbacks from the ones a dialog or a notification runs later.

## Consequences

- **New flags**: A new flag of the reported form in `react/` or `packages/backend.ai-ui/` fails lint-staged, `verify.sh` and CI.
- **Missed flags**: The rule does not report a flag shared by two buttons, one passed through props, one set in an object callback, or one whose button sits in a render function that renders it once. Review covers these.
- **Spinner delay**: Astryx shows the spinner of a pending handler after a short delay, so an action that ends at once shows none.

## Sources

- #11949 — the issue that adds the rule.
- #11774 — the pending OK button of `BAIModal`.
- #11852 — the structural review that listed the rule.
- `.github/instructions/react.instructions.md` — the working rule for async actions.
- Decided 2026-12-24.

Related: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md) (the baseline for new rules), [ADR 0053](0053-preloaded-queries-for-click-opened-modals.md) (the button action that opens a modal), [ADR 0060](0060-lint-rule-for-manual-memoization-hooks.md) (another rule of the same plugin).

## Glossary

| Term                 | Meaning                                                                                                                                                                       |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BUI                  | `backend.ai-ui`, the component package in `packages/backend.ai-ui/`.                                                                                                          |
| Pending handler prop | A handler prop whose returned promise keeps the button in its loading state until it settles: `action` on `BAIButton`, `clickAction` on Astryx buttons, `onOk` on `BAIModal`. |
