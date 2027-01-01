# 0058 — Unused export lint rule for react/src

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `react/src`에는 다른 어떤 파일도 import하지 않는 export가 496개 있었다. TypeScript와 ESLint는 이 export들이 tree에 있어도 통과했다.
- ESLint 규칙 `import-x/no-unused-modules`는 `react/eslint.config.js`에서 error다. 이 규칙은 type export를 포함해 [unused export](#용어)를 보고한다.
- 이 규칙은 `eslint-plugin-import-x`에 들어 있고, 이 plugin이 workspace의 모든 package에서 `eslint-plugin-import`를 대체한다. `eslint-plugin-import`에는 ESLint 10용 release가 없고, 같은 이름의 규칙이 ESLint 10에서 throw한다.
- 규칙을 켤 때 있던 위반 496건은 [baseline](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md#용어)인 `react/eslint-suppressions.json`에 기록했다(ADR 0054). #12055가 이 위반들을 제거해 baseline에는 이 규칙의 항목이 없다.
- test에 적힌 import는 export의 사용으로 세므로, 규칙은 test만 import하는 module을 보고하지 않는다.

## Context

- **Unused code on `main`**: #11941이 `react/src/index.tsx`에서 어떤 import도 닿지 않는 `react/src`의 module 29개를 삭제했고, 그중 6개는 자기 unit test만 import하고 있었다. 사용 중인 module에는 다른 어떤 파일도 import하지 않는 export가 496개 있었다.
- **Checks that pass**: `tsc --noEmit`은 importer가 없는 export를 보고하지 않는다. ESLint의 unused-variable 규칙은 쓰지 않는 import나 local을 보고하고, 쓰지 않는 export는 보고하지 않는다.
- **`eslint-plugin-import`**: 최신 release인 2.32.0은 peer 범위로 ESLint 2부터 9까지를 선언하고, workspace는 ESLint 10을 쓴다. 이 plugin의 `import/no-unused-modules` 규칙은 ESLint의 내부 API인 `FileEnumerator`로 project의 파일 목록을 만드는데, ESLint 10은 이 API를 더 export하지 않으므로 ESLint가 파일에 규칙을 실행할 때 규칙이 throw한다. workspace는 이 plugin의 규칙 가운데 `import/no-duplicates` 하나를 쓰고 있었다.
- **`eslint-plugin-import-x`**: `eslint-plugin-import`의 fork이고, peer 범위로 ESLint 8.57, 9, 10을 선언한다. 이 plugin의 `no-unused-modules` 규칙은 directory를 직접 순회해 파일 목록을 만든다.

## 설계도

```mermaid
flowchart LR
  list["Importer file<br/>e2e/, e2e-agent/, __generated__를 뺀 react/src"] -- "import, export from, import()" --> map["파일마다 각 module에서 import하는 이름"]
  linted["lint 대상인 react/src 파일"] -- "그 파일의 export" --> check["import-x/no-unused-modules"]
  map -- "export별 importer" --> check
  check -- "다른 파일이 그 export를 import한다" --> pass["보고 없음"]
  check -- "다른 어떤 파일도 그 export를 import하지 않는다" --> report["위반"]
  report -- "개수가 그 파일의 baseline 항목 이내" --> skipped["ESLint가 건너뜀"]
  report -- "개수가 그 파일의 baseline 항목 초과" --> fail["Lint 실패"]
```

## Decision

### 1. Plugin

- **Replacement**: `eslint-plugin-import-x`가 `pnpm-workspace.yaml`의 catalog와, `eslint-plugin-import`를 선언하던 네 package(`react`, `packages/backend.ai-ui`, `packages/backend.ai-review-overlay`, `packages/eslint-config-bai`)에서 `eslint-plugin-import`를 대체한다. 어떤 config도 `eslint-plugin-import`를 load하지 않는다.
- **Rule prefix**: `packages/eslint-config-bai/react.js`와 `packages/backend.ai-review-overlay/eslint.config.js`는 이 plugin을 `import-x`로 등록한다. `import-x/no-duplicates`가 같은 severity로 `import/no-duplicates`를 대체한다.
- **New rule of the plugin**: 파일을 하나씩 읽는 규칙은 다른 규칙과 같이 shared config에 추가한다. `no-unused-modules`처럼 다른 파일을 읽는 규칙은 package별로 추가한다. 그 규칙의 파일 목록이 그 package의 것이기 때문이다.

### 2. Rule

| Item            | Value                                                                                                                                                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Config          | `react/eslint.config.js`.                                                                                                                                                                                                            |
| Rule            | `import-x/no-unused-modules`, severity `error`, option `unusedExports: true`.                                                                                                                                                        |
| Reported        | lint 대상 파일의 export 가운데 다른 어떤 importer file도 import하지 않는 것 전부: 값, type, interface, default export, 그리고 다른 module의 이름을 다시 내보내는 re-export.                                                          |
| Type exports    | 보고한다. option `ignoreUnusedTypeExports`는 설정하지 않는다.                                                                                                                                                                        |
| Linted files    | `react/src` 아래의 script.                                                                                                                                                                                                           |
| Not linted      | `src/index.tsx`, `src/setupTests.ts`, `src/astryx-theme/built/**`, `*.d.ts`, `*.test.*`, `*.spec.*`, `*.stories.*`, 그리고 `__test__/`, `__tests__/`, `__fixtures__/` 아래의 파일. base config가 이미 `__generated__/`를 ignore한다. |
| Use in own file | 세지 않는다. 자기 파일만 쓰는 export는 보고된다.                                                                                                                                                                                     |

### 3. Importer file

- **List**: 규칙의 `src` option이 import를 세는 파일인 [importer file](#용어)을 지정한다. `__generated__/` 밖에 있는 `react/src`의 script와, `react/src`의 helper를 상대 경로로 import하는 `e2e/`, `e2e-agent/` tree다.
- **Tests**: 이 목록은 `react/src`의 test를 포함하므로, test만 import하는 export는 사용 중이다.
- **Counted imports**: type-only를 포함한 `import`와 `export … from` 선언, 그리고 string literal을 받는 `import()`.
- **Whole-module imports**: `import()`, `import * as`, `export * as`는 가리키는 module의 모든 export를 사용한 것으로 세고, `export * from`은 default를 뺀 모든 export를 사용한 것으로 센다. `react/src/routes.tsx`가 `import()`로 load하는 page의 export는 하나도 보고되지 않는다.
- **Resolution**: plugin의 `createNodeResolver`가 확장자 `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`로 specifier를 해석한다. `react/src`는 자기 파일을 상대 경로로 import하므로, 해석해야 할 path alias가 없다.
- **Absolute paths**: 규칙은 `src` glob을 ESLint process의 working directory에서 해석하므로, `react/eslint.config.js`가 자기 directory를 기준으로 각 glob을 만든다.
- **New tree**: `react/src` 밖의 tree가 `react/src`에서 import하기 시작하면, 그 tree를 `src`에 추가한다.

### 4. Baseline

- **Recorded violations**: 규칙을 켤 때 `react/eslint-suppressions.json`은 249개 파일의 위반 496건을 담았다. #12055가 이 위반들을 제거해 이 파일에는 이 규칙의 항목이 없다.
- **Rules**: ADR 0054를 따른다. 합계는 늘지 않고, 고친 파일은 `pnpm --prefix react run lint:prune`으로 prune하며, `eslint-disable` 주석으로 위반을 넘기지 않는다.
- **Fix**: 작성자는 그 파일이 이름을 쓰면 `export` keyword를 지우고, 아무도 쓰지 않으면 선언을 지운다. 작성자는 규칙을 통과시키려고 import를 추가하지 않는다.
- **File loaded without an import**: 두 번째 entry 파일이나 build input처럼 무언가가 import 없이 export를 읽는 파일은, `src/index.tsx`와 같이 `react/eslint.config.js`에 있는 이 규칙 block의 `ignores`에 추가한다.

### 5. 규칙이 실행되는 곳

| Place               | Command                                                         | Files linted                                                         |
| ------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------- |
| Editor              | ESLint extension.                                               | 열려 있는 파일.                                                      |
| Before a PR         | `devflow verify`의 `lint-react` 검사가 `lint:files`를 실행한다. | branch가 바꾼 파일.                                                  |
| `scripts/verify.sh` | `Lint` lane이 `lint:files`를 실행한다.                          | branch가 바꾼 파일. lint config나 dependency가 바뀌었으면 모든 파일. |
| CI                  | `.github/workflows/vitest-react.yml`의 `lint:ci`.               | 복원한 cache 이후 내용이 바뀐 파일.                                  |

- **Cached result**: 규칙은 export가 있는 파일에 보고하고, cache를 쓰는 실행은 바뀌지 않은 파일을 건너뛴다. export가 있는 파일을 바꾸지 않고 그 export의 마지막 import를 지우는 PR은 위의 모든 곳을 통과한다. 위반은 그 파일을 다음에 lint할 때 보고된다.
- **Workflow paths**: CI workflow는 `react/src/**`, `react/vite-plugins/**`, `react/package.json`, `react/eslint-suppressions.json`을 바꾸는 PR에 실행된다. `react/eslint.config.js`, `packages/eslint-config-bai/`, e2e tree만 바꾸는 PR은 CI에서 이 lint를 실행하지 않는다.
- **Cost**: 규칙은 ESLint worker마다 모든 importer file을 한 번 읽는다. 개발 box에서 `react` 전체 lint는 규칙이 있을 때 45초, 없을 때 32초였고, 파일 세 개의 lint는 17초와 4.5초였다. 아래의 parse cache를 쓰면 파일 한 개의 lint가 약 4초에서 약 1초로 줄어든다.
- **Parse cache**: plugin은 import와 export를 읽으려고 모든 importer file을 TypeScript parser로 전부 parse한다. `import-x/parsers-next` 설정은 `.ts`, `.tsx`, `.jsx` 파일에 대해 그 parser 대신 `react/scripts/eslint-import-surface-parser.mjs`를 plugin에 넘긴다. 이 parser는 tree에서 plugin이 읽는 field만 남기고, 그 결과를 content hash별로 `react/node_modules/.cache/import-x-surface/`에 저장한다. 그래서 한 번의 실행은 바뀐 파일만 parse한다. `@deprecated` 표시나 `export =`가 있는 파일은 전체 parse를 받는다. `CI`가 설정되어 있으면 cache를 끄므로, CI는 plugin 자체의 parse로 실행한다. `scripts/eslint-import-surface-parser.test.ts`는 어느 importer file에서든 plugin이 cache된 tree에서 읽은 사실이 전체 parse에서 읽은 사실과 다르면 실패한다. plugin을 올렸을 때 새 field를 읽게 된 경우를 이 test가 잡는다.

## 대안과 기각 사유

- **`eslint-plugin-import` kept beside `eslint-plugin-import-x`**: 기존의 `import/no-duplicates` 줄을 바꾸지 않아도 된다. 기각했다. 두 plugin이 같은 규칙을 두 prefix로 갖게 되고, `eslint-plugin-import`는 사용 중인 ESLint version을 지원하지 않는다.
- **knip**: knip은 unused 파일, export, dependency를 한 번의 실행으로 보고한다. 기각했다. knip은 자기 configuration과 CI에서의 자기 자리가 필요한 도구를 추가하는 반면, ESLint 규칙은 editor와 기존 lint job에서 보고한다.
- **Reachability script**: script가 `react/src/index.tsx`에서 import를 따라가고, 어떤 import도 닿지 않는 파일이 있으면 `scripts/verify.sh`의 lane으로서 실패한다. 이 script는 test만 import하는 module, unused module만 import하는 module, 아무도 import하지 않는 stylesheet를 보고하고, 규칙은 이 셋을 보고하지 않는다. 기각했다. `scripts/verify.sh`가 이미 실행하는 lint 옆에 자기 script, allowlist, lane을 가진 두 번째 검사가 된다.
- **Test imports that do not count**: 규칙이 test만 import하는 export를 보고하고 그와 함께 test만 import하는 module도 보고하게 되어, 496건보다 위반이 193건 더 나온다. 기각했다. 함수를 import하는 unit test는 그 함수를 쓰는 것이고, 함수를 export를 통해 test할지는 test에 대한 질문이지 unused code에 대한 질문이 아니다.
- **`ignoreUnusedTypeExports`**: baseline이 496건 대신 196건을 담게 된다. 기각했다. 아무도 import하지 않는 export된 type은 export된 함수와 같은 방식으로 읽는 사람을 잘못 이끈다.
- **Uncached lint in CI for this rule**: `--cache` 없는 두 번째 lint 실행은 export의 마지막 import를 지우는 PR을 보고한다. 기각했다. 어떤 build도 깨뜨리지 않는 위반 때문에 모든 PR에서 `react`를 두 번 lint하게 되고, export가 있는 파일을 다음에 lint할 때 그 위반이 보고된다.
- **Rule in the shared config**: `packages/eslint-config-bai`가 모든 package에 규칙을 켜게 된다. 기각했다. `packages/backend.ai-ui`와 `packages/backend.ai-client`의 export는 다른 package가 import하는 public API다.

## Consequences

- **New unused export**: 아무도 import하지 않는 export를 추가하는 PR은 lint에 실패하고, baseline 항목이 있는 파일에 추가해도 실패한다.
- **Export added ahead of its use**: 나중 PR을 위해 추가한 export는 lint에 실패한다. 작성자는 그 export를 처음 import하는 PR에서 추가한다.
- **Last import removed elsewhere**: 위반은 export가 있는 파일을 바꾸는 나중 PR에서, lint config나 dependency가 바뀐 뒤의 첫 전체 lint에서, 또는 cache를 복원하지 못한 CI 실행에서 나타난다.
- **First import added elsewhere**: baseline에 기록된 export의 첫 import를 추가하면서 export가 있는 파일을 바꾸지 않는 PR은 그 파일의 개수를 하나 많게 남긴다. 그 파일의 다음 lint는 "There are suppressions left that do not occur anymore"와 함께 exit 2로 끝나고, 그 lint의 작성자가 `lint:prune`을 실행한다. 이 규칙에서는 CI의 전체 `lint:ci` 실행이 cache에 그 파일이 있는 동안 그런 개수를 보고하지 않는다(ADR 0054, 3절).
- **Re-exporting index file**: index 파일이 re-export하는 이름 가운데 그 파일을 거쳐 import하는 곳이 없는 것은 보고된다.
- **Module only tests import**: 아무것도 이 module을 보고하지 않는다. test 밖에서 module의 마지막 import를 지우는 작성자가 그 module과 해당 test를 삭제한다.
- **Module only an unused module imports**: 규칙은 unused module의 export를 보고하고, 그 module이 import하는 module의 export는 보고하지 않는다. 앞의 module을 삭제하면 규칙이 뒤의 module을 보고한다.
- **Stylesheets**: 규칙은 script를 읽는다. 아무도 import하지 않는 stylesheet는 보고되지 않는다.
- **Native dependency**: `eslint-plugin-import-x`는 `unrs-resolver`에 의존하고, `unrs-resolver`는 platform용 prebuilt binary를 설치한다. `eslint-plugin-import`에는 native dependency가 없었다.
- **Other packages**: `packages/backend.ai-ui`와 `packages/backend.ai-review-overlay`에는 `import-x/no-duplicates`만 적용된다. 다른 package는 이 plugin의 규칙을 load하지 않는다.

## 출처

- #11941 — 이 규칙을 켠 issue.
- #12055 — baseline에 기록된 export를 제거했다.
- [eslint-plugin-import-x](https://github.com/un-ts/eslint-plugin-import-x) — plugin과 그 `no-unused-modules` 규칙.
- `.claude/rules/no-unused-exports.md` — 작업 절차.
- 2026-12-21 결정.

관련: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md)(위반을 기록하는 baseline).

## 용어

| Term          | Meaning                                                                                                                            |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| unused export | 파일이 export하지만 다른 어떤 importer file도 import하지 않는 이름. 그 파일 자신은 그 이름을 쓸 수 있다.                           |
| importer file | 규칙이 import를 세는 파일. `__generated__/` 밖에 있는 `react/src`의 script(test 포함)이거나, `e2e/`, `e2e-agent/` 아래의 script다. |
