# 0047 — Suspense boundary placed by the caller

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- 컴포넌트는 자기 출력 전체를 `<Suspense>`로 감싸지 않는다. suspend하는 컴포넌트 자체를 export하고, 호출하는 쪽이 렌더링하는 자리에 맞는 fallback으로 [boundary](#용어)를 둔다.
- 컴포넌트는 카드 본문, 테이블 셀, 섹션처럼 렌더링하는 것의 일부를 `<Suspense>`로 감싸 나머지를 화면에 남겨 둘 수 있다.
- `packages/eslint-config-bai/react.js`의 ESLint 제한 `suspenseRootRestriction`이 `react/`와 `packages/backend.ai-ui/`에서 이를 강제한다.

## Context

- **Self-wrapping components**: 일부 컴포넌트는 한 쌍으로 작성되어 있었다. suspend하는 `FooInner`나 `FooContent`와, 본문 전체가 `<Suspense fallback={…}><FooInner {...props} /></Suspense>`인 export된 `Foo`다. `react/src`의 최상위 컴포넌트 17개가 이 모양이었다(#11528).
- **What the caller loses**: 호출하는 쪽은 `Foo`가 suspend한다는 것을 알 수 없다. fallback도, boundary의 위치도 고를 수 없고, 이미 가진 boundary 안에 두 번째 boundary가 생긴다. `Inner` 쌍둥이는 boundary를 두려고만 존재한다.
- **Existing convention**: `.claude/rules/use-bai-card.md`는 이미 카드의 boundary를 `BAICard` 안에 두고, 그 위치는 카드를 렌더링하는 페이지가 정한다. `react/src/routes.tsx`의 route boundary도 페이지가 아니라 route table이 둔다.

## 설계도

```mermaid
flowchart TB
  subgraph before["이전: 컴포넌트가 둔다"]
    callerA["호출하는 쪽"] -- "Foo를 렌더링" --> fooA["Foo<br/>루트가 Suspense"]
    fooA -- "Foo가 고른 fallback" --> innerA["FooInner<br/>suspend"]
  end
  subgraph after["이후: 호출하는 쪽이 둔다"]
    callerB["호출하는 쪽<br/>자기 fallback의 Suspense"] -- "Foo를 렌더링" --> fooB["Foo<br/>suspend"]
  end
```

## Decision

### 1. 호출하는 쪽이 boundary를 가진다

- **Component**: suspend하는 컴포넌트는 자기 출력을 그대로 반환한다. 루트 요소는 `<Suspense>`가 아니고, boundary 안에 들어가려고만 존재하는 `Inner`나 `Content` 쌍둥이도 없다.
- **Caller**: 각 호출 지점은 주변 레이아웃을 유지하는 fallback의 `<Suspense>` 안에서 컴포넌트를 렌더링한다. 아이콘이나 닫힌 모달은 `null`, 카드 본문이나 테이블 셀은 내용 크기의 skeleton이다. 이미 알맞은 fallback을 주는 boundary 안에 있는 호출 지점은 새로 두지 않는다.
- **Lazy modules**: `React.lazy`로 불러오는 모듈은 지연 로드를 유지한다. lazy 모듈을 렌더링하는 컴포넌트는 그것을 `<Suspense>`로 감싸지 않고, 그 컴포넌트를 호출하는 쪽이 감싼다.
- **Partial boundaries**: 컴포넌트는 나머지를 보이게 두려고 출력의 일부를 `<Suspense>`로 감쌀 수 있다. 예를 들어 `BAICard` header 아래의 본문이다. 이 결정은 출력 전체를 감싸는 boundary만 제한한다.
- **Caller-side roots**: 다른 모듈의 suspend하는 컴포넌트를 호출하는 쪽이면서 그 외에는 아무것도 렌더링하지 않는 컴포넌트는 그 boundary를 루트에 둔다. `react/src/routes.tsx`에서 `STokenLoginBoundary`를 감싸는 `STokenGuard`, 그리고 `packages/backend.ai-ui/.storybook/decorators.tsx`의 Storybook harness다. 이런 컴포넌트는 그 줄에서 `eslint-disable-next-line no-restricted-syntax -- <reason>`으로 제한을 끈다. selector가 놓치도록 return 모양을 바꾸는 것은 허용하지 않는다.

### 2. lint 제한

| 항목         | 값                                                                                                                                                                                                                         |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Export       | `packages/eslint-config-bai/react.js`의 `suspenseRootRestriction`, `packages/eslint-config-bai/index.js`에서 다시 export                                                                                                   |
| 연결된 곳    | 공유 `react` config의 `no-restricted-syntax` 목록(그래서 `packages/backend.ai-ui/eslint.config.js`가 물려받는다)과, 자기 `no-restricted-syntax` 목록이 공유 목록을 대신하는 `react/eslint.config.js`                       |
| 잡는 것      | 본문이 `<Suspense>`이거나 block 본문이 `<Suspense>`를 바로 반환하는 최상위 화살표 함수(`const`, `export const`), 그리고 block 본문이 `<Suspense>`를 바로 반환하는 최상위 `function` 선언(일반, `export`, `export default`) |
| 잡지 않는 것 | `if`나 조건식 안의 return, `React.memo`나 `forwardRef`로 감싼 정의, render callback, 중첩 함수                                                                                                                             |

selector는 무엇을 감싸는지가 아니라 루트 요소를 본다. 그래서 어떤 이유로든 `<Suspense>`를 반환하는 최상위 컴포넌트는 잡힌다.

## 대안과 기각 사유

- **Keep the self-wrapping pair and document it**: 호출하는 쪽에 boundary가 필요 없다. 기각했다. 호출하는 쪽은 여전히 fallback을 고를 수 없고 컴포넌트가 suspend한다는 것도 알 수 없으며, 추가 boundary가 호출하는 쪽의 boundary 안에 남는다.
- **A custom ESLint rule that follows the wrapped element to a same-file component**: 진짜 wrapper만 잡고 조건부 return까지 다룰 수 있다. 지금은 기각했다. `no-restricted-syntax`가 관리할 plugin 없이 트리의 모든 경우를 잡고, 놓치는 경우는 Decision 2에 적어 두었다.
- **Review-only convention**: lint를 바꾸지 않는다. 기각했다. 이 패턴은 리뷰에서 아무도 알아채지 못한 채 17개 컴포넌트로 퍼졌다.

## Consequences

- 호출 지점을 읽는 사람은 fallback이 보일 수 있는 모든 자리를 본다.
- suspend하는 컴포넌트를 새 자리에서 렌더링해도 그 자리에 맞지 않는 fallback이 따라오지 않는다.
- 그런 컴포넌트의 모든 호출 지점에 boundary가 필요하므로, 컴포넌트를 새 호출 지점으로 옮기면 boundary를 하나 더한다.
- 이 제한은 조건부 return과 `React.memo`나 `forwardRef` 정의를 놓친다. 그런 경우는 리뷰가 맡는다.

## 출처

- #11528 — self-wrapping 컴포넌트 17개를 없애고 제한을 추가한 이슈.
- `.claude/rules/use-bai-card.md` — 카드 본문 boundary 관례.
- 2026-12-02 결정.

관련: [ADR 0009](0009-ui-common-as-the-single-entry-point-to-astryx.ko.md) (공유 ESLint config가 그 import 제한도 담는다).

## 용어

| 용어     | 뜻                                                                                                                                                                       |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| boundary | `<Suspense>` 요소. 그 아래 무엇이든 suspend하는 동안 React는 그 자리에 `fallback`을 렌더링한다.                                                                          |
| suspend  | 컴포넌트가 아직 불러오지 않은 데이터나 코드를 읽을 때(`useLazyLoadQuery`, `React.lazy`, `use`) suspend한다. 그러면 React는 가장 가까운 boundary의 fallback을 렌더링한다. |
