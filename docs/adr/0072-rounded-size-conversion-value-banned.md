# 0072 — Rounded `value` of size conversion banned in the host app

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- Code under `react/src` does not read the `value` of a `convertToBinaryUnit` result.
- The ESLint rule `bai/no-rounded-size-value` fails such a read.
- Text shows `displayValue`. Forms and requests use the helpers in `react/src/helper/resourceSlotFormValues.ts`.

## Context

- **Rounded string**: `convertToBinaryUnit` returns `value`, a size string such as `95.37m`, rounded to two decimals by default, so it can be smaller or larger than the input.
- **Changed sizes**: a form filled with `value`, or a request built from it, saves a size that differs from the one the user entered or the manager stored (#11969).
- **Same name**: many other objects have a `value` property, so a search by name cannot tell them apart.

## Diagram

```mermaid
flowchart LR
  result["convertToBinaryUnit result"] -- "displayValue" --> text["Text on screen"]
  result -- "number" --> compute["Calculation"]
  result -- "numberFixed: rounded, not reported" --> shown["Shown number, such as a placeholder"]
  result -- "value: lint error" --> blocked["bai/no-rounded-size-value"]
```

## Decision

| Item           | Value                                                                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule           | `bai/no-rounded-size-value` in `packages/eslint-config-bai/no-rounded-size-value.js`                                                                    |
| Files          | `src/**` of `react/`, except tests and stories                                                                                                          |
| Reported       | `.value` or a destructured `value` on the call, on a variable holding its result, and through `!`, `?.`, `as`, `satisfies`, `??`, `\|\|`, `&&` and `?:` |
| Not reported   | `displayValue`, `number`, `numberFixed`, `value` of any other object                                                                                    |
| Existing reads | Recorded in `react/eslint-suppressions.json` as a [baseline](#glossary) (ADR 0054)                                                                      |

- `numberFixed` is the number part of `value` and is rounded the same way, so code does not make a saved value from it. The rule does not report it.
- The rule follows a result within one file. It does not follow a result that another function returns, that is passed as an argument, that is stored in an object or array, that is received by a rest element, or that is a parameter default, nor a call of the function held under another name.

## Rejected alternatives

- **A `no-restricted-syntax` selector**: it needs no rule module. It is rejected because a selector cannot follow a variable, and ADR 0054 gives no baseline to `no-restricted-*` rules.
- **A typed lint rule**: it can follow a result across functions and files. It is rejected because `react/` lints without type information, and turning it on changes every lint run of the package.
- **Removing `value` from the helper**: no code could read it. It is rejected because `backend.ai-ui` and its consumers read it.

## Consequences

- A new read of `value` in `react/src` fails lint.
- `packages/backend.ai-ui` is not checked.

## Sources

- #11969, 2026-12-29.
- Related: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md) (the baseline for new lint rules).

## Glossary

- **Baseline**: the recorded count of violations per file that ESLint lets pass (ADR 0054).
