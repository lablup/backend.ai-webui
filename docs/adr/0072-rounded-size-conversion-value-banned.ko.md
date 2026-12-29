# 0072 — Rounded `value` of size conversion banned in the host app

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `react/src`의 코드는 `convertToBinaryUnit` 결과의 `value`를 읽지 않는다.
- ESLint 규칙 `bai/no-rounded-size-value`가 그런 읽기를 실패시킨다.
- 글은 `displayValue`로 보인다. form과 요청은 `react/src/helper/resourceSlotFormValues.ts`의 helper를 쓴다.

## Context

- **Rounded string**: `convertToBinaryUnit`은 `95.37m` 같은 크기 문자열인 `value`를 돌려주며, 기본으로 소수 둘째 자리에서 반올림하므로 입력보다 작거나 클 수 있다.
- **Changed sizes**: `value`로 채운 form이나 `value`로 만든 요청은 사용자가 입력했거나 manager가 저장한 것과 다른 크기를 저장한다(#11969).
- **Same name**: 다른 객체도 `value` 속성을 많이 가지므로 이름 검색으로는 구별하지 못한다.

## 설계도

```mermaid
flowchart LR
  result["convertToBinaryUnit 결과"] -- "displayValue" --> text["화면의 글"]
  result -- "number" --> compute["계산"]
  result -- "numberFixed: 반올림, 보고하지 않음" --> shown["placeholder처럼 보이기만 하는 숫자"]
  result -- "value: lint 에러" --> blocked["bai/no-rounded-size-value"]
```

## Decision

| 항목           | 값                                                                                                                                     |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Rule           | `packages/eslint-config-bai/no-rounded-size-value.js`의 `bai/no-rounded-size-value`                                                    |
| Files          | `react/`의 `src/**`. 테스트와 story는 제외한다                                                                                         |
| Reported       | 호출, 결과를 담은 변수에 대한 `.value`와 구조 분해한 `value`. `!`, `?.`, `as`, `satisfies`, `??`, `\|\|`, `&&`, `?:`를 거쳐도 보고한다 |
| Not reported   | `displayValue`, `number`, `numberFixed`, 다른 객체의 `value`                                                                           |
| Existing reads | `react/eslint-suppressions.json`에 [baseline](#용어)으로 기록한다(ADR 0054)                                                            |

- `numberFixed`는 `value`의 숫자 부분이고 같은 방식으로 반올림되므로, 코드는 저장할 값을 `numberFixed`로 만들지 않는다. 규칙은 `numberFixed`를 보고하지 않는다.
- 규칙은 한 파일 안에서 결과를 따라간다. 다른 함수가 돌려준 결과, 인자로 넘긴 결과, 객체나 배열에 담은 결과, rest로 받은 결과, 매개변수 기본값인 결과는 따라가지 않으며, 함수를 다른 이름에 담아 한 호출도 따라가지 않는다.

## 대안과 기각 사유

- **A `no-restricted-syntax` selector**: rule module이 필요 없다. selector는 변수를 따라가지 못하고 ADR 0054는 `no-restricted-*` 규칙에 baseline을 주지 않으므로 기각한다.
- **A typed lint rule**: 함수와 파일을 넘어 결과를 따라갈 수 있다. `react/`는 type 정보 없이 lint하고 켜면 package의 모든 lint 실행이 달라지므로 기각한다.
- **Removing `value` from the helper**: 어떤 코드도 `value`를 읽을 수 없게 된다. `backend.ai-ui`와 그 사용처가 읽고 있으므로 기각한다.

## Consequences

- `react/src`에서 `value`를 새로 읽으면 lint가 실패한다.
- `packages/backend.ai-ui`는 검사하지 않는다.

## 출처

- #11969, 2026-12-29.
- 관련: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md)(새 lint 규칙의 baseline).

## 용어

- **Baseline**: baseline은 ESLint가 통과시키는, 파일별로 기록한 위반 수다(ADR 0054).
