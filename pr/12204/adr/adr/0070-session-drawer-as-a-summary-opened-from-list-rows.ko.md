# 0070 — Session drawer as a summary opened from list rows

## Summary

- 세션 목록의 행은 세션 옆 창(`SessionDetailDrawer`)을 열고, 세션 이름은 세션 페이지로 가는 링크다.
- 옆 창은 요약이고, 기록과 표는 `SessionDetailPage` 의 탭에 둔다.
- 이 문서는 [ADR 0063](0063-session-page-with-its-own-address.ko.md)의 Decision 4절에서 **Behaviour** 만 대신한다.

## Context

- **Earlier rule**: ADR 0063은 옆 창 옆에 세션 페이지를 두고 옆 창은 전처럼 동작하게 했다. 이름을 누르면 옆 창이 열렸고, 옆 창에는 커널과 감사로그 표가 있었다.

## 설계도

```mermaid
flowchart LR
  lists["세 콘솔의 세션 목록과<br/>대기 목록"]
  notice["시작 알림"]
  others["대시보드 패널 등<br/>다른 화면"]
  owners["에이전트 상세, 배포의 복제본,<br/>세션 모니터"]
  drawer["SessionDetailDrawer"]
  page["SessionDetailPage"]
  lists -->|"행: ?sessionDetail="| drawer
  lists -->|"이름 링크: :sessionId"| page
  notice -->|"이름 링크: :sessionId"| page
  others -->|"?sessionDetail="| drawer
  owners -->|"자기 상태의 sessionId"| drawer
  drawer -->|"단추: :sessionId"| page
```

## Decision

### 1. 옆 창은 요약이다

- **Content**: 옆 창은 이름과 상태, 세션 페이지로 가는 단추, 세션 동작 단추, 소유자, 경과 시간, 사용량이나 대기 사유, 세션 항목을 보인다.
- **Page only**: 커널, 감사로그, 스케줄링 기록 표는 `SessionDetailPage` 의 탭이다. 옆 창에는 스케줄링 기록 창을 여는 단추를 남긴다.

### 2. 행과 이름은 다른 화면을 연다

- **Lists**: 세 콘솔의 세션 목록과 대기 목록에서 행은 클릭이나 키보드로 옆 창을 연다(`getRowOpenProps`).
- **Name**: 이름은 지금 콘솔의 세션 페이지 주소를 가진 링크다. 시작 알림의 이름도 같다.

### 3. 옆 창을 여는 다른 방법은 그대로다

- **Address**: `?sessionDetail=` 는 옆 창을 연다. 대시보드 패널과 이 값을 넣는 다른 화면도 같다.
- **Own state**: 에이전트 상세(`AgentSessions`), 배포의 복제본(`DeploymentReplicasCard`), 세션 모니터(`SessionMonitorDetailDrawer`)는 자기 상태로 `SessionDetailDrawer` 를 연다.

## 대안과 기각 사유

- **Name opens the drawer**: 사용자의 습관이 유지된다. 목록에서 페이지로 가는 링크가 없어지고 새 탭으로 열 수 없어 기각한다.
- **Tables in the drawer too**: 원인을 확인할 때 페이지를 옮기지 않아도 된다. 같은 표가 두 화면에 있고 그중 하나는 좁아 기각한다.

## Consequences

- **Changed click**: 세션 이름을 누르면 목록을 떠난다.
- **New lists**: 새 세션 목록은 행에 `getRowOpenProps` 를 주고 이름은 페이지로 가는 링크로 둔다.

## 출처

- #11969 (epic), 2026-12-24.

관련: [ADR 0063](0063-session-page-with-its-own-address.ko.md).
