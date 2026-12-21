# 0054 — ESLint suppressions baseline for new lint rules

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- 기존 코드가 이미 위반하는 lint 규칙을 켜는 PR은 그 규칙을 `error`로 켜고 [baseline](#용어)을 기록한다. `react/eslint-suppressions.json`과 `packages/backend.ai-ui/eslint-suppressions.json`이 파일별·규칙별로 그 파일에 있던 위반 수를 담는다. ESLint는 한 파일의 규칙 위반이 그 수 안에 있는 동안 그 파일을 통과시킨다.
- baseline은 줄어들기만 한다. PR은 baseline이 이미 담고 있는 규칙의 위반을 추가하지 않으므로 규칙의 모든 파일에 걸친 합계는 그대로이거나 줄고, 규칙은 그 규칙을 켜는 PR에서만 baseline에 들어온다. `.claude/rules/eslint-bulk-suppressions.md`가 이를 적고, PR 작성자와 reviewer가 `eslint-suppressions.json` diff에서 검사한다.
- `lint:prune`이 고친 위반과 삭제된 파일을 baseline에서 지운다. 고친 위반을 기록에 남긴 실행은 `lint:ci`와 `lint:files`가 실패시키고, lint-staged가 실행하는 `lint` script는 실패시키지 않는다.

## Context

- **Rules without a check**: CLAUDE.md, `.github/instructions/react.instructions.md`, `.claude/rules/`에는 `'use memo'` 지시어나 새 `useMemo` 금지처럼 어떤 lint 규칙도 검사하지 않는 규칙이 적혀 있다. epic #11852의 구조 검토는 규칙마다 기존 위반을 약 20개에서 약 300개까지 셌다(#11945~#11950).
- **No warning stage**: 모든 package가 `--max-warnings=0`으로 lint한다. 그래서 `warn`으로 켠 규칙은 첫 warning에서 실패하고, `error`로 켠 규칙은 기존 위반마다 실패한다.
- **Per-site disables**: ADR 0051은 기존 위반 32곳을 각각 `eslint-disable` 주석 하나로 남겼다. 위반이 수백 곳인 규칙이라면 source 파일에 그런 주석이 수백 개 붙는다.
- **ESLint bulk suppressions**: ESLint 9.24가 [bulk suppressions](#용어)를 추가했다. workspace는 `pnpm-workspace.yaml` catalog에서 ESLint를 `^10.16.0`으로 고정한다.

## 설계도

```mermaid
flowchart LR
  scripts["lint:suppress와 lint:prune"] -- "현재 위반 수" --> baseline["eslint-suppressions.json<br/>package 디렉터리 안"]
  src["Source 파일"] -- "파일별·규칙별 위반" --> eslint["package 디렉터리에서 실행하는 ESLint<br/>lint, lint:ci, lint:files, lint-staged"]
  baseline -- "파일별·규칙별 허용 수" --> eslint
  eslint -- "허용 수를 넘은 파일: exit 1<br/>허용 수보다 적은 파일: exit 2" --> lintResult["Lint 결과"]
```

## Decision

### 1. Baseline 파일

| 항목     | 값                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Files    | `react/eslint-suppressions.json`과 `packages/backend.ai-ui/eslint-suppressions.json`이며 commit한다. 빈 baseline은 `{}`다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Location | ESLint는 작업 디렉터리에서 `eslint-suppressions.json`을 읽는다. 모든 lint 진입점이 package 디렉터리에서 ESLint를 실행한다. `lint`, `lint:ci`, `lint:files` script, 두 lint-staged 명령(`pnpm run --prefix ./react lint`, `pnpm run --prefix ./packages/backend.ai-ui lint`), `scripts/verify.sh`의 Lint lane, `vitest-react.yml`과 `vitest-backend-ai-ui.yml`의 lint job이다. 어느 것도 이를 위한 flag를 넘기지 않는다.                                                                                                                                                                                                                                                                                                        |
| Shape    | package 디렉터리 기준 상대 파일 경로, 그 아래 rule id, 그 아래 `{ "count": N }`이며 `N`은 1 이상의 정수다. 파일은 `lint:suppress`와 `lint:prune`이 쓴다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Matching | ESLint는 파일별·규칙별로 한 실행의 위반과 기록된 수를 비교한다. 수 이하이면 ESLint가 그 위반을 모두 숨긴다. 수를 넘으면 ESLint가 그 파일의 그 규칙 위반을 모두 보고한다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Severity | ESLint는 `error` 위반만 기록하고 숨기므로, baseline이 있는 규칙은 `error`로 둔다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Packages | baseline은 `react/`와 `packages/backend.ai-ui/`에만 있다. `packages/eslint-config-bai`에 추가한 규칙은 그 설정을 확장하는 모든 package에 적용되므로, baseline이 없는 package(`backend.ai-review-overlay`, `backend.ai-client`, `backend.ai-agent-cli`)의 위반은 같은 PR에서 고치거나, 규칙을 react와 BUI 설정에만 연결한다.                                                                                                                                                                                                                                                                                                                                                                                                    |
| Rule id  | ESLint는 rule id 단위로 세므로, baseline이 있는 제한은 자기 rule id를 가진다. 이 저장소에서는 core 규칙 `no-restricted-syntax`와 `no-restricted-imports`가 각각 서로 관계없는 여러 제한을 담고 있으므로, 둘 다 baseline 항목을 갖지 않는다. 이 두 규칙의 제한 가운데 baseline이 필요한 것은 `packages/eslint-config-bai`의 custom rule처럼 자기 id를 받는다. id가 제한 하나만 담는 규칙은 이름과 관계없이 항목을 가질 수 있다. `react-hooks/exhaustive-deps`로 설정한 `@eslint-community/eslint-comments/no-restricted-disable`이 그런 규칙이다. 이 규칙이 함께 보고하는, 규칙 이름을 적지 않은 disable 주석은 `@eslint-community/eslint-comments/no-unlimited-disable`에서 baseline 없이 error이므로 수가 이를 숨기지 못한다. |

### 2. 규칙을 baseline과 함께 추가

1. 작성자가 `react/eslint.config.js`나 `packages/backend.ai-ui/eslint.config.js`에서 규칙을 `error`로 켠다.
2. 작성자가 규칙마다 한 번씩 `pnpm --prefix react run lint:suppress <rule-id>`나 `pnpm --prefix packages/backend.ai-ui run lint:suppress <rule-id>`를 실행한다. ESLint가 그 규칙의 현재 위반을 package의 baseline에 기록한다.
3. 작성자가 설정 변경과 baseline을 같은 PR에 commit한다.

### 3. Baseline 줄이기

- **Prune command**: `pnpm --prefix <package> run lint:prune`은 package를 lint하고, 각 항목을 파일의 현재 수로 낮추고, 0이 된 항목과 더 이상 없는 파일의 항목을 지운다.
- **Unpruned entry**: 기록된 수보다 위반이 적은 파일을 찾은 `lint:ci`나 `lint:files` 실행은 새 위반도 함께 찾았더라도 "There are suppressions left that do not occur anymore"와 함께 exit 2로 끝난다.
- **lint-staged exception**: lint-staged가 package 전체에 실행하는 `lint` script는 `--pass-on-unpruned-suppressions`를 넘긴다. 그래서 `main`에 너무 큰 수가 남아도 모든 commit이 멈추지는 않고, 누군가 `lint:prune`을 실행할 때까지 CI의 `lint:ci` job이 실패한다.
- **Files not linted**: ESLint는 한 실행이 lint한 파일에서만 수를 비교한다. verify.sh의 Lint lane은 바뀐 파일만 lint하므로, 다른 파일에 기록된 고친 위반은 CI의 전체 `lint:ci` 실행에서 드러난다.
- **Deleted file**: ESLint는 삭제된 파일을 lint하지 않으므로 그 항목은 `lint:prune`만 지운다. 파일을 삭제하는 PR이 `lint:prune`을 실행한다.

### 4. Baseline 증가

| 항목            | 값                                                                                                                                                                                      |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Existing rule   | PR은 `main`의 baseline이 이미 담고 있는 규칙의 위반을 추가하지 않는다. 작성자는 새 위반을 고치고, 기록하지 않는다. 그래서 한 baseline의 모든 파일에 걸친 규칙 합계는 그대로이거나 준다. |
| Moved violation | 다른 파일로 옮겨 간 위반은 규칙 합계를 바꾸지 않는다. 작성자가 `lint:suppress <rule-id>`를 다시 실행한 뒤 `lint:prune`을 실행하면, 위반이 새 파일 아래에 기록되고 이전 항목이 지워진다. |
| New rule        | `main`의 baseline에 없는 규칙은 `<package>/eslint.config.js`나 `packages/eslint-config-bai/`에서 그 규칙을 켜는 PR만 기록한다.                                                          |
| Check           | PR 작성자와 reviewer가 `main` 대비 `eslint-suppressions.json`의 diff를 읽는다. 둘을 비교하는 script, `verify.sh` lane, CI step은 없다.                                                  |

## 대안과 기각 사유

- **Per-site disable comments as in ADR 0051**: 새 도구가 필요 없다. 기각했다. `'use memo'` 같은 규칙은 주석을 약 300개 추가하고, 각 주석은 누군가 그 줄을 고칠 때까지 source에 남는다.
- **Warning first, error later**: 규칙이 실패 없이 보인다. 기각했다. `--max-warnings=0`이 warning을 실패로 만들고, 한 규칙을 위해 이를 완화하면 다른 모든 규칙의 warning도 통과한다.
- **Baselines for the shared `no-restricted-*` rules**: 새 제한을 기존 selector 목록에 넣을 수 있다. 기각했다. 공유 id의 수는 그 파일에서 그 id에 묶인 모든 제한의 위반을 숨기고, 그 id에 두 번째 제한은 introduce할 수 없다.
- **Fix every violation before turning a rule on**: baseline 파일이 필요 없다. 기각했다. 수정이 여러 PR에 걸쳐 들어가는 동안 규칙은 검사하지 않은 채로 남고, 그 사이 새 위반이 계속 들어온다.
- **A script that fails `verify.sh` and CI on growth**: 규칙별 합계를 base branch와 비교하는 script는 reviewer 없이 증가를 잡는다. 기각했다. 적어 둔 규칙과 baseline diff의 review를 먼저 써 본다. PR이 baseline을 늘리는 것이 보이면 script를 추가한다.

## Consequences

- **New violations**: 규칙을 baseline과 함께 추가한 PR부터 그 규칙의 새 위반은 lint-staged, `verify.sh`, CI에서 실패한다.
- **Trade between files**: 한 파일에 위반을 추가하면서 다른 파일의 같은 규칙 위반을 고친 PR은 규칙 합계를 그대로 두므로, 합계에는 새 위반이 드러나지 않는다. reviewer가 diff에서 파일별 수를 읽는다.
- **Stale count on main**: 같은 항목을 각각 하나씩 prune한 두 PR은 같은 변경으로 merge되어 파일의 위반보다 큰 수를 남긴다. 누군가 `main`에서 `lint:prune`을 실행할 때까지 그 파일에는 에러 없이 위반이 늘 수 있고, 모든 PR의 `lint:ci` job이 실패한다.
- **Growth without a failure**: `lint:suppress <rule-id>`는 그 규칙 위반이 있는 모든 파일의 현재 수를 쓰므로, 다시 실행하면 관계없는 파일의 새 위반도 기록한다. 규칙 합계를 늘린 PR을 실패시키는 것이 없으므로, 이는 `eslint-suppressions.json` diff에만 드러난다.
- **Merge block through ci-gate**: `main`의 유일한 required check인 `ci-gate`는 head commit의 `pull_request` workflow 중 하나라도 실패하면 실패한다. 그래서 `vitest-react.yml`이나 `vitest-backend-ai-ui.yml`에서 실패한 `lint:ci` 실행은 merge를 막는다.

## 출처

- #11944 — baseline을 추가하는 issue.
- #11852 — 규칙을 나열한 구조 검토(#11945~#11950이 규칙을 추가한다).
- [ESLint bulk suppressions](https://eslint.org/docs/latest/use/suppressions) — upstream 기능.
- `.claude/rules/eslint-bulk-suppressions.md` — 작업 절차.
- 2026-12-16 결정.

관련: [ADR 0051](0051-suspense-boundary-placed-by-the-caller.ko.md)(한 제한의 기존 위반에 붙인 per-site disable).

## 용어

| 용어              | 뜻                                                                                                                                                                                              |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| baseline          | package의 `eslint-suppressions.json`이다. 파일마다 규칙별 `error` 위반 수를 담고, ESLint가 lint 실행마다 이 수와 비교한다.                                                                      |
| bulk suppressions | 기존 위반을 파일에 기록하고(`--suppress-rule`, `--suppress-all`), 이후 실행에서 파일이 그 수 안에 있는 동안 위반을 숨기며, 기록된 수를 낮추거나 지우는(`--prune-suppressions`) ESLint 기능이다. |
