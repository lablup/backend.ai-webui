# 0068 — Lint rule for manual button loading state

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- async 작업을 실행하는 버튼은 [pending handler prop](#용어)으로 loading 상태를 보여 준다. `BAIButton`은 `action`, Astryx `Button`과 `IconButton`은 `clickAction`, `BAIModal`과 `BAIDeleteConfirmModal`은 `onOk`가 반환하는 promise다.
- `packages/eslint-config-bai/plugin.js`의 custom ESLint 규칙 `bai/no-manual-button-loading`은 그 버튼 자신의 handler만 추적하는 `useState` 또는 `useTransition` flag에 묶인 loading prop을 보고한다. `react/eslint.config.js`와 `packages/backend.ai-ui/eslint.config.js`가 이 규칙을 `error`로 켠다.
- 규칙은 pending handler prop이 대신할 수 있는 flag만 보고한다. 다른 코드가 읽거나 설정하는 flag, 다른 행의 버튼까지 잠그는 flag, timer나 listener가 해제하는 flag는 보고하지 않는다.
- 규칙을 켜는 PR이 보고된 17곳을 모두 바꾸므로, 두 [baseline](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md#용어) 어디에도 이 규칙의 항목이 없다. `eslint-disable-next-line bai/no-manual-button-loading -- <reason>` 주석은 계속 허용한다.

## Context

- **Guide without a check**: `.github/instructions/react.instructions.md`는 버튼의 async 작업을 `action`으로 보내라고 하지만, 이를 검사하는 lint 규칙은 없었다(#11949).
- **Pending state in the components**: Astryx `Button`은 `clickAction`을 transition 안에서 실행하고, promise가 끝날 때까지 spinner를 보여 주며 두 번째 클릭을 무시한다. `BAIButton`은 `action`을 여기에 넘긴다. `BAIModal`은 `onOk`를 같은 prop으로 실행하고, promise가 끝날 때까지 닫기도 막는다.
- **Flags with another job**: refetch transition은 table과 함께 쓰는 경우가 많고, flag가 form을 disable하거나 label을 바꾸기도 하며, effect나 ref handle, confirm dialog가 flag를 설정하기도 한다. flag 하나가 table 모든 행의 버튼을 잠그기도 하고, handler가 반환하고 한참 뒤에 timer나 event가 flag를 해제하기도 한다. pending handler prop은 이런 flag를 대신할 수 없다.
- **Closable modals**: action이 도는 동안에도 닫을 수 있어야 하는 modal은 `onOk`에서 promise를 반환하지 않고 `okButtonProps.loading`을 설정한다. 이 prop은 닫기를 막지 않는다.

## 설계도

```mermaid
flowchart TD
  prop["버튼 또는 modal의 loading prop"] --> bound{"local useState 또는 useTransition flag에 묶였는가?"}
  bound -- "아니오" --> pass["보고하지 않음"]
  bound -- "예" --> reads{"모든 읽기가 그 element의 loading, disabled, icon prop 안에 있는가?"}
  reads -- "아니오" --> pass
  reads -- "예" --> once{"component가 element를 행마다가 아니라 한 번만 render하는가?"}
  once -- "아니오" --> pass
  once -- "예" --> sets{"setter의 모든 사용이 그 element 자신의 handler에서 실행되고, 그중 하나가 flag를 해제하는가?"}
  sets -- "아니오" --> pass
  sets -- "예" --> report["bai/no-manual-button-loading이 prop을 보고"]
```

## Decision

### 1. What the rule reports

규칙은 다음 element를 이름으로 검사한다.

| Element                             | Loading prop           | Handler                            | flag를 함께 읽어도 되는 prop     |
| ----------------------------------- | ---------------------- | ---------------------------------- | -------------------------------- |
| `BAIButton`, `Button`, `IconButton` | `loading`, `isLoading` | `onClick`, `action`, `clickAction` | `disabled`, `isDisabled`, `icon` |
| `BAIModal`, `BAIDeleteConfirmModal` | `confirmLoading`       | `onOk`                             | `okButtonProps`                  |

다음이 모두 성립하면 loading prop을 보고한다.

1. 값이 identifier이거나 `||`의 피연산자이고, 같은 component의 `const [flag, setter] = useState(…)` 또는 `useTransition()`의 첫 번째 원소를 가리킨다.
2. flag를 읽는 모든 곳이 그 element 하나의 loading prop이나 표에 적힌 다른 prop 안에 있다.
3. element와 flag를 가진 component 사이에, element를 두 번 이상 render할 수 있는 함수가 없다. `.map` callback이나 table column의 `render`는 두 번 이상 render할 수 있다. `Form.Item`과 `BAIFormItem`의 함수 child만 한 번 render한다고 본다.
4. setter의 모든 사용이 그 element의 handler에서 실행된다. handler prop 안이거나, 그 handler만 쓰는 local function 안이다.
5. `useState` setter의 사용 중 적어도 하나가 flag를 해제한다. falsy literal이나 `undefined`를 넘기거나 인자 없이 부르는 호출이다. transition은 자신의 flag를 스스로 해제한다.

- **Callbacks**: handler 안의 callback은 `.then`, `.catch`, `.finally`나 같은 hook의 `startTransition`에 넘길 때만 handler의 일부로 본다. `setTimeout`, `addEventListener`, `.subscribe` 같은 다른 곳에 넘기거나, property에 대입하거나, `modal.confirm({ onOk })`처럼 object에 담은 callback은 handler가 끝난 뒤에 실행될 수 있으므로 규칙은 그 flag를 보고하지 않는다.
- **`okButtonProps.loading`**: 규칙은 이를 보고하지 않는다. action이 도는 동안 modal을 닫을 수 있게 두는 방법이기 때문이다.

### 2. What the code does instead

- **Button**: handler를 `action` 또는 `clickAction`으로 옮겨 promise를 반환하거나 await하게 하고, flag를 지운다.
- **Modal**: `onOk`가 promise를 반환하고 flag를 지운다.
- **State before the first `await`**: handler는 transition 안에서 실행되므로, 첫 `await` 전에 호출한 `setState`는 promise가 끝날 때까지 화면에 나타나지 않는다. 그런 갱신이 화면에 보여야 하는 handler는 flag를 유지한다.

### 3. Packages, baseline and exceptions

- **React and BUI configs**: `react/eslint.config.js`와 `packages/backend.ai-ui/eslint.config.js`가 `bai/no-manual-memoization` 옆에서 이 규칙을 `error`로 설정한다. `packages/eslint-config-bai`는 이 규칙을 켜지 않는다.
- **No baseline entry**: 규칙은 `react/`에서 14곳, `packages/backend.ai-ui/`에서 3곳을 찾았고, 같은 PR이 이를 모두 바꿨다.
- **Exception**: 규칙이 보고하지만 flag를 유지해야 하는 곳에는 `// eslint-disable-next-line bai/no-manual-button-loading -- <reason>`을 단다. reviewer가 이유를 읽는다. 성공하면 page가 다른 곳으로 이동해서 요청이 실패할 때만 해제하는 flag가 그런 곳이다. 규칙은 해제하는 호출이 있다는 것만 보고, 그 호출을 거치지 않는 경로가 있다는 것은 보지 못한다.
- **Tests**: `scripts/eslint-plugin-bai-button-loading.test.ts`가 보고하는 형태와 보고하지 않는 형태에 ESLint의 `RuleTester`를 실행한다.

## 대안과 기각 사유

- **Every local loading flag on a button**: `no-restricted-syntax` selector 하나로 loading prop의 모든 identifier를 보고할 수 있다. 기각했다. mutation의 `isInFlight`나 함께 쓰는 refetch transition을 대신할 수 있는 flag와 구분하지 못하기 때문이다.
- **Conversion without a rule**: #11949는 규칙이 시끄러우면 빼도 된다고 한다. 기각했다. 보고된 17곳이 모두 바꿀 수 있는 곳이었기 때문이다.
- **Reports on `onCompleted` and `onError` callbacks**: mutation의 callback object에서 지우는 flag는 mutation 자체의 in-flight flag를 복사한 경우가 많다. 기각했다. 규칙이 이런 callback을 dialog나 notification이 나중에 실행하는 callback과 구분해야 하기 때문이다.

## Consequences

- **New flags**: `react/`나 `packages/backend.ai-ui/`에 보고 대상 형태의 새 flag가 생기면 lint-staged, `verify.sh`, CI에서 실패한다.
- **Missed flags**: 규칙은 두 버튼이 함께 쓰는 flag, prop으로 넘긴 flag, object callback에서 설정하는 flag, 버튼을 한 번만 render하는 render 함수 안에 있는 버튼의 flag를 보고하지 않는다. 이런 flag는 review가 확인한다.
- **Spinner delay**: Astryx는 pending handler의 spinner를 짧은 지연 뒤에 보여 주므로, 바로 끝나는 action은 spinner를 보여 주지 않는다.

## 출처

- #11949 — 규칙을 추가하는 이슈.
- #11774 — `BAIModal`의 pending OK 버튼.
- #11852 — 이 규칙을 목록에 올린 구조 검토.
- `.github/instructions/react.instructions.md` — async action 작업 규칙.
- 2026-12-24 결정.

관련: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md)(새 규칙의 baseline), [ADR 0053](0053-preloaded-queries-for-click-opened-modals.ko.md)(modal을 여는 버튼 action), [ADR 0060](0060-lint-rule-for-manual-memoization-hooks.ko.md)(같은 plugin의 다른 규칙).

## 용어

| 용어                 | 뜻                                                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BUI                  | `packages/backend.ai-ui/`에 있는 component package `backend.ai-ui`다.                                                                                               |
| Pending handler prop | 반환한 promise가 끝날 때까지 버튼을 loading 상태로 두는 handler prop이다. `BAIButton`의 `action`, Astryx 버튼의 `clickAction`, `BAIModal`의 `onOk`가 여기에 속한다. |
