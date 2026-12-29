# 0076 — Relay message in `onError` banned from `message.error`

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `onError` 함수는 첫 번째 인자의 `message`를 `message.error`에 넘기지 않는다.
- ESLint 규칙 `bai/no-raw-on-error-message`가 그런 호출을 실패시킨다.
- 함수는 `backend.ai-ui`의 `useErrorMessageResolver`가 주는 `getErrorMessage(error)`를 보인다.

## Context

- **Relay message**: mutation은 `onError`에 `Error`를 넘기며, 그 `message`는 Relay가 실패한 요청에 대해 쓴 문장이다. 서버의 실패 이유는 실패한 response에 있고 `getErrorMessage`가 그것을 읽는다.
- **Repeated mistake**: 화면들이 `onError`에서 `error.message`를 보여서 사용자는 요청이 실패한 이유를 보지 못했다(#11969).
- **No check**: `error.message`는 문자열이므로 type 검사는 통과시킨다.

## 설계도

```mermaid
flowchart LR
  onError["onError 함수"] -- "getErrorMessage(error)" --> toast["message.error"]
  onError -- "error.message: lint 에러" --> blocked["bai/no-raw-on-error-message"]
  onError -- "error.message" --> logger["logger.error"]
```

## Decision

| 항목           | 값                                                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Rule           | `packages/eslint-config-bai/no-raw-on-error-message.js`의 `bai/no-raw-on-error-message`                                                    |
| Files          | `react/`와 `packages/backend.ai-ui/`의 `src/**`. 테스트와 story는 제외한다                                                                 |
| `onError`      | `onError` 속성에 직접 쓴 함수, 또는 `onError` 속성이 이름으로 가리키는 같은 파일의 함수                                                    |
| Sink           | `message.error`와 `app.message.error`의 인자                                                                                               |
| Reported       | 첫 번째 매개변수의 `message`. 구조 분해하거나 변수에 담거나 `??`, `\|\|`, `?:`, `+`, template literal, `t()`, 객체, `as`를 거쳐도 보고한다 |
| Not reported   | `getErrorMessage(error)`, 조건에서만 읽는 `message`, `logger.error(error.message)`, 다른 변수의 `message`                                  |
| Existing sites | `react/eslint-suppressions.json`과 `packages/backend.ai-ui/eslint-suppressions.json`에 [baseline](#용어)으로 기록한다(ADR 0054)            |

규칙은 다음 모양을 보고하지 않는다.

- `catch`, `.catch()`, `onCompleted`처럼 `onError`가 아닌 함수에서 보이는 `message`.
- 화면에 보이는 다른 함수에 넘긴 `message`, `message.error`가 아닌 호출로 보이는 `message`.
- import한 `onError` 함수, `useCallback` 같은 호출이 돌려준 함수, 속성의 함수가 호출하는 함수, JSX attribute로 쓴 함수.
- 문자열 method나 `String()`이 바꾼 `message`, 나중의 대입으로 변수에 담은 `message`.

## 대안과 기각 사유

- **A `no-restricted-syntax` selector**: rule module이 필요 없다. selector는 `onError` 인자의 `message`를 다른 `message`와 구별하지 못하고 ADR 0054는 `no-restricted-*` 규칙에 baseline을 주지 않으므로 기각한다.
- **A typed lint rule**: 파일을 넘어 함수를 따라갈 수 있다. 두 package는 type 정보 없이 lint하고 켜면 모든 lint 실행이 달라지므로 기각한다.
- **Reporting every `error.message` passed to `message.error`**: `catch` block도 잡는다. `onCompleted`의 `errors[].message`는 서버의 실패 이유이므로 기각한다.

## Consequences

- `react/`와 `packages/backend.ai-ui/`의 `onError`에 `message.error(error.message)`를 새로 쓰면 lint가 실패한다.
- 위의 모양은 보고하지 않으므로, lint 통과가 모든 실패 문구가 서버의 실패 이유라는 뜻은 아니다.

## 출처

- #11969, 2026-12-30.
- 관련: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md)(새 lint 규칙의 baseline).

## 용어

- **Baseline**: baseline은 ESLint가 통과시키는, 파일별로 기록한 위반 수다(ADR 0054).
