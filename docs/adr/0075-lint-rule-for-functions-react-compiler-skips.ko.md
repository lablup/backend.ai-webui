# 0075 — Lint rule for functions React Compiler skips

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `packages/eslint-config-bai/plugin.js`의 custom ESLint 규칙 `bai/no-react-compiler-skip`은 lint 대상 파일마다 빌드가 쓰는 [React Compiler](#용어)를 실행하고, compiler가 [skip](#용어)하는 component와 hook을 compiler가 밝힌 이유와 함께 보고한다.
- `react/eslint.config.js`와 `packages/backend.ai-ui/eslint.config.js`가 `src/`에 이 규칙을 `error`로 켠다. test, story, 생성된 파일은 제외한다.
- `'use no memo'`(ADR 0061)가 있는 함수는 보고하지 않는다. 다른 이유로 compile하지 않은 채 두어야 하는 hook에는 그 이유를 적은 `eslint-disable-next-line` 주석을 단다. 지금 아홉 개가 그렇다.
- 빌드와 규칙은 `pnpm-workspace.yaml`의 같은 catalog 항목에서 `oxc-transform-react`를 가져온다.

## Context

- **Silent skips**: compiler는 지원하지 않는 구문을 하나만 만나도 함수 전체를 compile하지 않는다. event handler 안의 `finally`가 그런 예다. 빌드는 이 진단을 요청하지 않으므로 `vite build`, `verify.sh`, CI 어디에도 드러나지 않았다. #12471이 이런 함수 45개를 찾았다.
- **No memoization left**: ADR 0060이 `useMemo`와 `useCallback`을 금지하므로, skip된 함수는 렌더링할 때마다 값을 다시 계산하고 children에 새 객체를 넘긴다.
- **Existing lint rules**: config가 켠 `react-hooks` 규칙은 이런 구문을 보고하지 않는다. handler에 `finally`가 있는 component가 그대로 통과한다.

## 설계도

```mermaid
flowchart TD
  file["src/의 source file"] --> compiler["bai/no-react-compiler-skip이 oxc-transform-react를 실행"]
  compiler --> found{"진단이 있는가?"}
  found -- "아니오" --> pass["보고하지 않음"]
  found -- "예" --> optout{"함수나 파일에 'use no memo'가 있는가?"}
  optout -- "예" --> pass
  optout -- "아니오" --> report["함수 이름에, 또는 파일 전체를 막는 주석에 보고"]
```

## Decision

### 1. What the rule reports

- **Compiler options**: 규칙은 `react({ compiler: true })`처럼 기본 옵션으로 `transformSync`를 부르되 `reportDiagnostics: true`를 더하고, 출력은 버린다.
- **Location**: component나 hook마다 한 번, 그 이름에 보고한다. 그래서 선언 위의 disable 주석 하나로 충분하다. 메시지는 첫 진단의 줄 번호를 알려 준다. 파일 전체를 막는 disable 주석은 주석 위치에 보고한다.
- **Not selected**: 이름 없는 default export처럼 `infer` mode가 고르지 않는 함수는 보고하지 않는다(ADR 0061, Decision 2).
- **Files**: `react/`와 `packages/backend.ai-ui/`의 `src/**/*.{ts,tsx}`다. `*.test.*`, `*.stories.*`, `*.doc.*`, `__test__/`, `__tests__/`, `__generated__/`는 제외한다.

### 2. What the code does instead

`.claude/rules/react-compiler-memoization.md`의 rule 8이 구문마다 대신 쓸 코드를 적는다.

### 3. Exceptions

- **`'use no memo'`**: compile하면 동작이 달라지는 본문에만 쓴다(ADR 0061, Decision 3).
- **Disable comment**: `'use no memo'`가 있으면 필요 없다. 하는 일에 그 구문이 꼭 필요한 hook은 선언 위에 `// eslint-disable-next-line bai/no-react-compiler-skip -- <reason>`을 단다.

| Hook                                                                                                                                       | 이유                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| `useLatest`, `useControllableValue`, `usePrevious`, `useLazyPaginatedQuery`, `useSuspenseTanQuery`, `useDebounceFn`, `useThrottleFn` (BUI) | 렌더링 중에 ref를 읽거나 바꾼다          |
| `useUpdateEffect` (BUI), `useMemoWithPrevious` (`react/`)                                                                                  | 호출자의 dependency list를 그대로 넘긴다 |

- **No baseline entry**: 나머지 함수는 #12488과 #12591에서 다시 썼으므로, 두 [baseline](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md#용어) 어디에도 항목이 없다.

### 4. One compiler version

`react/`, `packages/backend.ai-ui/`, `packages/eslint-config-bai/`는 `catalog:`로 `oxc-transform-react`에 의존한다. ESLint cache의 key가 되는 plugin의 `version`에 compiler의 `package.json`이 들어가므로, 버전을 올리면 모든 파일을 다시 lint한다.

## 대안과 기각 사유

- **`logDiagnostics` in the Vite config**: 새 규칙 없이 빌드 중에 진단을 출력한다. 기각했다. 출력된 줄은 PR을 실패시키지 않기 때문이다.
- **A separate script with its own baseline file**: skip된 함수를 목록과 비교하는 `verify.sh` lane을 만든다. ESLint가 compiler에 의존하지 않아도 된다. 기각했다. ESLint에는 disable 주석, baseline(ADR 0054), editor 연동, 바뀐 파일만 보는 범위가 이미 있기 때문이다.
- **`panicThreshold` in the build**: compiler가 함수를 skip하면 빌드가 실패하게 하므로 compiler를 한 번 더 실행하지 않아도 된다. 기각했다. 아홉 개 hook에 `'use no memo'`가 필요해지는데, ADR 0061은 이 directive를 compile하면 동작이 달라지는 본문에만 쓰게 하기 때문이다.

## Consequences

- **New skips**: compiler가 함수를 skip하게 만드는 변경은 lint-staged와 `verify.sh`에서 실패한다.
- **`react-hooks` disable comments**: `react-hooks/exhaustive-deps`나 `react-hooks/rules-of-hooks`의 disable 주석이 있으면 compiler는 그 주석이 든 component를 skip하므로, 이제 그런 주석도 lint에서 실패한다. block 주석(`/* eslint-disable … */`)은 어디에 있든, 짝이 되는 `eslint-enable`이 있어도 파일의 모든 component와 hook을 막으며, 규칙은 이를 주석 위치에 보고한다.
- **Compiler upgrades**: 새 버전은 더 많은 구문을 지원할 수도 있고, 전에 compile하던 함수를 skip할 수도 있다. 두 package를 lint하는 workflow가 catalog, lockfile, `packages/eslint-config-bai/`의 변경에도 돌기 때문에, 새 보고와 필요 없어진 disable 주석이 모두 버전을 올리는 PR에서 드러난다.
- **Lint time**: 두 package의 source file 1,253개를 compile하는 데 core 하나로 약 5초가 걸린다.

## 출처

- #12592 — 규칙을 추가하는 이슈.
- #12471 — skip된 함수의 수와 원인.
- #12488, #12591 — 구문을 다시 쓴 이슈.
- React 문서: [`"use no memo"`](https://react.dev/reference/react-compiler/directives/use-no-memo).
- 2026-12-29 결정.

관련: [ADR 0061](0061-react-compiler-in-infer-mode.ko.md)(compiler mode와 opt-out), [ADR 0060](0060-lint-rule-for-manual-memoization-hooks.ko.md)(`useMemo`와 `useCallback`을 막는 규칙), [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md)(새 규칙의 baseline).

## 용어

| 용어           | 뜻                                                                                                                      |
| -------------- | ----------------------------------------------------------------------------------------------------------------------- |
| BUI            | `packages/backend.ai-ui/`에 있는 component package `backend.ai-ui`다.                                                   |
| React Compiler | component나 hook 본문을 memoize하는 빌드 시점 compiler다. `@vitejs/plugin-react`가 `oxc-transform-react`로 실행한다.    |
| Skip           | compiler가 component나 hook을 골랐지만 compile하지 못해 그대로 출력하는 것이다. 빌드는 성공하고 아무것도 알리지 않는다. |
