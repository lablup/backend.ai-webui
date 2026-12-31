# 0061 — React Compiler in infer mode

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- [React Compiler](#용어)는 `react/`와 `packages/backend.ai-ui/`의 Vite·Vitest config에서 기본 옵션 `react({ compiler: true })`로 돈다. 기본 [compilation mode](#용어)는 `infer`이고, 이 mode는 이름이 component나 hook 모양이고 JSX를 렌더하거나 hook을 호출하는 최상위 함수를 모두 compile한다.
- `react/`, `packages/backend.ai-ui/`, `packages/backend.ai-graphql-devtools/`의 소스에는 `'use memo'` directive가 없다.
- compile하면 동작이 달라지는 component는 `'use no memo'`와 한 줄 이유로 시작한다. 세 가지 원인과 directive를 단 component는 Decision 3에 있다.
- Decision 4의 작업 규칙 문서들은 `'use memo'` 요구 대신 infer mode 규칙을 적는다.

## Context

- **Annotation mode**: #4404(FR-1557) 이후 config는 `compilationMode: 'annotation'`을 넘겼고, compiler는 본문이 `'use memo'`로 시작하는 함수만 compile했다. React 문서는 `annotation`을 점진적 도입용 mode로, `infer`를 기본 mode로 소개한다.
- **Unchecked directive**: 작업 규칙은 모든 component와 hook 본문에 `'use memo'`를 요구했지만 아무것도 이를 검사하지 않았다. 전환 전에 `react/`와 `packages/backend.ai-ui/`의 파일 314개에서 최상위 함수 363개가 directive 없이 compile되지 않았다.
- **Manual memoization**: ADR 0060은 `useMemo`와 `useCallback`을 금지한다. #12066이 기존 사용처를 일반 값으로 바꿨고, disable 주석과 함께 남긴 몇 곳만 예외다(ADR 0060, 5절). 그래서 compiler가 건너뛰는 component에는 그 몇 곳 말고는 memoization이 없다.

## 설계도

```mermaid
flowchart LR
  subgraph before["Annotation mode, 전환 전"]
    a1["Component 또는 hook"] -- "'use memo'로 시작하는 본문" --> k1["React Compiler"]
    a1 -- "directive가 없는 본문" --> p1["compile되지 않은 출력"]
    k1 -- "memoize된 코드" --> m1["compile된 출력"]
  end
  subgraph after["Infer mode, 전환 후"]
    b1["최상위 component 또는 hook"] -- "모든 본문" --> k2["React Compiler"]
    b1 -- "'use no memo'로 시작하는 본문" --> p2["compile되지 않은 출력"]
    k2 -- "memoize된 코드" --> m2["compile된 출력"]
  end
```

## Decision

### 1. Compiler options

| 파일                                               | plugin 호출                 |
| -------------------------------------------------- | --------------------------- |
| `react/vite.config.ts`                             | `react({ compiler: true })` |
| `react/vitest.config.ts`                           | `react({ compiler: true })` |
| `packages/backend.ai-ui/vite.config.ts`            | `react({ compiler: true })` |
| `packages/backend.ai-ui/vitest.config.ts`          | `react({ compiler: true })` |
| `packages/backend.ai-ui/.storybook/vite.config.ts` | `react({ compiler: true })` |

- **Default options**: `@vitejs/plugin-react`는 `compiler: true`를 빈 옵션 객체로 바꾸고, compiler의 기본 `compilationMode`는 `infer`다. 어느 config도 mode를 적지 않는다.
- **Fatal diagnostics**: compiler가 fatal diagnostic을 내면 plugin이 transform을 실패시키므로, `vite build`와 Vitest 실행이 함께 실패한다.
- **Devtools package**: `packages/backend.ai-graphql-devtools`에는 자기 config가 없다. 이 package의 `vite-plugin.mjs`가 `src/Panel.tsx`를 `react/`의 dev server로 내보내므로, 그 파일도 같은 plugin 호출을 거친다.

### 2. No `'use memo'` directive

- **Directive**: 소스는 `'use memo'` directive를 쓰지 않는다.
- **New code**: 새 component나 hook은 이름 있는 최상위 함수로 쓰고, compiler가 그것을 고른다.
- **Functions infer skips**: compiler는 이름 없는 inline component, factory 안에 정의된 hook, `use` 말고 다른 hook을 호출하지 않는 hook을 고르지 않는다. 아래 여섯 함수는 compile되지 않은 채 남고, 아무도 바꾸지 않는다.

| 함수                             | 파일                                                                                              | infer가 건너뛰는 이유      |
| -------------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------- |
| route `Component: () => …` 두 개 | `react/src/routes.tsx`                                                                            | 이름 없는 inline component |
| `useGlobalStorageState`          | `react/src/hooks/useLocalStorageGlobalState.tsx`                                                  | factory 안에 정의됨        |
| `useBAIIconPath`                 | `packages/backend.ai-ui/src/components/provider/BAIMetaDataProvider/hooks/useBAIIconPath.ts`      | `use`만 호출함             |
| `useBAIResourceSlots`            | `packages/backend.ai-ui/src/components/provider/BAIMetaDataProvider/hooks/useBAIResourceSlots.ts` | `use`만 호출함             |
| `useBAIWebMCPActive`             | `packages/backend.ai-ui/src/components/provider/BAIWebMCPProvider/hooks/useWebMCPTool.ts`         | `use`만 호출함             |

- **Made selectable**: annotation mode가 compile하던 함수 두 개는 infer가 고르도록 고쳤다. `ChatMessageContent`(`react/src/components/Chat/ChatMessageContent.tsx`)는 block을 배열 그대로 반환하지 않고 fragment 안에 담아 반환한다. `useMemoizedJSONParse`(`packages/backend.ai-ui/src/hooks/index.ts`)는 호출처가 문자열마다 parse된 객체 하나를 필요로 하므로, 이유를 단 `bai/no-manual-memoization` disable(ADR 0060) 뒤에서 `useMemo` 안에서 parse한다.
- **Stable setter**: `useGlobalStorageState`는 jotai의 `setStored`를 setter로 그대로 돌려주므로, compiler 없이도 setter의 identity가 하나로 유지된다.

### 3. Opt-out with `'use no memo'`

본문은 compile하면 동작이 달라질 때만 `'use no memo'`로 시작한다. directive 위의 한 줄 주석이 원인을 적고, directive는 본문의 첫 문장이다.

| 원인                                                                                              | compiler가 하는 일                                                                      |
| ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 렌더 중에 form instance로 읽는다(`getFieldValue`, `getFieldError`, `getFieldWarning`, …)          | 결과를 바뀌지 않는 form instance에 묶어 캐시하므로, 렌더된 값이 더 이상 갱신되지 않는다 |
| 렌더 중에 현재 시각을 읽는다(`dayjs()`, `Date.now()`, …)                                          | 결과를 아무 값에도 묶지 않고 캐시하므로, 렌더된 시각이 더 이상 움직이지 않는다          |
| test 본문 같은 다른 함수 안에 정의된 component의 effect나 callback이 그 함수의 변수를 읽거나 쓴다 | callback을 그 변수가 없는 module scope로 옮기므로, 호출이 `ReferenceError`를 던진다     |

| Component                | 파일                                                                        | 원인           |
| ------------------------ | --------------------------------------------------------------------------- | -------------- |
| `SessionLauncherPreview` | `react/src/pages/SessionLauncherPage/components/SessionLauncherPreview.tsx` | form 읽기      |
| `SessionTemplateModal`   | `react/src/components/SessionTemplateModal.tsx`                             | 현재 시각      |
| `DeploymentSummaryCard`  | `react/src/pages/DeploymentDetailPage/components/DeploymentSummaryCard.tsx` | 현재 시각      |
| `Harness`                | `packages/backend.ai-ui/src/app-shim/appShim.test.tsx`                      | 중첩 component |
| `Fallback`               | `packages/backend.ai-ui/src/locale/__tests__/lazyCatalog.test.tsx`          | 중첩 component |
| `Fallback`               | `react/src/components/MainLayout/AccountThemeFamilyGate.test.tsx`           | 중첩 component |

- **Removing an opt-out**: `SessionLauncherPreview`가 `Form.useWatch`나 `shouldUpdate`를 단 `Form.Item`(ADR 0040)으로 form을 읽게 바꾸는 변경, 또는 `SessionTemplateModal`이 흐르는 값으로 시각을 렌더하게 바꾸는 변경은 같은 변경에서 directive를 지운다.

### 4. Working rules

| 파일                                          | 변경                                                                                            |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `.claude/rules/react-compiler-memoization.md` | 1번 규칙이 directive를 금지하고, 7번 규칙이 `'use no memo'` opt-out을 정한다                    |
| `.github/instructions/react.instructions.md`  | React Compiler 절과 review checklist가 infer mode를 설명한다                                    |
| `AGENTS.md`                                   | React Essentials의 한 줄이 "Never remove existing `'use memo'`"를 대신한다                      |
| `REVIEW.md`                                   | directive 누락 대신, 렌더 중에 form 값이나 시각을 읽는 compile된 component를 지적 대상으로 둔다 |
| `.claude/rules/use-effect-event.md`           | 일반 함수 안내가 더 이상 directive를 언급하지 않는다                                            |

## 대안과 기각 사유

- **Annotation mode with a lint rule**: `bai/require-use-memo` 규칙이 directive 없는 component나 hook을 보고하고 directive를 넣는다. 본문마다 compile 여부가 보인다는 장점이 있다. 기각했다. 기본 mode가 하는 일을 위해 모든 본문에 한 줄을 쓰고, 규칙이 compiler와 다를 수 있는 자기만의 component·hook 정의를 갖는다. 실제로 그 autofix가 렌더 밖에서 실행되는 storage getter에 directive를 넣었다(#12016 review).
- **Annotation mode with the directives added once**: 함수 363개에 directive를 한 번 넣으면 새 도구가 필요 없다. 기각했다. 새 코드가 directive를 빠뜨리는 것을 막는 장치가 없고, 363개가 생긴 이유가 바로 그것이다.
- **`compilationMode: 'all'`**: 이름과 상관없이 모든 최상위 함수를 compile한다. 기각했다. React 문서가 component나 hook이 아닌 함수까지 compile한다는 이유로 권하지 않는다.

## Consequences

- **New code**: 새 최상위 component나 hook은 directive 없이 compile된다.
- **Newly compiled functions**: 함수 363개가 이제 compile되고, 그중 compiler가 추적하지 않는 값을 읽는 component는 다르게 렌더된다. 찾아낸 것은 Decision 3의 component 다섯 개이고, 놓친 것은 화면에서 갱신이 멈춘 값으로 드러난다.
- **Uncompiled functions**: Decision 2의 여섯 함수는 렌더마다 새 객체나 함수를 돌려준다. boolean을 돌려주는 `useBAIWebMCPActive`는 예외다. 그런 값에 의존하는 compile된 호출처는 렌더마다 다시 계산한다.
- **Opt-out lifetime**: React 문서는 `'use no memo'`를 임시 탈출구로 설명하고, 두 application component는 Decision 3의 변경이 지울 때까지 directive를 유지한다.

## 출처

- #11945 — directive를 요구하는 lint rule로 처음 제안된 issue.
- #12016 — PR과, 그 PR의 규칙 autofix 및 `SessionLauncherPreview`에 대한 review.
- #4404(FR-1557) — compiler를 annotation mode로 켠 PR.
- React 문서: [`compilationMode`](https://react.dev/reference/react-compiler/compilationMode), [`"use memo"`](https://react.dev/reference/react-compiler/directives/use-memo), [`"use no memo"`](https://react.dev/reference/react-compiler/directives/use-no-memo).
- 2026-12-24 결정.

관련: [ADR 0060](0060-lint-rule-for-manual-memoization-hooks.ko.md)(`useMemo`와 `useCallback`을 막는 lint rule), [ADR 0040](0040-form-store-ownership.ko.md)(form을 instance 대신 `Form.useWatch`로 읽는 방법).

## 용어

| 용어             | 뜻                                                                                                                                                             |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React Compiler   | component나 hook 본문을 memoize하는 build 시점 compiler이고, `@vitejs/plugin-react`가 `oxc-transform-react`로 실행한다.                                        |
| Compilation mode | compiler가 어떤 함수를 compile할지 정하는 옵션이다. `infer`는 이름과 본문으로 component와 hook을 고르고, `annotation`은 `'use memo'`로 시작하는 본문만 고른다. |
