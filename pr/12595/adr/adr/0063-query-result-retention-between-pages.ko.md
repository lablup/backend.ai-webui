# 0063 — Query result retention between pages

## Summary

- Relay store는 mount된 component가 쓰지 않는 query의 결과를 나이 제한 없이 최근 200개까지 보관한다.
- 다시 연 page는 query가 `store-and-network`를 쓰면 마지막 결과를 바로 render하고 새 결과를 요청한다.
- `store-or-network`는 이 tab에서 바뀌지 않는 값에만 쓴다. store에 결과가 있는 동안 요청을 보내지 않기 때문이다.
- 보이는 결과의 갱신이 실패하면 결과는 그대로 두고, 다시 시도 버튼이 있는 안내가 이전 결과라고 알린다.
- page를 새로 읽지 않고 두 번째 client가 로그인하면 `react/src/RelayEnvironment.ts`가 Relay environment를 교체하므로, 새 계정은 빈 store로 시작한다.

## Context

- **Small buffer**: store는 해제된 query를 최근 20개만 보관했다. 관리자 dashboard는 query를 18~25개 실행하므로, 한 번 열면 앞서 연 모든 page의 결과를 버렸고 그 page들은 skeleton을 다시 보여 주었다.
- **Reads without a request**: `store-or-network` query는 결과가 store에 있는 동안 요청을 보내지 않는다. `useLazyLoadQuery`와 `loadQuery`의 기본값도 이 policy다. 20개만 보관할 때는 오래된 결과가 곧 버려졌다. 200개를 보관하면 결과가 남으므로, 같은 tab에서 만든 preset, project, resource group이 그런 query에는 계속 보이지 않게 된다.
- **Account change**: logout은 page를 새로 읽고 act-as는 별도 tab에서 실행되므로 둘 다 빈 store로 시작한다. user query 뒤에 실패한 로그인은 그 계정의 결과를 다음 로그인이 쓸 store에 남긴다.

## 설계도

```mermaid
flowchart TD
  page["Page query"] -- "component가 unmount됨" --> kept["해제된 결과<br/>최근 200개"]
  kept -- "다시 열림: store-and-network" --> show["마지막 결과를 보이고 새로 요청"]
  kept -- "다시 열림: store-or-network" --> reuse["마지막 결과, 요청 없음"]
  kept -- "다시 열림: network-only" --> wait["첫 방문처럼 요청"]
  signin["backend-ai-connected"] -- "다른 client가 store를 채웠음" --> fresh["새 Relay environment, TanStack Query 결과 초기화"]
```

## Decision

### 1. store의 한도

- **Number**: `react/src/RelayEnvironment.ts`의 `gcReleaseBufferSize`는 200이다. query가 하나 더 해제되면 가장 오래전에 해제된 query를 버린다.
- **No age limit**: `queryCacheExpirationTime`은 설정하지 않는다. Relay는 나이를 response부터 세므로, 제한을 두면 그보다 오래 열어 둔 page가 잠깐 떠났다 돌아온 직후에도 skeleton을 다시 보여 준다.

### 2. query의 fetch policy

| Policy                      | 쓰는 곳                                                                                                                                                                                                                    |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `store-and-network`         | list, dashboard, launch form이 검사하는 한도                                                                                                                                                                               |
| `useRangeQuery`             | 시간 범위가 지금 끝나는 dashboard 카드. 다시 열면 마지막으로 보인 범위를 요청 없이 먼저 보이고, 이어서 현재 범위를 요청한다. 화면에 나온 적이 있고 store에 아직 있는 결과만 보인다                                         |
| `useRefreshedLazyLoadQuery` | 사용자가 이 tab에서 바꿀 수 있고 form, select, page 전체가 읽는 값. 예: select의 option, 허용된 folder host                                                                                                                |
| `store-or-network`          | 이 tab에서 바뀌지 않는 값에만. 예: permission 이름, entity type, ID로 찾는 선택된 항목의 이름                                                                                                                              |
| `network-only`              | confirm modal이 보여 주는 값, 그리고 옛 답이 사용자에게 틀린 내용을 알리는 확인. 예: "preset이 없음". form이 field를 채우는 데 쓰는 list도 포함한다. 첫 render 뒤에 list가 바뀌면 사용자가 입력한 값이 초기화되기 때문이다 |

