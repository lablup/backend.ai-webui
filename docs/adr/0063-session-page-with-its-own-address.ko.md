# 0063 — A session page with its own address next to the session drawer

## Summary

- 세션을 보는 화면은 둘이다. 옆 창(`SessionDetailDrawer`)은 요약이고, 세션 페이지는 문제의 원인을 확인하는 곳이다.
- 페이지는 컴포넌트 `SessionDetailPage` 하나이고 세 콘솔의 세션 목록 아래에 있다.
- 고른 탭은 URL 의 `?tab=` 에 둔다.

## Context

- **옆 창 하나**: 세션은 목록 위의 `?sessionDetail=` 로만 열 수 있어, 잠깐 확인하는 일과 원인을 찾는 일이 같은 좁은 창에 섞였다.
- **세 콘솔**: 사용자, 프로젝트 관리자, 관리자 콘솔에 각각 세션 목록이 있다.

## Diagram

```mermaid
flowchart LR
  user["/project/:projectName/session/:sessionId"]
  projectAdmin["/project/:projectName/admin/session/:sessionId"]
  admin["/admin/session/:sessionId"]
  page["SessionDetailPage"]
  user --> page
  projectAdmin --> page
  admin --> page
```

## Decision

### 1. One page for three consoles

페이지는 각 세션 목록 route 의 `:sessionId` 하위 route 이고 그 route 의 `menuKey` 와 접근 권한을 그대로 쓴다. 프로젝트 context 는 ADR 0001 대로 URL 공간에서 정한다. `/admin` 아래는 `null`, 그 밖은 현재 프로젝트다. 다른 프로젝트의 세션은 옆 창과 같은 경고를 보인다.

### 2. Header and tabs

머리에는 이름, 상태, 소유자(보는 사람이 아닌 경우만), 시작 시각, 경과 시간, 로그 보기, 종료를 둔다. 내용은 그 아래 탭에 두고 탭은 `?tab=` 으로 정하며, 모르는 값은 첫 탭으로 읽는다. 페이지는 `hideBreadcrumb` 를 두고 세션 이름으로 끝나는 경로 표시를 직접 그린다.

### 3. Inaccessible session

거부됐거나 없거나 UUID 가 아닌 id 는 페이지 안의 안내를 보인다. `_forbidden`, `_not-found` 에러 코드와 null 세션은 예상한 결과이며 페이지에서 처리한다(ADR 0049). 그 밖의 에러는 에러 경계로 간다.

### 4. The drawer stays

옆 창과 `?sessionDetail=` 의 동작은 그대로다. 두 화면은 컴포넌트를 함께 쓰고 fragment 는 각자 선언한다.

## Rejected alternatives

- **페이지만**: 유지할 화면이 하나다. 상태를 확인하려고 행을 열 때 목록을 벗어나게 되어 기각했다.
- **옆 창만 넓히기**: 새 route 가 없다. 기록 표와 사용량 그래프에는 전체 폭과 주소로 공유할 수 있는 화면이 필요해 기각했다.
- **최상위 route `/session/:sessionId` 하나**: route tree 의 항목이 하나다. 콘솔, 메뉴 선택, 프로젝트 context 가 URL 공간에서 정해지므로 기각했다.

## Consequences

- **탭 추가**: 이후 더하는 세션의 기록은 이 페이지의 `?tab=` 값 하나다.

## Sources

- #11969 (epic), 2026-12-24.

Related: [ADR 0001](0001-explicit-project-prop-contract.ko.md), [ADR 0049](0049-error-boundary-fallback-policy.ko.md).
