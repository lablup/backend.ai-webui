# 0062 — Lint rule for nested components and render functions

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `react/`와 `packages/backend.ai-ui/`의 component 본문은 다른 component나 `renderX()` 함수를 정의하지 않는다(`.claude/rules/extracting-functions-and-hooks.md` 규칙 6).
- `packages/eslint-config-bai/plugin.js`의 custom ESLint 규칙 `bai/no-nested-component`는 함수가 묶인 이름을 보고 둘을 보고한다. `react/eslint.config.js`와 `packages/backend.ai-ui/eslint.config.js`가 UI source에 이 규칙을 `error`로 켠다.
- 규칙을 켜는 PR은 기존 위반 38곳을 ADR 0054의 [baseline](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md#용어)에 기록한다: `react/`의 20개 파일에 34곳, `packages/backend.ai-ui/`의 4개 파일에 4곳이다. #12272가 이 baseline을 비운다.

## Context

- **Remount**: React는 element type을 identity로 비교한다. 다른 component의 본문 안에서 정의한 component는 바깥 component가 render될 때 새 type이 될 수 있고, 그러면 React는 이전 subtree를 unmount하고 그 state를 잃는다.
- **Hidden JSX**: component 본문 안의 `renderX()` 함수는 JSX를 render되는 자리에서 떼어 놓는다. 그래서 독자는 component가 무엇을 보여 주는지 알려고 그 함수를 열어 본다.
- **Rule without a check**: `.claude/rules/extracting-functions-and-hooks.md`와 `REVIEW.md`는 본문 안의 component와 `renderX()` 함수를 모두 금지하지만, 이를 검사하는 lint 규칙은 없었다(#11947).

## 설계도

```mermaid
flowchart LR
  fn["react/ 또는 packages/backend.ai-ui/ UI source의 함수"] -- "함수가 묶인 이름" --> inner{"render* 또는 component 이름인가?"}
  inner -- "아니다" --> pass["보고하지 않음"]
  inner -- "그렇다" --> outer{"바깥 함수 중 component 이름이 있는가?"}
  outer -- "없다" --> pass
  outer -- "있다" --> report["bai/no-nested-component 오류"]
  report -- "위반 1건" --> eslint["package 디렉터리에서 실행한 ESLint"]
  baseline["eslint-suppressions.json"] -- "파일별 허용 개수" --> eslint
```

## Decision

### 1. 규칙이 맞춰 보는 이름

| 용어           | 일치 조건                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Render name    | `render` 자체, 또는 `render` 뒤에 대문자, 숫자, `_`가 오는 이름이다. `rendered`는 일치하지 않는다.                              |
| Component name | 대문자로 시작하고, 전체가 대문자, 숫자, `_`만으로 되어 있지 않은 이름이다. `Row`는 일치하고 `MAX_ROWS`와 `A`는 일치하지 않는다. |

규칙은 다음 형태에서 함수의 이름을 얻는다.

- 함수 선언: `function Row() {}`
- 선언에서 함수를 대입받는 변수: `const Row = () => …`
- 함수가 `memo`, `forwardRef`, `useCallback`의 첫 번째 인자일 때 그 결과를 받는 같은 변수. 직접 호출과 `React.memo` 같은 member 호출을 모두 포함한다.
- TypeScript의 `as`, `satisfies`, `!`, 꺾쇠 cast를 거친 같은 변수
- 함수 표현식이 위 세 호출의 첫 번째 인자이고 그 결과를 받는 변수가 없을 때, 함수 표현식 자신의 이름: `export default forwardRef(function Foo() {})`

### 2. 규칙이 보고하는 것

- **Report**: render name이나 component name을 가진 함수는, 그 함수를 둘러싼 함수 중 하나라도 component name을 가지면 오류다. 오류는 안쪽 함수에 표시된다.
- **Object properties**: column의 `render:`처럼 property 값인 함수는 이 규칙에서 이름이 없으므로 보고하지 않는다.
- **Factories and hooks**: `createBrandIcon`이나 `useFoo`처럼 둘러싼 함수의 이름이 모두 소문자로 시작하면 보고하지 않는다. component 안의 소문자 helper가 정의한 것은 예외가 아니다. component가 여전히 그것을 둘러싸기 때문이다.
- **Unnamed outer components**: `export default () => …`와 `export default memo(() => …)`에는 이름이 없으므로 그 안의 것은 보고하지 않는다. class component의 `render()` method도 바깥 component로 보지 않는다.
- **Unnamed inner components**: 규칙은 class component, 선언 뒤에 대입한 함수(`let Row; Row = () => …`), `useMemo`가 이름 없이 반환하는 함수, `lazy`처럼 1절의 세 호출이 아닌 호출로 감싼 함수를 보고하지 않는다.
- **Tests**: `scripts/eslint-plugin-bai.test.ts`가 보고하는 주요 형태와 보고하지 않는 주요 형태에 ESLint의 `RuleTester`를 실행한다.

### 3. 규칙이 실행되는 파일

`react/eslint.config.js`와 `packages/backend.ai-ui/eslint.config.js`는 `suspenseRootRestriction`도 담고 있는 UI source block에서 `'bai/no-nested-component': 'error'`를 설정한다. 그 block은 test, story, `*.doc.ts` 파일, 생성된 파일을 제외한다. 공유 config인 `packages/eslint-config-bai`는 이 규칙을 켜지 않는다.

### 4. 보고된 위반 고치기

1. JSX를 render되는 자리에 직접 쓴다.
2. 그 조각에 자체 역할이 있으면 본문 밖에 자체 props를 받는 component로 만든다.

새 위반은 고치고, baseline에 추가하지 않는다(ADR 0054). 두 방법이 모두 맞지 않을 때의 마지막 수단은 그 줄에 다는 `// eslint-disable-next-line bai/no-nested-component -- <reason>`이고, reviewer가 그 이유를 읽는다.

## 대안과 기각 사유

- **Selector in `no-restricted-syntax`**: selector는 custom 코드가 필요 없다. 그러나 공유 id의 baseline 개수는 그 id의 다른 제한을 모두 가리므로(ADR 0054) 기각했다.
- **Component detection by returned JSX**: JSX를 반환하는 함수만 보고할 수도 있다. 그러나 다른 함수의 결과나 변수를 반환하는 함수를 판정하려면 type 분석이나 data-flow 분석이 필요하고, 이름 규칙이 이미 component를 표시하므로 기각했다.
- **Fixes before the rule**: 38곳을 먼저 고치면 baseline이 필요 없다. ADR 0054가 든 이유로 기각했다: 여러 PR에 걸쳐 고치는 동안 새 위반이 계속 들어온다.

## Consequences

- **New violations**: 규칙을 켜는 PR부터 UI source의 새 nested component나 `renderX()` 함수는 lint-staged, `verify.sh`, CI에서 실패한다.
- **Name-based match**: component 본문 안의 constructor 함수 `function Point() {}`처럼 component name을 가졌지만 component가 아닌 함수도 보고한다. 작성자가 이름을 바꾸거나 밖으로 옮긴다.
- **Lowercase names**: `getRow`처럼 다른 이름으로 JSX를 반환하는 함수는 보고하지 않는다. 이런 함수는 review가 확인한다.

## 출처

- #11947 — 규칙을 추가하는 이슈.
- #12272 — 기존 위반을 고치는 이슈.
- #11852 — 이 규칙을 목록에 올린 구조 검토.
- `.claude/rules/extracting-functions-and-hooks.md` — 작업 규칙.
- 2026-12-24 결정.

관련: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md)(기존 위반이 들어가는 baseline), [ADR 0060](0060-lint-rule-for-manual-memoization-hooks.ko.md)(baseline과 함께 켠 다른 custom 규칙).

## 용어

| 용어      | 의미                                                                                                  |
| --------- | ----------------------------------------------------------------------------------------------------- |
| UI source | `react/src`와 `packages/backend.ai-ui/src`의 파일 가운데 Decision 3의 lint block이 적용되는 파일이다. |
