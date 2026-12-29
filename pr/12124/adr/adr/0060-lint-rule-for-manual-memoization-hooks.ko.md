# 0060 — Lint rule for manual memoization hooks

> Context의 **Compiler mode** 항목과 Glossary의 React Compiler 행은 [ADR 0061](0061-react-compiler-in-infer-mode.ko.md)이 대신한다. compiler는 기본값인 infer mode로 돌고, `'use memo'` directive 없이 모든 component와 hook을 compile한다. lint rule과 나머지 결정은 그대로 발효 중이다.

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- [React Compiler](#용어)는 `'use memo'`로 시작하는 component와 hook 본문을 모두 memoize한다. 그래서 `react/`와 `packages/backend.ai-ui/`의 새 코드는 `useMemo`나 `useCallback`을 호출하지 않는다(`.claude/rules/react-compiler-memoization.md` 규칙 2).
- `packages/eslint-config-bai/plugin.js`의 custom ESLint 규칙 `bai/no-manual-memoization`은 `react` 모듈에서 온 `useMemo`나 `useCallback`에 대한 참조, `react`에서 두 hook을 다시 내보내는 re-export, [React namespace](#용어)를 내보내는 export를 각각 보고한다. `react/eslint.config.js`와 `packages/backend.ai-ui/eslint.config.js`가 이 규칙을 `error`로 켠다.
- 규칙을 켜는 PR은 기존 사용처 93곳을 ADR 0054의 [baseline](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md#용어)에 기록한다: `react/`의 38개 파일에 81곳, `packages/backend.ai-ui/`의 10개 파일에 12곳이다. #12066이 이 baseline을 비운다.
- effect가 호출하는 callback은 `useEffectEvent`를 쓰고, render 사이에 같은 identity를 유지해야 하는 값은 `useRef`를 쓴다. 둘 다 맞지 않으면 그 줄에 `eslint-disable-next-line bai/no-manual-memoization -- <reason>` 주석을 다는 것은 계속 허용한다.

## Context

- **Compiler mode**: `@vitejs/plugin-react`는 `react/vite.config.ts`, `packages/backend.ai-ui/vite.config.ts`, 두 package의 `vitest.config.ts`에서 React Compiler를 `compilationMode: 'annotation'`으로 실행한다. compiler는 `'use memo'`로 시작하는 본문만 compile한다.
- **Rule without a check**: `.claude/rules/react-compiler-memoization.md`는 새 `useMemo`와 `useCallback`을 금지하지만, 이를 검사하는 lint 규칙은 없었다(#11946).
- **Shared rule ids**: 이 저장소에서 `no-restricted-imports`와 `no-restricted-syntax`는 각각 서로 관계없는 제한을 여러 개 담고 있다. ADR 0054는 baseline이 있는 제한에 자체 rule id를 준다.
- **Ways to reach the hooks**: 모듈은 named import, `React` default 또는 namespace import, 그 namespace의 destructuring, `require("react")`, `import("react")`로 `useMemo`에 닿는다. `no-restricted-imports`의 `importNames` 항목은 named import만 본다.
- **Other packages**: `backend.ai-review-overlay`, `backend.ai-client`, `backend.ai-agent-cli`는 `eslint-config-bai`를 확장하고 `react`에 의존하지 않는다.

## 설계도

```mermaid
flowchart LR
  forms["react/ 또는 packages/backend.ai-ui/의 모듈 코드"] -- "react에서 닿은 useMemo 또는 useCallback" --> rule["bai/no-manual-memoization<br/>packages/eslint-config-bai/plugin.js"]
  forms -- "hook 또는 React namespace의 export" --> rule
  rule -- "참조나 export마다 error 하나" --> eslint["package 디렉터리에서 실행한 ESLint"]
  baseline["eslint-suppressions.json"] -- "파일과 규칙마다 허용된 수" --> eslint
  disable["이유를 단 eslint-disable-next-line 주석"] -- "한 줄 면제" --> eslint
  eslint -- "수를 넘은 파일: exit 1" --> lintResult["Lint 결과"]
```

## Decision

### 1. Rule id and home

- **Plugin**: `packages/eslint-config-bai/plugin.js`의 `baiPlugin`이 규칙 `no-manual-memoization`을 담는다. `packages/eslint-config-bai/index.js`가 `baiPlugin`을 export하고, 각 package config가 이를 `bai` 키로 등록하므로 rule id는 `bai/no-manual-memoization`이다.
- **Plugin version**: `baiPlugin.meta.version`은 `plugin.js`의 SHA-256 앞 12자리 hex다. ESLint cache는 plugin을 이름과 version으로 구분하므로, 규칙이 바뀐 뒤 cache를 쓰는 lint 실행은 모든 파일을 다시 lint한다.
- **Messages**: `banned` 메시지는 hook 이름을 적고 `.claude/rules/react-compiler-memoization.md`를 가리킨다. React namespace에서 읽은 property는 identifier 이름과 관계없이 `React.<hook>`으로 적는다. `reexport` 메시지는 내보낸 hook, `default`, `*`, 또는 "the React namespace"를 적는다.

### 2. Forms the rule reports

| 형태                    | 예                                                                                               | 보고 대상              |
| ----------------------- | ------------------------------------------------------------------------------------------------ | ---------------------- |
| Named import            | `import { useMemo, useCallback as cb } from "react"`                                             | binding에 대한 각 참조 |
| Namespace member        | `React.useMemo`, `R["useCallback"]`, ``R[`useMemo`]``                                            | property               |
| Namespace destructuring | `const { useMemo, "useCallback": cb } = React`                                                   | binding에 대한 각 참조 |
| `require`               | `const { useMemo } = require("react")`, `const R = require("react")`, `require("react").useMemo` | 각 참조 또는 property  |
| Dynamic import          | `const { useMemo } = await import("react")`, `(await import("react")).default.useCallback`       | 각 참조 또는 property  |
| Dynamic import callback | `import("react").then(({ useMemo }) => …)`, `import("react").then((R) => R.useCallback)`         | 각 참조 또는 property  |
| Re-export from `react`  | `export { useMemo } from "react"`, `export { default } from "react"`, `export * from "react"`    | export 선언            |
| Exported destructuring  | `export const { useMemo } = React`                                                               | property와 각 참조     |
| Namespace export        | `export const R = React`, `export { React }`, `export default React`                             | export                 |

- **Unreported forms**: 규칙은 `react`의 다른 export, 변수에 담긴 computed key(`React[key]`), `react`가 아닌 모듈에서 import한 같은 이름의 hook은 보고하지 않는다.
- **Lint scope**: 규칙은 package의 lint script가 lint하는 모든 파일에 적용된다. `react/`에서는 `./src`와 `./vite-plugins`, `packages/backend.ai-ui/`에서는 `./src`, `./.storybook`, `./test`, `./vitest.visual.config.ts`다.
- **Tests**: `scripts/eslint-plugin-bai.test.ts`가 표의 각 형태에 ESLint의 `RuleTester`를 실행한다. `vitest-root.yml`은 `packages/eslint-config-bai/` 아래 파일이 바뀌면 이 테스트를 실행한다.

규칙은 다음 identifier를 React namespace로 본다.

- identifier `React`
- `react`에서 import한 default, namespace, `default` 이름의 specifier
- `React`, `require("react")`, `import("react")`, `await import("react")` 또는 그 `default` property에 묶인 변수나 `.then` callback 매개변수
- 이들에서 destructuring한 `default`
- `R = React` 같은 대입으로 이들 중 하나를 받은 변수

### 3. Packages that turn it on

- **React and BUI configs**: `react/eslint.config.js`와 `packages/backend.ai-ui/eslint.config.js`는 `files` glob 없는 별도 block에서 `'bai/no-manual-memoization': 'error'`를 설정한다.
- **Shared config**: `packages/eslint-config-bai`는 이 규칙을 켜지 않으므로, `react`에 의존하지 않는 package는 이 규칙을 실행하지 않는다.

### 4. Existing usages

- **Baseline entries**: 규칙을 켠 시점에 `react/eslint-suppressions.json`은 38개 파일에 81곳을, `packages/backend.ai-ui/eslint-suppressions.json`은 10개 파일에 12곳을 담았다. 둘 다 `lint:suppress bai/no-manual-memoization`으로 기록했다.
- **Replacement**: #12066이 이들을 일반 값과 함수로 바꾸거나 5절의 주석을 달아 남기고, baseline을 정리했다. 이제 두 파일에는 이 규칙의 항목이 없다. baseline은 줄어들기만 하므로(ADR 0054) 다시 추가하지 않는다.

### 5. Sites that need a stable identity

1. effect가 호출하면서 최신 props를 읽어야 하는 callback은 `useEffectEvent`를 쓴다. 규칙은 이를 보고하지 않는다.
2. client 객체나 한 번만 설치하는 subscription처럼 render 사이에 같은 identity를 유지해야 하는 값은 `useRef`나 effect 안의 closure를 쓴다.
3. 둘 다 맞지 않으면 그 줄에 `// eslint-disable-next-line bai/no-manual-memoization -- <reason>`을 단다. 보고를 실제로 억제하는 주석을 금지하는 lint 규칙은 없고, reviewer가 이유를 읽는다. 아무것도 억제하지 않는 주석은 lint를 실패시킨다. ESLint가 쓰이지 않은 disable directive를 warning으로 보고하고, 모든 package가 `--max-warnings=0`으로 lint하기 때문이다.

## 대안과 기각 사유

- **Entries in the shared `no-restricted-*` rules**: `importNames` 항목과 `React.useMemo` selector는 custom 코드가 필요 없다. 기각했다. 공유 id의 baseline 수는 그 id의 모든 제한을 가리고(ADR 0054), 두 항목은 destructuring, `require`, `import()`를 놓치기 때문이다.
- **Rule in the shared config**: `packages/eslint-config-bai`의 block 하나로 모든 package에 닿는다. 기각했다. 다른 package가 import하지도 않는 모듈에 대한 규칙을 실행하게 되기 때문이다.
- **Fixes before the rule**: 규칙을 켜기 전에 모든 사용처를 바꾸면 baseline이 필요 없다. ADR 0054가 든 이유로 기각했다. 수정이 여러 PR에 걸쳐 들어가는 동안 새 사용처가 계속 생긴다.

## Consequences

- **New usages**: 규칙을 켠 PR부터 `react/`나 `packages/backend.ai-ui/`의 새 `useMemo`나 `useCallback`은 lint-staged, `verify.sh`, CI에서 실패한다.
- **Name-based tracking**: 규칙은 React namespace를 scope가 아니라 파일 전체의 identifier 이름으로 추적한다. 그런 이름을 다시 쓴 지역 변수는 namespace처럼 보고되고, `.then` callback이 아닌 함수 인자로 넘긴 namespace는 추적하지 않는다.
- **Re-exports elsewhere**: 규칙은 `react/`와 `packages/backend.ai-ui/` 밖에서 실행되지 않으므로, 다른 package에서 hook을 re-export해도 보고되지 않는다.

## 출처

- #11946 — 규칙을 추가하는 이슈.
- #12066 — 기존 사용처의 교체.
- #11852 — 이 규칙을 목록에 올린 구조 검토.
- `.claude/rules/react-compiler-memoization.md` — `'use memo'` 작업 규칙.
- 2026-12-21 결정.

관련: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md)(기존 사용처를 담는 baseline), [ADR 0058](0058-unused-export-lint-rule-for-react-src.ko.md)(baseline과 함께 켠 다른 규칙).

## 용어

| 용어            | 뜻                                                                                                                                                       |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BUI             | `packages/backend.ai-ui/`에 있는 component package `backend.ai-ui`다.                                                                                    |
| React Compiler  | component나 hook 본문을 memoize하는 build 시점 compiler다. `compilationMode: 'annotation'`에서는 `'use memo'` directive로 시작하는 본문만 compile한다.   |
| React namespace | 규칙이 `react` 모듈 객체에 묶였다고 보는 identifier다. 여기서 읽은 `useMemo`나 `useCallback` property를 보고한다. Decision 2가 그 identifier를 나열한다. |
