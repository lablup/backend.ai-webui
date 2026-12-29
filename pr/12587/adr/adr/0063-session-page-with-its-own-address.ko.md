# 0063 — A session page with its own address next to the session drawer

> [ADR 0070](0070-session-drawer-as-a-summary-opened-from-list-rows.ko.md)이 Decision 4절의 **Behaviour** 를 대신한다. 목록의 행은 옆 창을, 세션 이름은 페이지를 열고, 옆 창은 표가 없는 요약이다. `?sessionDetail=` 는 계속 옆 창을 연다.

## Summary

- 세션을 보는 화면은 둘이다. 옆 창(`SessionDetailDrawer`)은 요약이고, 세션 페이지는 문제의 원인을 확인하는 곳이다.
- 페이지는 컴포넌트 `SessionDetailPage` 하나이고 세 콘솔의 세션 목록 아래에 있다.
- 고른 탭은 URL 의 `?tab=` 에 둔다.

## Context

- **Drawer only**: 세션은 목록 위의 `?sessionDetail=` 로만 열 수 있어, 잠깐 확인하는 일과 원인을 찾는 일이 같은 좁은 창에 섞였다.
- **Three consoles**: 사용자, 프로젝트 관리자, 관리자 콘솔에 각각 세션 목록이 있다.

## 설계도

```mermaid
flowchart LR
  user["/project/:projectName/session/:sessionId"]
  projectAdmin["/project/:projectName/admin/session/:sessionId"]
  admin["/admin/session/:sessionId"]
  page["SessionDetailPage"]
  user -->|"sessionId, 현재 project"| page
  projectAdmin -->|"sessionId, 현재 project"| page
  admin -->|"sessionId, project = null"| page
```

## Decision

### 1. 세 콘솔이 쓰는 페이지 하나

- **Route**: 페이지는 각 세션 목록 route 의 `:sessionId` 하위 route 이고 그 route 의 `menuKey` 와 접근 권한을 그대로 쓴다.
- **Project context**: 페이지는 ADR 0001 대로 URL 공간에서 project 를 정한다. `/admin` 아래는 `null`, 그 밖은 현재 project 다.
- **Other project**: 페이지는 다른 project 의 세션에 옆 창과 같은 경고를 보인다.

### 2. 머리와 탭

- **Header**: 페이지는 이름, 상태, 시작 시각, 경과 시간, 로그 보기, 종료를 보인다.
- **Owner**: 보는 사람이 소유자가 아니면 머리에 소유자를 적고, 서버가 소유자를 주지 않으면 `-` 를 보인다.
- **Tab state**: 페이지는 module 수준의 `tabParser` 와 `useTabQuerySnapshot` 으로 탭을 `?tab=` 에 둔다(ADR 0021). 모르는 값은 첫 탭으로 읽고, 뒤로 가기는 앞 탭으로 돌아간다.
- **Breadcrumb**: route 는 `hideBreadcrumb` 를 두고, 페이지는 세션 이름으로 끝나는 경로 표시를 그린다.

### 3. 접근할 수 없는 세션

- **Notice**: 페이지는 거부됐거나 없거나 UUID 가 아닌 id 에 안내를 보인다.
- **Expected errors**: 페이지는 `_forbidden`, `_not-found` 에러 코드와 null 세션을 직접 처리한다(ADR 0049). `session` field 의 다른 에러는 에러 경계로 던진다.

### 4. 옆 창 유지

- **Behaviour**: 옆 창과 `?sessionDetail=` 는 이전처럼 동작한다.
- **Shared parts**: 두 화면은 컴포넌트를 함께 쓰고 fragment 는 각자 선언한다.

## 대안과 기각 사유

- **Page only**: 유지할 화면이 하나다. 상태를 확인하려고 행을 열 때 목록을 벗어나게 되어 기각했다.
- **Drawer only, made wider**: 새 route 가 없다. 기록 표와 사용량 그래프에는 전체 폭과 주소로 공유할 수 있는 화면이 필요해 기각했다.
- **One top-level route `/session/:sessionId`**: route tree 의 항목이 하나다. 콘솔, 메뉴 선택, 프로젝트 context 가 URL 공간에서 정해지므로 기각했다.

## Consequences

- **Entry points**: 세션 목록과 시작 알림의 이름, 옆 창의 단추가 이 페이지로 간다.
- **More tabs**: 이후 더하는 세션의 기록은 이 페이지의 `?tab=` 값 하나다.

## 출처

- #11969 (epic), 2026-12-24.

관련: [ADR 0001](0001-explicit-project-prop-contract.ko.md), [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.ko.md), [ADR 0049](0049-error-boundary-fallback-policy.ko.md).
