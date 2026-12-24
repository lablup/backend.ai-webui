# 0063 — Query result retention between pages

## Summary

- Relay store는 mount된 component가 쓰지 않는 query의 결과를 최근 200개까지, 각각 response가 도착한 뒤 최대 5분 동안 보관한다.
- 그 시간 안에 다시 연 page는 query가 `store-and-network`를 쓰면 마지막 결과를 바로 render하고 새 결과를 요청한다.
- page를 새로 읽지 않고 두 번째 client가 로그인하면 `react/src/RelayEnvironment.ts`가 Relay environment를 교체하므로, 새 계정은 빈 store로 시작한다.

## Context

- **Small buffer**: store는 해제된 query를 최근 20개만 보관했다. 관리자 dashboard는 query를 18~25개 실행하므로, 한 번 열면 앞서 연 모든 page의 결과를 버렸고 그 page들은 skeleton을 다시 보여 주었다.
- **No age limit**: `store-or-network` query는 결과가 store에 있는 동안 요청을 보내지 않는다. storage host permission과 project role을 읽는 hook이 이 policy를 쓰며, 다시 쓰는 결과의 나이를 제한하는 것이 없었다.
- **Account change**: logout은 page를 새로 읽고 act-as는 별도 tab에서 실행되므로 둘 다 빈 store로 시작한다. user query 뒤에 실패한 로그인은 그 계정의 결과를 다음 로그인이 쓸 store에 남긴다.

## 설계도

```mermaid
flowchart TD
  page["Page query"] -- "component가 unmount됨" --> kept["해제된 결과<br/>최근 200개, 5분"]
  kept -- "5분 안에 다시 열림" --> show["store-and-network: 마지막 결과를 보이고 새로 요청"]
  kept -- "5분보다 오래됨" --> wait["첫 방문처럼 요청"]
  signin["backend-ai-connected"] -- "다른 client가 store를 채웠음" --> fresh["새 Relay environment, TanStack Query cache 비움"]
```

## Decision

### 1. store의 한도

| Store option               | 값  | 의미                                           |
| -------------------------- | --- | ---------------------------------------------- |
| `gcReleaseBufferSize`      | 200 | 결과가 남아 있는 해제된 query의 수             |
| `queryCacheExpirationTime` | 5분 | Relay가 결과를 stale로 보고 다시 요청하는 나이 |

- **Every fetch policy**: 나이 제한은 `store-or-network`에도 적용되므로, 이 policy로 읽은 permission은 component가 mount되는 시점에 최대 5분 된 값이다.
- **Mounted components**: component가 mount되어 있는 동안에는 이 제한이 query를 다시 요청하지 않는다. 그런 component는 자기 fetch key로 갱신한다.

### 2. page가 store에서 render해도 되는 것

- **Lists and dashboards**: 첫 load에 `store-and-network`를 쓰고 갱신 중임을 보여 준다.
- **Limits a launch form checks**: `store-or-network`가 아니라 `store-and-network`를 쓴다. form은 바로 열리고 새 한도가 도착하면 그 값을 쓰며, manager가 한도를 직접 강제한다. `network-only`를 쓰면 session launcher가 열리는 데 0.14초가 아니라 약 1.5초가 걸렸다.
- **Values a user acts on without a later check**: confirm modal이 보여 주는 값, token과 secret은 `network-only`를 쓴다.

### 3. 로그인한 client마다 store 하나

- **Replacement**: `RelayEnvironment.ts`는 현재 environment로 요청을 보낸 client를 기록한다. `backend-ai-connected`에서 그중 연결된 client가 아닌 것이 있으면 새 environment를 만든다. `DefaultProviders`는 새 environment를 React에 넘기고 TanStack Query cache를 비운다.
- **Import**: `RelayEnvironment`는 live binding이다. React 밖의 코드는 요청을 보낼 때 이 값을 읽고 module 변수에 복사하지 않는다.

## 대안과 기각 사유

- **No limit on the number**: 그 session에서 연 모든 page가 바로 다시 열린다. 기각한다. 사용자가 시도한 filter와 page 번호마다 store가 커지기 때문이다.
- **A retained query per page**: router가 방문한 page마다 주 query를 붙잡아 둔다. 기각한다. store option은 모든 page에 적용되는데 이 방법은 page마다 코드가 필요하기 때문이다.
- **Clearing the records of the existing store**: environment object가 그대로 유지된다. 기각한다. React Relay는 store 밖에서도 environment별로 결과를 보관하고, 그 결과가 계속 읽히기 때문이다.

## Consequences

- 5분이 지난 뒤 다시 연 page는 skeleton을 다시 보여 준다.
- 다시 연 launch form은 새 한도가 도착할 때까지 최대 5분 된 마지막 한도를 보여 준다.
- page가 memory를 더 쓴다. 20개와 200개의 비교는 #12261에 있다.
- 5분이 지난 뒤 mount되는 `store-or-network` hook은 요청 하나를 기다리며 suspend한다. 전에는 오래된 결과를 다시 썼다.

## 출처

- #12261 — 이 결정의 근거가 된 측정이 있는 issue.
- 2026-12-24에 결정함. 개수와 시간 제한은 이 변경에서 고른 기본값이다.

관련: [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.ko.md) (tab query), [ADR 0053](0053-preloaded-queries-for-click-opened-modals.ko.md) (modal query)