- **Failed refresh**: 보관한 결과를 보이는 동안 보낸 요청이 실패하면 결과는 그대로 쓸 수 있고, page 맨 위의 안내 하나가 이전 내용이라고 알린다. 안내의 다시 시도 버튼은 실패한 query만 요청하고, 저절로 다시 시도하지 않는다. 같은 query와 variable의 다음 요청이 성공하거나 결과를 보이던 component가 unmount되면 안내가 사라진다. `store-and-network`, 이 policy를 쓴 `loadQuery`, `useRefreshedLazyLoadQuery`에 적용된다. 확인하지 못한 권한을 알리려고 직접 그리는 경우를 빼면 modal과 drawer에는 따로 안내가 없다.
- **Where the failure is caught**: Relay는 실패한 `store-and-network` 요청의 error를 저장했다가 다음 render에서 던진다. 앱의 Relay environment class인 `backend.ai-ui`의 `BackgroundRefreshEnvironment`는 이런 요청을 error 대신 보관한 결과로 끝낸다. policy와 결과의 유무는 Relay의 `queryresource.fetch` log event에서 읽는다. 첫 load, `network-only` query, 명령형 `fetchQuery`(hook의 요청을 함께 쓰는 경우 포함), mutation은 전과 같이 error를 받는다.
- **Denied refresh**: 로그인 만료(401), 403, `user_auth_forbidden`과 `permission_access_forbidden` code는 갱신 실패로 보지 않는다. `store-and-network` query는 이런 error를 바로 던지므로 error boundary가 옛 내용을 대신한다. `useRefreshedLazyLoadQuery`의 결과는 form이 읽으므로 그대로 두고 갱신 실패로 센다. 다시 시도 버튼의 요청이 거부되면 그 버튼을 감싼 error boundary가 받고, 숨긴 값은 계속 숨긴다. 이때도 `useRefreshedLazyLoadQuery`의 결과는 남으므로 form의 입력이 유지된다.
- **Values that must not be shown old**: `useIsRefreshFailed(query, variables)`가 true인 동안 남은 양과 화면에 보이는 한도 자리에는 `<BAIRefreshFailureNotice isContentHidden />`을 보인다. 권한이 필요한 동작은 권한을 확인하지 못했다는 이유와 함께 비활성으로 두고, 권한이 없는 것처럼 보이게 하지 않는다(ADR 0049). launch form의 입력 범위와 허용된 folder host는 그대로 둔다. manager가 검사하고, 목록이 비면 사용자가 고른 folder가 빠지기 때문이다. 보관한 목록의 행별 동작도 manager가 검사하고 목록을 계속 쓸 수 있어야 하므로 그대로 둔다.
- **Default policy**: `fetchPolicy`가 없는 query는 `store-or-network`로 본다. 값이 이 tab에서 바뀔 수 있으면 policy를 적는다.
- **Last result of a card**: 시간 범위가 있는 dashboard 카드나 Sessions page의 자원 카드가 지난 방문의 결과를 보이는 동안에는 refresh 버튼이 돌고, dashboard가 마지막 갱신으로 알리는 시각은 그 결과의 시각이다. 현재 결과의 요청이 실패하면 카드는 지난 결과 대신 오류나 빈 상태를 보인다. 지난 결과를 보이는 카드들은 refresh할 때처럼 함께 현재 결과로 바뀐다. 느린 query 하나가 있으면 그 답이 올 때까지 다른 카드의 새 값도 늦어진다. 지난 결과가 없는 query를 가진 카드는 기다리지 않고 혼자 바뀐다. 시간 범위가 없는 dashboard 카드는 `store-and-network`로 읽으므로 Failed refresh 항목을 따른다.
- **Component that reads an atom**: jotai는 3.0.1 이상으로 둔다. jotai 2에서는 atom을 직접 또는 `useBAISettingUserState` 같은 hook으로 읽으면서 `useLazyLoadQuery`를 스스로 부르는 component를 5분 안에 다시 열면 정책과 관계없이 요청을 보내지 않았다. jotai가 mount 직후에 그 component를 한 번 더 render했기 때문이다. 자세한 설명은 #12328에 있다.
- **Mutations**: mutation이 바뀐 field를 돌려주는 값은 store에서 갱신되므로 `store-or-network`로 두어도 된다. list는 그렇지 않다. 만들거나 지운 항목이 list를 바꾸지 않기 때문이다. 여러 행이 같은 종류의 작은 값을 읽을 때는 Scheduler 페이지의 resource group 경고처럼 table의 query에서 한 번에 읽는다. 모든 행에 답하는 query가 없으면 행마다 보내는 query를 `store-or-network`로 두고 값을 바꾸는 mutation의 updater에서 `invalidateRecord()`를 호출해 바뀐 record만 다시 요청한다.
- **Query that stays mounted**: 같은 query와 variable을 쓰는 두 번째 component는 mount되어 있는 쪽의 결과를 받는다. header와 menu가 계속 mount해 두는 project role과 접근 가능한 project는 전과 같이 page를 새로 읽거나 project selector가 갱신할 때만 새로워진다.
- **Launch forms**: form은 마지막 한도로 바로 열리고 새 한도가 도착하면 그 값을 쓴다. 한도는 manager가 직접 강제한다. `network-only`를 쓰면 session launcher가 열리는 데 0.14초가 아니라 약 1.5초가 걸렸다.
- **Chat**: chat의 기본 deployment와 access token은 `useRefreshedLazyLoadQuery`를 쓴다. 갱신된 결과는 진행 중인 chat을 건드리지 않는다. 아직 저장되지 않은 새 chat만 바뀐 기본 deployment를 받고, 쓰고 있는 token은 유효한 동안 유지한다. deployment가 없으면 query를 보내지 않는다(`isSkipped`).
- **Access token lists**: deployment access token을 보여 주는 두 list는 `store-and-network`를 그대로 쓴다. 그래서 지운 token이 갱신이 끝날 때까지 list에 보일 수 있다.

