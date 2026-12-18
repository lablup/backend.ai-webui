# 0056 — 'use memo' directive required by a lint rule

## Summary

- react와 backend.ai-ui UI 소스의 모듈 최상위 컴포넌트와 커스텀 훅은 모두 `'use memo'` 지시어로 시작한다. ESLint 규칙 `bai/require-use-memo`(`packages/eslint-config-bai/rules/require-use-memo.js`)가 지시어가 없는 함수를 `error`로 보고하고, `--fix`가 지시어를 넣는다.
- [React Compiler](#용어)가 컴파일하면 안 되는 함수는 `'use no memo'`와 이유를 적은 한 줄 주석으로 시작한다. 규칙은 이를 `'use memo'` 대신 받아들인다.

## Context

- **Annotation 모드**: `react/vite.config.ts`는 컴파일러를 `compilationMode: 'annotation'`으로 돌리므로, `'use memo'`가 있는 함수만 컴파일한다. 지시어가 없는 함수는 쓴 그대로 남는다.
- **검사 없는 규칙**: CLAUDE.md와 `.claude/rules/react-compiler-memoization.md`는 모든 컴포넌트와 훅에 지시어를 요구했지만 아무것도 검사하지 않았다. epic #11852의 구조 리뷰는 지시어가 없는 본문을 react에서 약 180개, backend.ai-ui에서 약 130개로 셌고, 규칙은 217개와 140개를 찾았다.
- **컴파일된 읽기**: 컴파일러는 값이 자기가 볼 수 있는 입력에 따라 바뀔 때만 다시 계산한다. 안정된 객체를 통한 읽기(form 인스턴스의 `getFieldValue`, ref, 모듈 변수)는 그 객체에 묶여 캐시되고, 그 뒤의 값이 바뀌어도 갱신되지 않는다. 그런 함수에 컴파일러를 켜면 보이는 것이 바뀐다.

## Decision

### 1. 규칙이 검사하는 것

| 항목       | 값                                                                                                                                                                              |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 컴포넌트   | PascalCase 이름에 JSX를 그리거나 훅을 부르는 모듈 최상위 함수. 함수 선언이거나, arrow·function expression을 직접 또는 `memo` / `forwardRef`(`React.` 포함)를 거쳐 담은 `const`. |
| 훅         | `use` 뒤에 대문자나 숫자가 오는 이름의 모듈 최상위 함수. 담는 방식은 위와 같다.                                                                                                 |
| 검사 안 함 | 다른 함수 안의 함수(컴파일러가 부모와 함께 컴파일한다), async 함수, generator, 이름 없는 default export, 다른 호출에 넘긴 함수(훅 팩토리의 인자).                               |
| 지시어     | 함수의 directive prologue에 `'use memo'`나 `'use no memo'`가 있다.                                                                                                              |
| 고침       | 본문의 `{` 바로 뒤, 앞 주석보다 먼저 `'use memo';`를 넣는다. 표현식 본문 arrow는 그 표현식을 return 하는 블록이 된다.                                                           |

### 2. 적용 범위

- `react/eslint.config.js`와 `packages/backend.ai-ui/eslint.config.js`가 `src/**`에 켜고, 테스트, 스토리, `*.doc.ts`, 생성된 테마 파일은 뺀다. 규칙은 공유 `react` 설정에 들어 있지 않으므로 `eslint-config-bai`를 확장하는 다른 패키지에는 영향이 없다.
- 기존 위반은 [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md)의 baseline에 기록한 뒤 같은 PR에서 고쳤으므로, 두 baseline 모두 이 규칙의 항목이 없다.

### 3. 빼기

- 렌더 중에 안정된 객체를 통해 바뀌는 값을 읽거나, 렌더 중에 모듈 상태를 쓰거나, 렌더 밖에서도 불리는 함수는 `'use no memo'`와 이유를 적은 한 줄 주석으로 시작한다.
- 읽기를 구독(`Form.useWatch`, `Form.Item` render 함수, state)으로 옮기고 `'use no memo'`를 지우는 것이 바람직한 후속 작업이다.

## 대안과 기각 사유

- **`compilationMode: 'infer'`**: 컴파일러가 컴포넌트와 훅을 스스로 골라 지시어가 필요 없다. 이번 변경에서는 기각했다. 파일별 기록 없이 트리 전체를 한 번에 바꾸고, 지시어가 이미 코드가 따르는 관례이기 때문이다.
- **중첩 함수까지 PascalCase나 `use` 이름의 함수를 모두 검사**: 컴파일러 자체의 판별에 더 가깝다. 중첩 함수는 부모와 함께 컴파일되어 거기 지시어는 군더더기이므로 기각했다.
- **위반을 기록하고 이후 PR에서 나눠 고치기**: PR이 작아진다. autofix가 기계적이고, 컴파일러 기반 `react-hooks/*` 규칙과 테스트가 결과를 한 번에 검사하므로 기각했다.

## Consequences

- **새 코드**: 지시어가 없는 새 컴포넌트나 훅은 lint-staged, `verify.sh`, CI에서 실패하고, `eslint --fix`가 지시어를 넣는다.
- **동작**: 지시어를 얻은 함수는 이 변경부터 컴파일된다. 안정된 객체를 통해 읽는 컴파일된 함수는 컴파일러가 보는 입력이 바뀔 때까지 캐시된 값을 보여 준다. review가 그런 읽기를 확인하고, `'use no memo'`가 이전 동작을 지킨다.
- **빼기**: `'use no memo'` 하나하나가 이유가 옆에 적힌, 알려진 memoization 빈틈이다.

## 출처

- #11945 — 규칙을 추가하는 이슈.
- #11852 — 빠진 지시어를 센 구조 리뷰.
- `.claude/rules/react-compiler-memoization.md` — 작업 규칙.
- 2026-12-18 결정.

관련: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md) (새 lint 규칙이 기존 위반을 기록하는 방법).

## 용어

| 용어           | 뜻                                                                                                   |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| React Compiler | 빌드 때 컴포넌트와 훅에 memoization을 넣는 빌드 단계(`@vitejs/plugin-react`의 `compiler` 옵션, Oxc). |
