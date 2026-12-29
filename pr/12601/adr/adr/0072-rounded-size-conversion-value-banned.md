# 0072 — Rounded `value` of size conversion banned in the host app

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- Code under `react/src` does not read the `value` of a `convertToBinaryUnit` result.
- The ESLint rule `bai/no-rounded-size-value` fails such a read.
- Text shows `displayValue`. Forms and requests use the helpers in `react/src/helper/resourceSlotFormValues.ts`.

## Context

- **Rounded string**: `convertToBinaryUnit` returns `value`, a size string such as `95.37m`, cut to two decimals by default.
- **Changed sizes**: a form filled with `value`, or a request built from it, saves a size that differs from the one the user entered or the manager stored (#11969).
- **Same name**: many other objects have a `value` property, so a search by name cannot tell them apart.

## Diagram

```mermaid
flowchart LR
  result["convertToBinaryUnit result"] -- "displayValue" --> text["Text on screen"]
  result -- "number, numberFixed" --> compute["Calculation and input number"]
  result -- "value: lint error" --> blocked["bai/no-rounded-size-value"]
```

## Decision

| Item           | Value                                                                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule           | `bai/no-rounded-size-value` in `packages/eslint-config-bai/no-rounded-size-value.js`                                                                    |
| Files          | `src/**` of `react/`, except tests and stories                                                                                                          |
| Reported       | `.value` or a destructured `value` on the call, on a variable holding its result, and through `!`, `?.`, `as`, `satisfies`, `??`, `\|\|`, `&&` and `?:` |
| Not reported   | `displayValue`, `number`, `numberFixed`, `value` of any other object                                                                                    |
| Existing reads | Recorded in `react/eslint-suppressions.json` (ADR 0054)                                                                                                 |

- The rule follows a result within one file. A result returned by another function or passed as an argument is not followed.

## Rejected alternatives

- **A `no-restricted-syntax` selector**: a selector cannot follow a variable, and ADR 0054 gives no baseline to `no-restricted-*` rules.
- **A typed lint rule**: the workspace lints without type information, and turning it on changes every lint run.
- **Removing `value` from the helper**: `backend.ai-ui` and its consumers read it.

## Consequences

- A new read of `value` in `react/src` fails lint.
- `packages/backend.ai-ui` is not checked.

## Sources

- Issue #11969.
- ADR 0054, the baseline for new lint rules.

## Glossary

- **Baseline**: the recorded count of violations per file that ESLint lets pass (ADR 0054).