### 3. 로그인한 client마다 store 하나

- **Replacement**: `RelayEnvironment.ts`는 현재 environment로 요청을 보낸 client를 기록한다. `backend-ai-connected`에서 그중 연결된 client가 아닌 것이 있으면 새 environment를 만든다. `DefaultProviders`는 새 environment를 React에 넘긴다. `ResetQueriesOnClientChange`는 `BAIConfigProvider`가 제공하는 client의 TanStack Query 결과를 초기화하므로, mount되어 있는 component는 결과를 다시 요청한다.
- **Import**: `RelayEnvironment`는 live binding이다. React 밖의 코드는 요청을 보낼 때 이 값을 읽고 module 변수에 복사하지 않는다.

## 대안과 기각 사유

- **No limit on the number**: 그 session에서 연 모든 page가 바로 다시 열린다. 기각한다. 사용자가 시도한 filter와 page 번호마다 store가 커지기 때문이다.
- **An age limit of five or 30 minutes**: `queryCacheExpirationTime`이 결과의 나이를 제한한다. 기각한다. 제한보다 오래 읽은 page가 skeleton을 다시 보여 주고, 1분 전에 만든 값은 여전히 보이지 않으며, Relay는 보관 중인 다른 query가 가진 record의 나이를 확인하지 않기 때문이다.
- **A retained query per page**: router가 방문한 page마다 주 query를 붙잡아 둔다. 기각한다. store option은 모든 page에 적용되는데 이 방법은 page마다 코드가 필요하기 때문이다.
- **Clearing the records of the existing store**: environment object가 그대로 유지된다. 기각한다. React Relay는 store 밖에서도 environment별로 결과를 보관하고, 그 결과가 계속 읽히기 때문이다.
- **A hook that wraps `useLazyLoadQuery`**: query마다 자기 실패를 알린다. 기각한다. 100개가 넘는 파일을 바꿔야 하고, 이 hook을 쓰지 않는 query는 여전히 나중에 error로 바뀌기 때문이다.

## Consequences

- 다시 연 launch form은 새 한도가 도착할 때까지 마지막 한도를 보여 준다.
- `store-or-network`에서 `useRefreshedLazyLoadQuery`로 바꾼 query는 component가 다시 mount될 때마다 요청을 하나 더 보낸다.
- 이미 `store-and-network`를 쓰던 query는 그대로 둔다. 갱신이 실패하면 보관한 결과를 안내와 함께 보인다. 결과가 보관되지 않은 page는 error를 보인다.
- 안내 하나가 page 전체를 대신하므로, 갱신에 실패한 카드나 table의 이름은 알리지 않는다. 열린 modal이나 drawer 안의 실패는 그 뒤의 page에 보인다.
- 안내는 `queryresource.fetch` log event에 의존하고, Relay를 올릴 때 이 event가 바뀔 수 있다. 그때는 `backend.ai-ui`의 `backgroundRefresh.test.tsx`가 실패한다.
- page가 memory를 더 쓴다. 20개와 200개의 비교는 #12261에 있다.
- 바뀌는 값을 기본 policy로 읽는 새 query는 tab을 새로 읽을 때까지 옛 값을 보여 준다. 이를 알려 주는 lint rule은 없으며 review에서 확인한다.

## 출처

- #12261 — 이 결정의 근거가 된 측정이 있는 issue.
- #12398 — 갱신 실패와 그 안내.
- 2026-12-24에 결정함. 개수와 나이 제한이 없는 것은 이 변경에서 고른 기본값이다.

관련: [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.ko.md) (tab query), [ADR 0053](0053-preloaded-queries-for-click-opened-modals.ko.md) (modal query)
