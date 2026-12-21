# 0051 — Suspense boundary placed by the caller

> Decision 1절의 **Caller** 항목은 button의 action이 query를 preload하는 modal에 한해 [ADR 0053](0053-preloaded-queries-for-click-opened-modals.ko.md)이 좁힌다. boundary는 여전히 caller가 두지만, click 전에 mount해 두고 modal과 함께 mount하지 않는다.

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- 컴포넌트가 일으키는 [suspension](#용어)은 그 컴포넌트를 쓰는 곳에서 처리한다. 컴포넌트는 자기 출력을 절대 `<Suspense>`로 감싸지 않고, 각 호출하는 쪽이 그 자리에 맞는 fallback으로 [boundary](#용어)를 둔다.
- 컴포넌트 파일은 이것을 우회하지 않는다. 같은 파일에 첫 컴포넌트를 `<Suspense>`로 감싸려고 존재하는 두 번째 컴포넌트, helper, render 함수가 없고, lint selector를 피하려고 return 모양을 바꾸지 않는다.
- `packages/eslint-config-bai/react.js`의 ESLint 제한 `suspenseRootRestriction`이 `react/`와 `packages/backend.ai-ui/`에서 이를 강제한다. 제한이 들어올 때 이미 자기를 감싸던 코드에는 `grandfathered` disable이 붙어 있고, 새 코드는 disable을 추가하지 않는다.

## Context

- **Self-wrapping components**: 제한이 들어올 때 `react/src`의 32곳이 컴포넌트 자기 출력을 `<Suspense>`로 감싸 반환했다(#11528). 대부분은 한 쌍이었다. suspend하는 `FooInner`나 `FooContent`와, 본문 전체가 `<Suspense fallback={…}><FooInner {...props} /></Suspense>`인 export된 `Foo`다. 나머지는 `switch` case 안이나 삼항 연산자 뒤에 boundary를 두었다.
- **What the caller loses**: 호출하는 쪽은 `Foo`가 suspend한다는 것을 알 수 없고, fallback이나 boundary 위치를 고를 수 없으며, 이미 가진 boundary 안에 boundary가 하나 더 생긴다. `Inner` 쌍둥이는 boundary를 두려고만 존재한다.
- **Existing convention**: `.claude/rules/use-bai-card.md`는 이미 카드의 boundary를 `BAICard` 안에 두고, 그 위치는 카드를 렌더링하는 페이지가 정한다. `react/src/routes.tsx`의 route boundary도 페이지가 아니라 route table이 둔다.

## 설계도

```mermaid
flowchart TB
  subgraph rejected["기각: 컴포넌트 파일이 둔다"]
    callerA["호출하는 쪽"] -- "Foo를 렌더링" --> fooA["Foo<br/>루트가 Suspense이거나 같은 파일의 wrapper가 감쌈"]
    fooA -- "Foo의 파일이 고른 fallback" --> innerA["FooInner<br/>suspend"]
  end
  subgraph chosen["선택: 호출하는 쪽이 둔다"]
    callerB["호출하는 쪽<br/>자기 fallback의 Suspense"] -- "Foo를 렌더링" --> fooB["Foo<br/>suspend"]
  end
```

## Decision

### 1. 호출하는 쪽이 boundary를 가진다

- **Component**: suspend하는 컴포넌트는 자기 출력을 그대로 반환한다. 어떤 return 모양으로도 그 출력을 `<Suspense>`로 감싸지 않는다. 일반 return, 화살표 함수 본문, `if`나 `switch` 안의 early return, 삼항 연산자나 `&&`, `React.memo`나 `forwardRef`로 감싼 정의 모두 해당한다.
- **No same-file workaround**: 컴포넌트 파일에는 첫 컴포넌트를 `<Suspense>`로 감싸는 것이 역할인 다른 컴포넌트, helper, render 함수가 없다. `FooInner` / `FooContent` 쌍둥이, `Suspended*` control, `*WithSuspense` export가 그 예다. boundary는 파일을 떠나 호출하는 쪽으로 간다.
- **Caller**: 각 호출 지점은 주변 레이아웃을 유지하는 fallback의 `<Suspense>` 안에서 컴포넌트를 렌더링한다. 아이콘이나 닫힌 모달은 `null`, 카드 본문이나 테이블 셀은 내용 크기의 skeleton이다. 이미 알맞은 fallback을 주는 boundary 안에 있는 호출 지점은 새로 두지 않는다.
- **Lazy modules**: `React.lazy`로 불러오는 모듈은 지연 로드를 유지한다. lazy 컴포넌트를 선언하는 모듈은 boundary 없이 export하고, 그 호출하는 쪽이 감싼다.
- **Partial boundaries**: 컴포넌트는 다른 모듈에서 가져와 렌더링하는 자식 하나를 `<Suspense>`로 감싸 나머지를 보이게 둘 수 있다. 예를 들어 `BAICard` header 아래의 본문이나 테이블 셀 하나다. 그때 컴포넌트는 그 자식을 호출하는 쪽이다.

### 2. lint 제한

| 항목           | 값                                                                                                                                                                                                                                                                                                                                                                            |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Export         | `packages/eslint-config-bai/react.js`의 `suspenseRootRestriction`, `packages/eslint-config-bai/index.js`에서 다시 export                                                                                                                                                                                                                                                      |
| 연결된 곳      | `react/eslint.config.js`와 `packages/backend.ai-ui/eslint.config.js`의 UI source `no-restricted-syntax` block(`src/**`, `iconGlyphRestrictions`도 담는 block). 테스트(`*.test.*`, `__test__/`, `__tests__/`), 스토리(`*.stories.*`), `.storybook/`은 검사하지 않는다. 테스트 wrapper와 story decorator는 받은 `children`을 감싸므로, 호출하는 쪽으로서 boundary를 두는 것이다 |
| 검사하는 함수  | 최상위 `function` 선언(일반, `export`, `export default`), 그리고 최상위 `const` / `export const` 초기값이나 `export default` 값인 함수·화살표 함수 표현식. 직접이든 최대 두 번의 호출 인자로든(`React.memo(…)`, `memo(forwardRef(…))`) 해당한다                                                                                                                               |
| 잡는 것        | 화살표 함수 본문이거나, 본문 최상위나 `if`, `switch`, `try` 안(그 안에 중첩된 함수는 제외)에서 반환되는 `<Suspense>`나 `<React.Suspense>`. 직접이든 `?:`나 `&&` / `\|\|`의 한쪽 가지로든 해당한다. 그리고 `react`에서 다른 이름으로 가져온 `Suspense`                                                                                                                         |
| 보지 못하는 것 | 다른 함수 안에서 정의되거나 callback으로 넘기는 함수, 그리고 반환하는 다른 element 안에 중첩된 `<Suspense>`(이를 감싼 `ErrorBoundary`. ADR 0049는 inline 조각에 boundary를 두지 않는다). 둘 다 Decision 1에 따라 리뷰가 맡는다                                                                                                                                                |

### 3. 제한 이전의 코드

- **Grandfathered disables**: 제한이 들어올 때 잡힌 모든 곳에는 `<Suspense>` 앞 줄에 `// eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)`이 붙어 있다. 코드 자체는 바꾸지 않았다.
- **No new disables**: 새 코드는 이 제한에 대한 disable을 이 이유로든 다른 이유로든 추가하지 않는다.
- **Retiring one**: 다른 이유로 grandfathered 컴포넌트를 건드리는 변경은 그 boundary를 호출하는 쪽으로 옮기고 disable을 지운다.
- **Amended ADRs**: grandfathered 위치 두 곳은 그 자체로 결정이었다. 이 결정은 [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.ko.md) Decision 6 "Own Suspense"(`STokenLoginBoundary`)와 [ADR 0039](0039-posthog-analytics-behind-the-domain-app-config.ko.md) Decision 1 "Mount point"(`ProductAnalyticsGate`)를 고친다. 둘 다 그 component를 다음에 바꿀 때까지 그대로 두고, 그때 다른 grandfathered 위치처럼 boundary를 호출하는 쪽으로 옮긴다.

## 대안과 기각 사유

- **Keep the self-wrapping pair and document it**: 호출하는 쪽에 boundary가 필요 없다. 기각했다. 호출하는 쪽은 여전히 fallback을 고를 수 없고 컴포넌트가 suspend한다는 것도 알 수 없으며, 추가 boundary가 호출하는 쪽의 boundary 안에 남는다.
- **Fix every existing place in the same change**: 트리에 disable이 남지 않는다. 기각했다. boundary 32개를 한 번에 옮기면 한 리뷰에서 여러 화면의 로딩 상태가 바뀐다. 각 boundary는 그 컴포넌트를 다음에 바꿀 때 옮긴다.
- **A custom ESLint rule that follows the wrapped element to a same-file component**: 진짜 wrapper만 잡고 중첩 함수도 볼 수 있다. 지금은 기각했다. `no-restricted-syntax`가 관리할 plugin 없이 트리의 모든 모양을 다루고, 보지 못하는 것은 Decision 2에 적어 두었다.
- **Review-only convention**: lint를 바꾸지 않는다. 기각했다. 이 패턴은 리뷰에서 아무도 막지 못한 채 서른 곳 넘게 퍼졌다.

## Consequences

- 호출 지점을 읽는 사람은 fallback이 보일 수 있는 모든 자리를 본다.
- suspend하는 컴포넌트를 새 자리에서 렌더링해도 그 자리에 맞지 않는 fallback이 따라오지 않는다.
- 그런 컴포넌트의 모든 호출 지점에 boundary가 필요하므로, 컴포넌트를 새 자리에서 렌더링하면 boundary를 하나 더한다.
- grandfathered disable은 각 컴포넌트를 다음에 바꿀 때까지 남는다. 그때까지 그 컴포넌트들은 여전히 자기를 감싼다.

## 출처

- #11528 — 제한을 추가하고 기존 위치를 grandfathered로 둔 이슈.
- `.claude/rules/suspense-boundary-at-caller.md` — 작업 규칙.
- `.claude/rules/use-bai-card.md` — 카드 본문 boundary 관례.
- 2026-12-07 결정.

관련: [ADR 0009](0009-ui-common-as-the-single-entry-point-to-astryx.ko.md) (공유 ESLint config가 그 import 제한도 담는다), [ADR 0022](0022-stoken-login-boundary-for-token-url-entry-points.ko.md)와 [ADR 0039](0039-posthog-analytics-behind-the-domain-app-config.ko.md) (Decision 3이 고친다).

## 용어

| 용어       | 뜻                                                                                                                                                                              |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| boundary   | `<Suspense>` 요소. 그 아래 무엇이든 suspend하는 동안 React는 그 자리에 `fallback`을 렌더링한다.                                                                                 |
| suspension | 컴포넌트가 아직 불러오지 않은 데이터나 코드를 읽을 때(`useLazyLoadQuery`, `React.lazy`, `use`) 일어나는 일. React는 준비될 때까지 가장 가까운 boundary의 fallback을 렌더링한다. |
