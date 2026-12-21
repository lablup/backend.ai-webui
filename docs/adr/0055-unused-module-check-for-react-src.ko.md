# 0055 — Unused module check for react/src

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `react/src`에는 app이 한 번도 load하지 않는 module이 29개 있었다. [entry point](#용어)에서 이 module들로 이어지는 import가 없었고, 그중 6개는 자기 unit test가 유일한 importer였다. TypeScript, ESLint, Vitest는 이 module들이 tree에 있어도 모두 통과했다.
- `scripts/check-unused-modules.mjs`는 `react/src/index.tsx`에서 import를 따라가고, `react/src` 아래의 [checked module](#용어)이 [reached](#용어) 상태가 아니면 실패한다. 이 script는 `scripts/verify.sh`의 `Unused modules` lane으로 실행된다. CI workflow는 이 script를 실행하지 않는다.
- `react/src`의 [test-only file](#용어)에 적힌 import는 세지 않는다. 그런 파일만 import하는 module은 [unused module](#용어)이고, 작성자는 그 module을 해당 test와 함께 삭제한다.
- `scripts/unused-modules.allowlist.json`은 import 없이 load되는 파일을 이유와 함께 나열한다.
- 이 검사는 `react/src`의 파일만 다룬다. reached module 안에서 아무도 import하지 않는 export는 ADR 0058의 lint 규칙이 보고하고, 다른 package는 범위 밖이다.

## Context

- **Unused modules on `main`**: epic #11852의 구조 검토가 `react/src` 아래에서 test만 import하는 module을 찾았다. #11941이 그중 29개를 삭제했고, 그 module만 import하던 test 6개와 `relay-compiler`가 그 module의 `graphql` tag에서 생성한 Relay artifact 14개도 함께 삭제했다.
- **Checks that pass**: `tsc --noEmit`은 다른 파일이 import하든 않든 `react/tsconfig.json`이 include하는 모든 파일을 type-check한다. 사용 중인 ESLint 규칙 가운데 어떤 파일이 한 파일을 import하는지 보는 규칙은 없었다. Vitest는 unused module의 test를 실행하고, 그 test는 통과한다.
- **Test-only importer**: unit test는 app이 module을 load하게 만들지 않은 채 그 module을 import하므로, test가 통과하는 module도 어느 bundle에도 들어 있지 않을 수 있다.
- **Loads without an import**: `react/vite-plugins/relay.ts`의 Relay transform은 `graphql` tag를 위해 `react/src/__generated__/` 아래의 artifact를 load하고, `astryx theme build` CLI는 `react/src/astryx-theme/built/backendai-default.ts`를 경로로 읽는다. 두 load 모두 import 문에는 드러나지 않는다.

## 설계도

```mermaid
flowchart LR
  entry["react/src/index.tsx<br/>entry point"] -- "import, export from, import(), require()" --> reached["Reached module"]
  outside["e2e/와 e2e-agent/ 아래의 code"] -- "react/src 파일의 import" --> reached
  reached -- "import, export from, import(), require(), CSS @import" --> reached
  tests["react/src의 test-only file"] -- "세지 않는 import" --> unreached["Reached가 아닌 checked module"]
  unreached -- "allowlist에 있는 경로" --> pass["검사 통과"]
  unreached -- "allowlist에 없는 경로" --> fail["unused로 보고, exit 1"]
```

## Decision

### 1. Checked module

검사는 checked file이면서 그 아래 세 행에 해당하지 않는 파일만 보고한다.

| 항목             | 값                                                                                                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tree             | `react/src`다.                                                                                                                                                                  |
| Checked files    | script(`.ts`, `.tsx`, `.js`, `.jsx`와 그 `.mts`, `.cts`, `.mjs`, `.cjs` 형태)와 stylesheet(`.css`)다. 검사는 Markdown, JSON, SVG 같은 다른 파일 종류를 보고하지 않는다.         |
| Test-only files  | 이름이 `*.test.*`, `*.spec.*`, `*.stories.*`인 script, `setupTests.ts`, 그리고 `__test__/`, `__tests__/`, `__fixtures__/`, `__mocks__/`, `__snapshots__/` 아래의 모든 파일이다. |
| Generated output | `__generated__/`와 `react/src/generated/` 아래의 파일이다. `graphql` tag가 삭제되면 `relay-compiler`가 artifact를 지우고, search index는 ADR 0003이 다룬다.                     |
| Declarations     | `*.d.ts` 파일이다.                                                                                                                                                              |

### 2. Reached module

- **Entry point**: `react/index.html`이 load하는 `react/src/index.tsx`는 reached다. `scripts/check-unused-modules.mjs`의 `CONFIG` object에 있는 `entryPoints` 목록이 이 파일을 지정한다. HTML page나 build config가 entry로 load하는 두 번째 파일은 이 목록에 추가한다.
- **Followed imports**: 검사는 reached 파일마다 `import`와 `export … from` 선언(type-only 포함), `import()`와 `require()` 호출, stylesheet의 `@import`를 따라간다. 그런 import가 가리키는 `react/src` 아래의 파일은 모두 reached다.
- **Resolution**: 검사는 `?worker` 같은 Vite query suffix를 지운 뒤, `react/tsconfig.json` 아래에서 TypeScript의 module resolution으로 specifier를 해석한다. stylesheet 경로처럼 TypeScript가 해석하지 못하는 상대 specifier는 파일 경로로 본다.
- **Declaration files**: TypeScript가 import를 `x.d.ts`로 해석하면, 검사는 그 declaration이 설명하는 파일도 reached로 표시한다. `x.d.ts`에는 `x.js`, `x.jsx`, `x.mjs`, `x.cjs`이고, `x.css.d.ts`에는 `x.css`다.
- **Outside importers**: `e2e/`와 `e2e-agent/` 아래의 code는 spec 파일을 포함해 `react/src`의 helper를 상대 경로로 import하므로, 검사는 이 두 tree를 읽고 그 import를 센다. `CONFIG`의 `outsideImporters` 목록이 두 tree를 지정하고, `react/src`에서 import하는 새 tree는 이 목록에 추가한다.
- **Test-only importers**: 검사는 `react/src`의 test-only file에서 출발하지 않는다. 그런 파일에 적힌 import는 reached module이 그 파일을 import할 때만 센다.
- **Computed specifiers**: 검사는 인자가 string literal인 `import()`와 `require()` 호출만 따라가므로, 실행 시점에 계산되는 specifier는 따라가지 못한다. `react/src`에는 그런 호출이 없다. 그렇게 load되는 module은 allowlist에 넣는다.

### 3. 실패하는 실행

- **Report**: 검사는 reached가 아니고 allowlist에도 없는 checked module을 그 module을 import하는 test-only file과 함께 출력하고, 4절의 allowlist problem도 출력한다.
- **Exit code**: 검사는 unused module이나 allowlist problem을 출력했으면 exit 1로, 그렇지 않으면 exit 0으로 끝난다. `--json`은 같은 결과를 JSON으로 출력한다.
- **Unused module**: 작성자가 그 module과 그 module만 import하는 test를 삭제한 뒤 `pnpm run relay`를 실행한다. `pnpm run relay`는 삭제된 `graphql` tag의 Relay artifact를 지운다.
- **Module that is used**: module이 app의 일부여야 하면, 작성자가 그 module이 쓰이는 곳에서 import한다. 작성자는 그 module을 allowlist에 넣지 않는다.
- **Test helper**: 작성자는 test만 import하는 helper를 `__tests__/`나 `__fixtures__/` 아래에 둔다.

### 4. Allowlist

| 항목              | 값                                                                                                                                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| File              | `scripts/unused-modules.allowlist.json`이다.                                                                                                                                                              |
| Shape             | `{ "allow": [{ "path": "...", "reason": "..." }] }`이며 `path`는 저장소 root 기준 상대 경로다.                                                                                                            |
| Use               | import 없이 load되는 파일에 쓴다. CLI가 경로로 읽는 build 입력, config가 이름으로 지정하는 파일이 그렇다. `reason`에는 무엇이 그 파일을 load하는지 적는다.                                                |
| Entry today       | `astryx theme build`의 입력인 `react/src/astryx-theme/built/backendai-default.ts`다.                                                                                                                      |
| Imports           | 검사는 allowlist에 있는 파일의 import를 reached 파일의 import와 똑같이 따라간다. 그래서 allowlist에 있는 파일만 import하는 module은 reached이고, 자기 항목이 필요 없다.                                   |
| Allowlist problem | reason이 없는 항목, 파일이 없는 항목, 그리고 검사가 어차피 보고하지 않을 파일의 항목이다. 마지막 경우는 import로 reached인 파일이거나 checked module이 아닌 파일이다. 작성자가 그 항목을 지우거나 고친다. |

### 5. 검사가 실행되는 곳

- **verify.sh**: `scripts/verify.sh`가 `node scripts/check-unused-modules.mjs`를 gate lane `Unused modules`로 실행한다.
- **CI**: 어떤 workflow도 이 검사를 실행하지 않는다. unused module은 어느 bundle에도 들어 있지 않고 build나 test를 깨지 않으므로, merge를 막지 않는다.
- **Dependencies**: script는 `react/`가 이미 설치하는 `typescript` package를 load하며, dependency를 추가하지 않는다.
- **Tests**: `scripts/check-unused-modules.test.ts`가 export된 `findUnusedModules` 함수를 임시 tree에 대해 실행하며, root Vitest suite에 속한다.

## 대안과 기각 사유

- **knip**: knip은 unused 파일, export, dependency를 한 도구로 보고한다. 기각했다. devDependency 하나와 Vite, Vitest, Relay 설정을 기술해야 하는 configuration이 추가되는데, 이 검사에 필요한 것은 TypeScript의 module resolution뿐이다.
- **ESLint rule as the only check**: `import-x/no-unused-modules`(ADR 0058)는 어떤 파일도 import하지 않는 module의 모든 export를 editor와 lint job에서 보고한다. 이 검사를 대체하는 안으로는 기각했다. 이 규칙은 test의 import를 사용으로 세고, export별로 importer를 세므로 다른 unused module만 import하는 module을 보고하지 않으며, stylesheet를 읽지 않고, 바뀐 파일만 lint하는 실행은 unused가 된 파일을 건너뛴다.
- **Importer count per file**: module마다 몇 개 파일이 import하는지 세는 script는 더 짧다. 기각했다. unused module만 import하는 module은 importer가 하나라서 통과한다. entry point에서 import를 따라가면 한 번의 실행이 둘을 모두 보고한다.
- **Test imports that count**: 자기 test가 있는 module은 통과하게 된다. 기각했다. 삭제한 29개 module 중 6개는 test가 유일한 importer였다.
- **CI step**: Typecheck workflow의 step으로 넣으면 module을 unused로 남기는 PR이 모두 실패하고, `ci-gate`가 그 PR의 merge를 막게 된다. 기각했다. unused module은 사용자나 build가 의존하는 것을 깨지 않는다. 작성자와 agent가 PR 전에 실행하는 `scripts/verify.sh`의 lane이 unused module을 보고한다.
- **Report-only lane**: Astryx token gate처럼 목록만 출력하고 실패하지 않는 lane이다. 기각했다. #11941 이후 `react/src`에는 unused module이 없으므로 gate는 새로 추가된 것에서만 실패하고, report-only lane은 목록이 다시 늘어나게 둔다.

## Consequences

- **Last import removed**: module을 삭제하지 않고 그 module의 마지막 import를 지운 PR은 그 branch의 `scripts/verify.sh`에서 실패한다. 이 lane을 실행하는 required check는 없으므로, 그 PR은 그래도 merge될 수 있다.
- **Unused module on `main`**: 그런 PR이 merge되면, 그 merge를 포함하는 모든 branch에서 `scripts/verify.sh`가 그 branch가 바꾸지 않은 module 때문에 실패한다. 보고가 그 module을 알려 주며, 그 module을 삭제하거나 import하는 PR이 모든 branch를 고친다.
- **Module without an importer**: 어떤 code도 import하기 전에 module을 추가한 PR은 검사에서 실패한다. 작성자는 그 module을 처음 import하는 PR에서 module을 추가한다.
- **Unrendered component**: component는 reached module이 import하는 동안, 어떤 route도 render하지 않더라도 reached로 남는다. import한 이름을 그 파일이 쓰지 않으면 ESLint의 unused-variable 규칙이 그 import를 보고한다.
- **Last import in the e2e trees**: `e2e/`나 `e2e-agent/`에서 `react/src` module의 마지막 import를 지운 PR은 `react/` 아래를 전혀 바꾸지 않아도 그 module을 unused로 만든다.

## 출처

- #11941 — unused module을 삭제하고 검사를 추가한 issue.
- #11852 — unused module을 나열한 구조 검토.
- `.claude/rules/no-unused-modules.md` — 작업 절차.
- 2026-12-18 결정.

관련: [ADR 0003](0003-committed-search-index-artifact.ko.md)(`react/src/generated/` 아래에 commit하는 search index), [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md)(같은 검토에서 나온 lint 규칙의 baseline), [ADR 0058](0058-unused-export-lint-rule-for-react-src.ko.md)(아무도 import하지 않는 export를 보고하는 lint 규칙).

## 용어

| 용어           | 뜻                                                                                                                                                                                                                |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| entry point    | app이 시작하는 파일이다. `react/index.html`이 `react/src/index.tsx`를 load하고, app이 실행하는 모든 module은 이 파일에서 직접 또는 다른 module을 거쳐 import된다.                                                 |
| checked module | `react/src` 아래의 파일 중 reached가 아닐 때 검사가 보고하는 파일이다. test-only file이 아니고 generated output도 declaration 파일도 아닌 script나 stylesheet다.                                                  |
| test-only file | `react/src`에서 test를 위해 있는 파일이다. `*.test.*`, `*.spec.*`, `*.stories.*` script, `setupTests.ts`, 그리고 `__test__/`, `__tests__/`, `__fixtures__/`, `__mocks__/`, `__snapshots__/` 아래의 파일이 그렇다. |
| reached        | entry point나 `e2e/`, `e2e-agent/` 아래의 code에서 세는 import가 이어져 닿는 파일의 상태다.                                                                                                                       |
| unused module  | reached가 아닌 checked module이다. unit test가 import하더라도 app은 이 module을 load하지 않는다.                                                                                                                  |
