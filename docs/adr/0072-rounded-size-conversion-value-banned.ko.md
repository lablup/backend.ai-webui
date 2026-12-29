# 0072 — Rounded `value` of size conversion banned in the host app

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `react/src`의 코드는 `convertToBinaryUnit` 결과의 `value`를 읽지 않는다.
- ESLint 규칙 `bai/no-rounded-size-value`가 그런 읽기를 실패시킨다.
- 글은 `displayValue`로 보인다. form과 요청은 `react/src/helper/resourceSlotFormValues.ts`의 helper를 쓴다.

## Context

- **잘린 문자열**: `convertToBinaryUnit`은 `95.37m` 같은 크기 문자열인 `value`를 돌려주며, 기본으로 소수 둘째 자리에서 자른다.
- **바뀌는 크기**: `value`로 채운 form이나 `value`로 만든 요청은 사용자가 입력했거나 manager가 저장한 것과 다른 크기를 저장한다(#11969).
- **같은 이름**: 다른 객체도 `value` 속성을 많이 가지므로 이름 검색으로는 구별하지 못한다.

## 설계도

```mermaid
flowchart LR
  result["convertToBinaryUnit 결과"] -- "displayValue" --> text["화면의 글"]
  result -- "number, numberFixed" --> compute["계산과 입력 숫자"]
  result -- "value: lint 에러" --> blocked["bai/no-rounded-size-value"]
```

## Decision

| 항목          | 값                                                                                                                                     |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 규칙          | `packages/eslint-config-bai/no-rounded-size-value.js`의 `bai/no-rounded-size-value`                                                    |
| 파일          | `react/`의 `src/**`. 테스트와 story는 제외한다                                                                                         |
| 보고          | 호출, 결과를 담은 변수에 대한 `.value`와 구조 분해한 `value`. `!`, `?.`, `as`, `satisfies`, `??`, `\|\|`, `&&`, `?:`를 거쳐도 보고한다 |
| 보고하지 않음 | `displayValue`, `number`, `numberFixed`, 다른 객체의 `value`                                                                           |
| 기존 읽기     | `react/eslint-suppressions.json`에 기록한다(ADR 0054)                                                                                  |

- 규칙은 한 파일 안에서 결과를 따라간다. 다른 함수가 돌려주거나 인자로 넘긴 결과는 따라가지 않는다.

## 대안과 기각 사유

- **`no-restricted-syntax` selector**: selector는 변수를 따라가지 못하고, ADR 0054는 `no-restricted-*` 규칙에 baseline을 주지 않는다.
- **type 정보를 쓰는 lint 규칙**: workspace는 type 정보 없이 lint하며, 켜면 모든 lint 실행이 달라진다.
- **helper에서 `value` 제거**: `backend.ai-ui`와 그 사용처가 읽는다.

## Consequences

- `react/src`에서 `value`를 새로 읽으면 lint가 실패한다.
- `packages/backend.ai-ui`는 검사하지 않는다.

## 출처

- Issue #11969.
- 새 lint 규칙의 baseline을 정한 ADR 0054.

## 용어

- **baseline**: ESLint가 통과시키는, 파일별로 기록한 위반 수(ADR 0054).
