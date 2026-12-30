# 0076 — Relay message in `onError` banned from `message.error`

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- An `onError` function does not pass the `message` of its first argument to `message.error`.
- The ESLint rule `bai/no-raw-on-error-message` fails such a call.
- The function shows `getErrorMessage(error)` of `useErrorMessageResolver` from `backend.ai-ui`.

## Context

- **Relay message**: a mutation passes `onError` an `Error` whose `message` is a sentence Relay wrote about the failed request. The server's reason is in the failed response, which `getErrorMessage` reads.
- **Repeated mistake**: screens showed `error.message` in `onError`, so users did not see why the request failed (#11969).
- **No check**: a type check accepts `error.message` because it is a string.

## Diagram

```mermaid
flowchart LR
  onError["onError function"] -- "getErrorMessage(error)" --> toast["message.error"]
  onError -- "error.message: lint error" --> blocked["bai/no-raw-on-error-message"]
  onError -- "error.message" --> logger["logger.error"]
```

## Decision

| Item           | Value                                                                                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rule           | `bai/no-raw-on-error-message` in `packages/eslint-config-bai/no-raw-on-error-message.js`                                                                  |
| Files          | `src/**` of `react/` and `packages/backend.ai-ui/`, except tests and stories                                                                              |
| `onError`      | A function written on an `onError` property, or a function of the same file that an `onError` property names                                              |
| Sink           | The arguments of `message.error` and `app.message.error`                                                                                                  |
| Reported       | `message` of the first parameter, also destructured, held in a variable, or behind `??`, `\|\|`, `?:`, `+`, a template literal, `t()`, an object and `as` |
| Not reported   | `getErrorMessage(error)`, a `message` read only in a condition, `logger.error(error.message)`, `message` of another variable                              |
| Existing sites | Recorded in `react/eslint-suppressions.json` and `packages/backend.ai-ui/eslint-suppressions.json` as a [baseline](#glossary) (ADR 0054)                  |

The rule does not report these shapes:

- A `message` shown in `catch`, `.catch()`, `onCompleted` or any function other than `onError`.
- A `message` passed to another function that shows it, or shown by a call other than `message.error`.
- An `onError` function that is imported, returned by a call such as `useCallback`, called by the function on the property, or written as a JSX attribute.
- A `message` that a string method or `String()` changes, or that a later assignment puts in a variable.

## Rejected alternatives

- **A `no-restricted-syntax` selector**: it needs no rule module. It is rejected because a selector cannot tell the `message` of the `onError` argument from another `message`, and ADR 0054 gives no baseline to `no-restricted-*` rules.
- **A typed lint rule**: it can follow a function across files. It is rejected because both packages lint without type information, and turning it on changes every lint run.
- **Reporting every `error.message` passed to `message.error`**: it catches `catch` blocks too. It is rejected because the `errors[].message` of `onCompleted` is the server's reason.

## Consequences

- A new `message.error(error.message)` in `onError` fails lint in `react/` and `packages/backend.ai-ui/`.
- A passing lint does not show that every failure message is the server's reason, because the shapes above are not reported.

## Sources

- #11969, 2026-12-30.
- Related: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md) (the baseline for new lint rules).

## Glossary

- **Baseline**: the recorded count of violations per file that ESLint lets pass (ADR 0054).
