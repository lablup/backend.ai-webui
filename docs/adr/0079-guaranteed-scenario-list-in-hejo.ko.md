# 0079 — Guaranteed scenario list in hejo

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- [보장할 시나리오](#용어)의 목록은 [hejo](#용어)에 서비스와 기능별로 등록한다. 화면 동작의 테스트와 그 이름 `@sc:<feature>.<action>` 은 저장소의 태그에 둔다.
- 시나리오 이름이 목록의 항목과 테스트를 잇는다.
- 이 결정은 [ADR 0071](0071-e2e-scenarios-as-tagged-tests.ko.md)의 일부를 대신한다. Summary의 **시나리오는 그 태그를 단 테스트가 정의한다**와 **시나리오 목록을 따로 두지 않는다**, Decision 1절의 **시나리오의 원본은 테스트다**, 기각한 대안 **A scenario list in a document** 이다. 2절(시나리오 파일 분리)과 3절(명령과 라우트 검사), 1절의 태그와 `test.fixme` 는 그대로 발효 중이다.

## Context

- **Tags only**: ADR 0071은 태그를 단 테스트만 시나리오의 원본으로 둔다.
- **Missing scenarios**: 이 저장소의 태그는 API나 CLI로만 확인하는 시나리오를 담지 못하고, 테스트가 없는 시나리오는 빈 `test.fixme` 를 여기에 먼저 써야만 담는다.
- **Team platform**: 팀 내부 작업 플랫폼인 hejo가 이제 보장할 시나리오를 서비스와 기능별로 등록한다.

## 설계도

```mermaid
flowchart LR
  list["hejo<br/>보장할 시나리오"]
  specs["*.scenario.spec.ts<br/>시나리오 태그"]
  routes["routes.tsx"]
  exclusions["scenario-exclusions.json"]
  check["e2e:scenarios check"]
  list <-->|"시나리오 이름"| specs
  specs -->|"태그"| check
  routes -->|"화면 라우트"| check
  exclusions -->|"제외 이유"| check
```

## Decision

### 1. 목록은 hejo에, 테스트는 태그에 둔다

- **List**: 어떤 시나리오를 보장하는지는 hejo가 정한다.
- **Tests**: 화면 동작의 테스트와 그 `@sc:<feature>.<action>` 태그는 이 저장소에 둔다.
- **Name**: 목록과 태그는 같은 이름을 쓴다. 이름은 한 번 쓰면 바꾸지 않으므로(`e2e/README.md`) 이 연결이 유지된다.

### 2. 태그에만 있는 시나리오

- **Test run**: 테스트는 지금처럼 실행한다.
- **Guaranteed**: 보장할 시나리오면 작성자가 태그의 이름으로 목록에 등록한다.
- **Not guaranteed**: 아니면 작성자가 `@scenario` 와 `@sc:` 태그를 모두 떼고 테스트를 시나리오 파일이 아닌 spec으로 옮긴다.
- **Last scenario of a route**: 시나리오가 필요 없는 화면이면 작성자가 라우트와 이유를 `e2e/scenario-exclusions.json` 에 적는다. 필요한 화면이면 그 라우트에 다른 시나리오나 `test.fixme` 를 둔다.

### 3. 목록에만 있는 시나리오

- **No test yet**: 시나리오는 테스트가 없는 상태로 목록에 남는다. 테스트를 쓰는 사람은 목록의 이름을 그대로 쓴다.
- **Cannot run**: 실행할 수 없는 시나리오는 지금처럼 이유를 적은 `test.fixme` 다.
- **Uncovered route**: 화면 라우트에 태그 달린 시나리오가 없어 `check` 가 실패하면, 작성자가 이유를 적은 `test.fixme` 를 목록의 이름으로 둔다.
- **API or CLI only**: API나 CLI로만 확인하는 시나리오는 목록에만 있고, 이 저장소에 태그나 `test.fixme` 를 두지 않는다.

### 4. 목록과 태그를 비교하는 명령은 두지 않는다

- **Check**: `pnpm run e2e:scenarios check` 는 지금처럼 태그, 라우트, `e2e/scenario-exclusions.json` 을 읽는다.

## 대안과 기각 사유

- **Tags as the only source**: 이름과 테스트가 한 곳에 있다. API나 CLI로만 확인하는 시나리오를 담지 못하고, 테스트가 없는 시나리오는 이 저장소에 빈 `test.fixme` 를 먼저 써야만 담겨 기각한다.
- **A list in a repository document**: 저장소를 읽는 사람은 누구나 볼 수 있다. ADR 0071이 든 대로 테스트와 어긋나고, 다른 저장소의 결과와 함께 볼 수 없어 기각한다.
- **A list in hejo without tags**: 이름을 한 곳에만 적는다. 어느 테스트가 어느 시나리오인지 저장소에서 알 수 없게 되어 기각한다.

## Consequences

- **Undetected differences**: 목록에만 있거나 태그에만 있는 이름을 알려 주는 것이 없다.
- **Route coverage**: `check` 는 태그 달린 시나리오도 제외 항목도 없는 화면 라우트를 실패로 보므로, 목록에만 있는 시나리오로는 통과하지 못한다.
- **Outside readers**: 저장소는 공개이고 hejo는 내부용이라, 팀 밖의 기여자는 목록을 읽을 수 없다.

## 출처

- #11969 (epic), 2027-01-02.
- 관련: [ADR 0071](0071-e2e-scenarios-as-tagged-tests.ko.md), `e2e/README.md`.

## 용어

| 용어                | 뜻                                                                                            |
| ------------------- | --------------------------------------------------------------------------------------------- |
| Guaranteed scenario | 사용자가 하는 일 하나인 시나리오 가운데, 제품이 계속 동작하게 해야 한다고 팀이 등록한 것이다. |
| hejo                | 팀 내부의 작업 플랫폼이다.                                                                    |
