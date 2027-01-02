# 0071 — E2E scenarios as tagged tests in scenario files

> [ADR 0079](0079-guaranteed-scenario-list-in-hejo.ko.md)는 이 문서에서 태그만 시나리오의 원본으로 두는 부분인 Summary의 **시나리오는 그 태그를 단 테스트가 정의한다**와 **시나리오 목록을 따로 두지 않는다**, Decision 1절의 **시나리오의 원본은 테스트다**, 기각한 대안 **A scenario list in a document**를 대신한다. 태그, `test.fixme`, Decision 2절과 3절은 그대로 발효 중이다.

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- 사용자가 하는 일 하나인 시나리오는 그 태그를 단 테스트가 정의한다. 시나리오 목록을 따로 두지 않는다.
- 시나리오 테스트는 `e2e/` 아래 `*.scenario.spec.ts` 파일에 두고, 다른 e2e spec 과 나눈다.
- `pnpm run e2e:scenarios` 는 그 태그로 시나리오를 나열하고 앱의 라우트와 대조해 검사한다.

## Context

- **No answer to what is covered**: `e2e/` 의 spec 은 화면의 세부에 따라 case 를 나눠서, 사용자가 할 수 있는 일의 전체와 그중 테스트가 지나는 것을 읽어낼 수 없다.
- **A list drifts**: 테스트 옆에 따로 둔 시나리오 목록은 테스트나 라우트가 바뀌면 낡는다.
- **Routes are known**: `react/src/routes.tsx` 가 모든 화면을 선언하고, 검색 인덱스 빌드가 이미 이를 파싱한다.

## 설계도

```mermaid
flowchart LR
  specs["*.scenario.spec.ts<br/>태그와 annotation"]
  runner["playwright test --list"]
  routes["routes.tsx"]
  exclusions["scenario-exclusions.json"]
  list["e2e:scenarios list"]
  check["e2e:scenarios check"]
  specs -->|"태그"| runner
  runner -->|"테스트 목록"| list
  runner -->|"테스트 목록"| check
  routes -->|"화면 라우트"| check
  exclusions -->|"제외 이유"| check
```

## Decision

### 1. 시나리오의 원본은 테스트다

- **Tags**: 시나리오 테스트는 `@scenario` 와 `@sc:<feature>.<action>`, 그리고 `route` annotation 을 단다. 테스트 제목이 시나리오 설명이다.
- **Pending**: 실행할 수 없는 시나리오는 이유를 적은 `fixme` annotation 을 단 `test.fixme` 다.

### 2. 시나리오 테스트는 따로 둔다

- **Files**: `*.scenario.spec.ts` 파일만 시나리오를 담고, 그 안의 모든 테스트가 시나리오다. 시나리오를 위해 새로 쓰며, 다른 spec 에는 태그를 달지 않는다.
- **Runners**: 시나리오는 Playwright 테스트다. `e2e-agent/` 에는 두지 않는다.

### 3. 명령은 runner 를 통해 태그를 읽는다

- **Collection**: 명령은 소스 글이 아니라 Playwright 가 내는 테스트 목록을 읽으므로 서버와 env 파일이 필요 없다.
- **Coverage**: 모든 화면 라우트는 시나리오가 있거나 `e2e/scenario-exclusions.json` 에 이유와 함께 적힌다.
- **Rules**: 작성 규칙은 `e2e/README.md` 에 있다. PR 에서는 라우트, `e2e/`, 명령이 바뀌면 `Typecheck` 워크플로가 `check` 를 실행한다.

## 대안과 기각 사유

- **A scenario list in a document**: 테스트가 없는 시나리오도 이름을 올릴 수 있다. 목록을 테스트와 맞춰 주는 것이 없어서 기각한다. 아직 쓰지 않은 시나리오는 테스트가 놓일 자리의 `test.fixme` 가 이름을 준다.
- **Tags on the existing specs**: 새 테스트가 필요 없다. 그 case 는 사용자가 하는 일이 아니라 화면 세부를 따르고, 요소가 보이는지만 확인하는 것이 많아 기각한다.
- **Parsing the spec sources**: runner 가 필요 없다. `describe` 블록의 태그와 공유 옵션은 runner 만 해석하므로 기각한다.

## Consequences

- **Some overlap**: 한 흐름을 시나리오 테스트와 이전 spec 이 함께 지날 수 있다.
- **New screens**: 새 화면 라우트는 시나리오나 이유를 적은 제외가 필요하고, 없으면 `check` 가 실패한다.

## 출처

- #11969 (epic), 2026-12-28.
- 관련: [ADR 0003](0003-committed-search-index-artifact.ko.md)(검색 인덱스 빌드), `e2e/README.md`, `scripts/e2e-scenarios/index.mjs`.

## 용어

- **Scenario**: 사용자가 하는 일 하나. `<feature>.<action>` 으로 이름 붙인다.
- **Screen route**: 화면을 보여 주는 앱 경로. redirect 만 하는 경로는 아니다.
