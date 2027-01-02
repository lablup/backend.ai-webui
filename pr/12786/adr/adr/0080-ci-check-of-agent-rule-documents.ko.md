# 0080 — CI check of agent rule documents

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `AGENTS.md`, `CLAUDE.md`, `.claude/rules/`를 바꾸는 PR에서 CI가 [규칙](#용어) 하나의 길이와 문서의 길이를 검사한다. 새로 쓰거나 바꾼 규칙만 길이 검사를 받는다.
- `.claude/rules/`의 모든 파일은 `paths` frontmatter를 가진다. 모든 session이 읽어야 하는 파일만 `scripts/check-rule-paths.mjs`의 예외 표에 이유와 함께 둔다.
- 길이 검사는 `lablup/backend.ai`의 `doclint`를 commit 하나로 고정해서 쓴다.

## Context

- **Rule documents**: agent는 저장소에서 작업할 때 `AGENTS.md`, `CLAUDE.md`, 그리고 `.claude/rules/`의 파일을 지시로 읽는다.
- **Path scope**: Claude Code는 `paths`가 있는 rule file을, 그 경로에 맞는 파일을 읽는 session에만 싣는다. `paths`가 없는 rule file은 모든 session에 싣는다.
- **Unscoped rule files**: `paths`가 없는 rule file이 많아서, 문서만 고치는 session도 화면 component 규칙을 읽고 있었다.
- **No length check**: 규칙 하나와 문서의 길이를 검사하는 것이 없다. 규칙 하나에 결정의 이유까지 적으면 agent가 매 session 읽는 글이 늘어난다.
- **Existing long rules**: 기존 문서에는 이미 긴 규칙이 많다. 모든 규칙을 한꺼번에 검사하면 문서를 한 줄 고치는 PR도 실패한다.

## 설계도

```mermaid
flowchart LR
  pr["PR의 merge commit"] -- "HEAD^1과 달라진 rule document" --> lint["scripts/doclint.sh<br/>고정한 doclint"]
  config["doclint.yaml"] -- "대상 경로와 글자 수 기준" --> lint
  pr -- ".claude/rules의 모든 파일" --> paths["scripts/check-rule-paths.mjs"]
  exempt["예외 표"] -- "paths 없이 두는 파일" --> paths
  lint -- "기준을 넘은 규칙과 문서" --> job["Rule documents workflow"]
  paths -- "paths가 없는 파일, 낡은 예외" --> job
  job -- "실패한 pull_request workflow" --> gate["ci-gate"]
```

## Decision

### 1. 길이 기준

대상은 모든 폴더의 `AGENTS.md`와 `CLAUDE.md`, 그리고 `.claude/rules/`의 문서다. 기준은 root `doclint.yaml`의 `rules`에 둔다.

| 항목      | key                 | 값       | 결과                                                                                                                             |
| --------- | ------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 규칙 하나 | `max_rule_chars`    | 120자    | 새로 쓰거나 바꾼 규칙이 넘으면 실패한다                                                                                          |
| 문서 안내 | `notice_file_chars` | 8,000자  | 이 값을 처음 넘게 만든 PR은 실패한다. 이미 넘었고 20,000자 이하인 문서는 `review:` 줄로 알리기만 한다                            |
| 문서 상한 | `max_file_chars`    | 20,000자 | 바뀐 후 이 값을 넘고 전보다 길어진 문서는 실패한다. 전에 이 값 이하였던 문서도 같다. 넘었지만 길어지지 않은 문서는 알리기만 한다 |

`UI-COMMON`, `BAI-AGENT` 표시 사이의 생성 블록은 세지 않는다.

### 2. 비교 대상

- **Changed rules only**: 검사는 `--base HEAD^1`로 실행하고, 이전 문서에 같은 글이 없는 규칙만 길이를 본다. 옛 긴 규칙이 남은 문서의 다른 줄을 고치는 PR은 통과한다.
- **No base, no rule check**: `--base` 없이 실행하면 `doclint`는 규칙 길이를 검사하지 않고 8,000자를 넘은 문서를 알리기만 한다.

### 3. rule file의 `paths`

- **Required paths**: `.claude/rules/` 아래 모든 `.md` 파일은 비어 있지 않은 `paths` frontmatter를 가진다. `scripts/check-rule-paths.mjs`가 검사한다.
- **Exemption table**: `paths` 없이 두는 파일은 script 안의 표에 이유와 함께 적는다. 표의 파일이 없거나 그 파일에 `paths`가 생기면 검사가 실패한다.

| 예외 파일                 | 이유                                    |
| ------------------------- | --------------------------------------- |
| `adr.md`                  | 어떤 code를 바꾸든 먼저 읽는다          |
| `review-ignored-paths.md` | review는 diff를 읽고 파일을 열지 않는다 |

### 4. 고정한 doclint

- **Single pin**: `scripts/doclint.sh`가 `github.com/lablup/backend.ai/tools/doclint`의 commit 하나를 `go install`로 설치해 실행한다. commit은 이 파일에만 적고, `PATH`에 있는 `doclint`는 쓰지 않는다.
- **Install location**: script는 binary를 gitignore된 `node_modules/.cache/doclint/<commit>/`에 두고 다시 쓴다.

### 5. 실행 위치

- **Workflow**: `.github/workflows/rule-docs.yml`은 rule document, `doclint.yaml`, 두 script, workflow 자신이 바뀐 PR에서만 실행하고 두 검사를 모두 실행한다.
- **Local verification**: `scripts/verify.sh`는 `paths` 검사만 실행한다. 길이 검사는 Go가 필요해서 `scripts/doclint.sh check --base <ref>`로 따로 실행한다.

## 대안과 기각 사유

- **모든 규칙 검사**: 문서 전체가 기준을 지킨다는 장점이 있다. 옛 긴 규칙을 모두 고치기 전에는 문서를 바꾸는 PR이 전부 실패하므로 기각한다.
- **편집 직후 hook이나 pre-commit hook**: 작성자가 더 일찍 안다. 모든 작업 환경에 Go와 `doclint`가 필요해지므로 기각한다.
- **`PATH`의 `doclint` 사용**: 설치 단계가 없다. 환경마다 version이 달라 같은 문서의 결과가 달라지므로 기각한다.
- **이 저장소에 길이 검사 script 작성**: Go가 필요 없다. 규칙을 나누는 Markdown parser를 따로 유지해야 하므로 기각한다.

## Consequences

- **Smaller sessions**: 화면 파일을 읽지 않는 session은 화면 규칙을 읽지 않는다.
- **New rule files**: rule file을 추가하는 PR은 `paths`를 정하거나 예외 표에 이유를 적어야 한다.
- **Oversized documents**: PR은 결과가 20,000자를 넘게 되는 문서를 더 길게 만들 수 없다. 이미 넘은 문서는 줄이거나 길이를 그대로 두는 PR에서만 통과한다.
- **Moved rules**: 비교는 문서마다 하므로, 긴 규칙을 다른 문서로 옮기면 새 규칙으로 검사받는다.
- **Path coverage**: script는 `paths`가 비어 있지 않은지만 보고, 경로가 실제 파일과 맞는지는 검사하지 않는다.
- **Merge block**: `main`의 유일한 required check인 `ci-gate`는 head commit의 `pull_request` workflow 중 하나라도 실패하면 실패하므로, 이 검사의 실패는 `main`의 merge를 막는다. `v2`의 merge는 GitHub이 막지 않는다.
- **Pin update**: 새 `doclint`를 쓰려면 `scripts/doclint.sh`의 commit을 바꾸고, 필요한 Go version이 올라가면 workflow의 `go-version`도 바꾼다.

## 출처

- #11969 — `v2` 브랜치를 v2 Go API로 옮기는 작업을 추적하는 issue이며 `v2` PR이 함께 가리킨다.
- [doclint](https://github.com/lablup/backend.ai/tree/555356721a98cfbe290ca7d93799bc3d49f94955/tools/doclint) — 고정한 commit의 검사 기준.
- `.claude/rules/adr.md` — 앞으로 지킬 검사를 새로 넣으면 ADR을 쓴다.
- 결정일 2027-01-02.

관련: [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md) (이미 있는 위반을 두고 새 위반만 막는 같은 방식을 ESLint에 쓴다).

## 용어

| 용어          | 뜻                                                                                                                                       |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 규칙          | `doclint`가 글자 수를 세는 단위로, 목록 항목 하나, 문단 하나, 또는 표 칸 하나다. code block, 제목, frontmatter, link 주소는 세지 않는다. |
| rule file     | `.claude/rules/` 아래의 Markdown 파일이다.                                                                                               |
| rule document | agent가 지시로 읽는 `AGENTS.md`, `CLAUDE.md`, rule file이다.                                                                             |
