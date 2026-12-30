# 0021 — Per-tab URL state for multi-tab pages

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- [page-level tab set](#용어)은 활성 tab을 search param `tab`에 둔다. nuqs `parseAsStringLiteral([...]).withDefault(...)`로 만든 module 수준의 `tabParser`가 이 값을 검증한다.
- URL에는 활성 tab의 filter, order, pagination만 있다. tab 전환은 떠나는 tab의 상태를 저장하고 들어오는 tab의 저장된 query string을 되살린다. 아직 방문하지 않은 tab은 기본 query로 시작하고, `useTabQuerySnapshot`에서 기본 query는 `?tab=<key>` 하나다. 전환은 한 tab의 key를 다음 tab에 남겨 두지 않는다.
- page는 tab body의 상태를 누가 갖는지에 따라 세 모양 중 하나를 고른다. Decision 3절부터 5절이 세 모양을 정의한다.
  - tab body가 Relay 목록을 읽는 page는 모든 tab의 query를 직접 갖고 `useKeyedSnapshot`을 쓴다. query는 tab click에서 시작한다.
  - tab의 요청이 URL key와 무관하거나 Relay query가 아닌 host는 `useTabQuerySnapshot`을 부른다.
  - 자기 tab bar로 자기 목록을 바꾸는 component는 `queryMapRef`를 둔다.
- `RBACManagementPage`는 세 모양 어디에도 맞지 않고, 2절에 예외로 적었다.
- router로 tab을 바꾸는 host는 nuqs `useQueryState`가 아니라 `useWebUILocation().search`에서 tab을 읽는다.
- detail surface의 [widget tab](#용어)은 widget 이름을 딴 key 아래에 tab key만 URL에 둔다.
- `SettingList`가 그리는 설정 rail과 drawer 안의 tab은 선택을 React state에 두고 search param을 쓰지 않는다.

## Context

- **Two bugs before the rule**: 각 multi-tab page는 자기 tab handler를 따로 가졌다. `?tab=<key>`로 navigate하는 handler는 다른 tab의 `filter`, `order`, `current`, `pageSize`를 지웠다. 새 `tab`을 query string에 합치는 handler는 한 tab의 key를 형제 tab으로 넘겼다. 형제 tab들이 같은 일반 key를 읽기 때문이다.
- **nuqs and Suspense**: nuqs는 자기가 만들지 않은 URL 변경(router `navigate`, `Link`, 뒤로 가기나 앞으로 가기)을 React transition 안에서 적용한다. 들어오는 tab의 내용이 page의 공유 `Suspense` boundary 아래에서 suspend하면 이 transition이 commit되지 않은 채 남을 수 있다. 그러면 URL은 바뀌고 tab bar는 바뀌지 않는다.
- **Page-owned queries**: 어떤 page는 tab click handler에서 각 tab의 Relay query를 시작한다(render-as-you-fetch). 이런 page의 child tab은 `queryRef`를 받고 URL 상태를 갖지 않으므로, page가 모든 tab의 snapshot을 직접 들고 있어야 한다.

## 설계도

### `useTabQuerySnapshot`을 거치는 tab 전환

```mermaid
sequenceDiagram
  participant User
  participant Host as host page
  participant Hook as useTabQuerySnapshot
  participant Router as react-router location
  participant Child as 들어오는 child tab
  Router-->>Hook: location.search가 바뀔 때마다
  Hook->>Hook: queryMapRef[currentTab] = location.search
  User->>Host: tab "user-session-history" 클릭
  Host->>Hook: onTabChange("user-session-history")
  alt 방문한 적 있음
    Hook->>Router: search = queryMapRef["user-session-history"]로 navigate
  else 방문한 적 없음
    Hook->>Router: search = "?tab=user-session-history"로 navigate
  end
  Router-->>Hook: 새 location.search
  Hook-->>Host: location.search에서 parse한 currentTab
  Host->>Child: 활성 tab만 mount
  Child->>Router: 자기 key(startDate, endDate)를 읽고 씀
```

### page가 쓰는 모양

```mermaid
flowchart TD
  start["화면의 tab set"]
  rail["SettingList rail 또는 drawer TabList"]
  widget["detail surface의 widget tab"]
  page["page-level tab set"]
  hostShape["host의 useTabQuerySnapshot"]
  ownShape["page의 useKeyedSnapshot"]
  inShape["component의 queryMapRef"]
  start -- "설정 rail 또는 drawer" --> rail
  start -- "detail page 안의 card" --> widget
  start -- "tab set이 곧 page" --> page
  railState["useState에 둔 선택"]
  widgetState["revisionTab 같은 자기 key"]
  rail -- "search param을 쓰지 않음" --> railState
  widget -- "URL에는 tab key만" --> widgetState
  page -- "tab 요청이 Relay query가 아니거나 URL과 무관" --> hostShape
  page -- "page가 각 tab의 queryRef를 load" --> ownShape
  page -- "component 하나가 tab bar와 목록을 가짐" --> inShape
```

## Decision

### 1. 활성 tab은 search param `tab`이다

- **Parser**: 각 multi-tab page는 module 수준에 `const tabParser = parseAsStringLiteral([...]).withDefault('<default tab>')`을 선언한다. 알 수 없거나 없는 `tab` 값은 기본값이 된다.
- **Single-tab pages**: tab이 하나인 page(`SchedulerPage`, `BrandingPage`, `ConfigurationsPage`, `DiagnosticsPage`, `MyEnvironmentPage`, `AgentSummaryPage`)는 nuqs `useQueryState`와 inline parser로 `tab`을 읽고 snapshot을 두지 않는다. 이 page들의 tab은 바뀌지 않기 때문이다. `MyEnvironmentPage`와 `AgentSummaryPage`는 자기 key 하나만 받는 `onTabChange`에서 setter도 부른다.

### 2. tab별 상태는 바꿔 끼우고, 대체하거나 합치지 않는다

- **Invariant**: page-level tab set에서 URL은 활성 tab의 key만 갖고 다른 tab의 key는 갖지 않는다. tab 전환은 들어오는 tab의 저장된 상태를 쓰고, 한 번도 방문하지 않은 tab이면 그 tab의 기본값을 쓴다.
- **One mounted tab**: host는 활성 tab body만 그린다(`currentTab === '<key>' && …`). 그래서 형제 tab들은 `filter`, `order`, `current`, `pageSize` 같은 일반 key를 같이 써도 된다.
- **No shared declarations**: 동시에 mount된 별도 선언으로 두 형제 tab이 같은 URL key를 읽거나 쓰는 일은 없다.
- **Exception**: `RBACManagementPage`는 tab 전환 때 `tab` 외의 모든 key를 `history: 'push'`로 `null`로 만들고 snapshot을 두지 않는다. tab의 query는 4절대로 page가 load한다. 사용자가 돌아온 tab은 기본값으로 열린다. 이 page는 위 invariant를 지키지 않는다.
- **Exception, pending**: `DeploymentDetailPage`(#12028)는 #11906 이전의 3절 모양으로 만든 page-level tab set이다. `useTabQuerySnapshot`을 부르고, tab body가 각자 목록을 load하며 prefix를 붙인 URL key를 쓴다(`DeploymentReplicasCard` `r*`, `DeploymentAutoScalingCard` `as*`, `DeploymentAccessTokensCard` `at*`, `DeploymentMetricsCard` `mtRange`, `DeploymentEventList` `ev*`). 4절로 옮길지는 아직 정하지 않았다.

### 3. tab의 요청이 URL에서 나오지 않는 host는 `useTabQuerySnapshot`을 부른다

- **Scope**: 이 모양은 URL key에서 variables를 얻는 Relay query를 읽는 tab이 하나도 없는 tab set에 쓴다. 그런 query를 읽는 tab body는 4절을 따른다.
- **Query without variables**: tab이 variables 없는 Relay query를 읽으면 그 query의 `useQueryLoader`도 host가 갖는다. host는 tab click과 mount 때 query를 load한다. 뒤로 가기나 앞으로 가기, router push 때는 아직 load하지 않았을 때만 load한다. `StatisticsPage`가 `user-session-history`에서 이렇게 한다.
- **Other data sources**: TanStack Query를 읽는 tab(`allocation-history`, `configurations`)과 공유 hook을 읽는 tab(`settings` tab의 `useScopedAppConfig`)은 render할 때 요청을 시작한다.
- **Signature**: `react/src/hooks/index.tsx`의 `useTabQuerySnapshot(tabParser)`는 `{ currentTab, onTabChange, tabSearch }`를 돌려준다. host는 `currentTab`을 `BAICard`의 `activeTabKey`에, `onTabChange`를 `BAICard`의 `onTabChange`에 넘긴다. `tabSearch(key)`는 그 tab을 마지막으로 떠날 때의 query string을 준다. `DeploymentDetailPage`의 Troubleshoot 버튼처럼 hash를 붙여 tab으로 가는 handler가 쓴다.
- **What the hook stores**: hook은 방문한 각 tab의 `location.search` 원문을 `queryMapRef`에 둔다. `onTabChange(key)`는 `search`만 넘겨 `useWebUINavigate()`를 부르고, `search`는 저장된 문자열이나 `?tab=<key>`다. 그래서 pathname은 그대로다. 이 navigation은 history entry를 하나 쌓는다.
- **Children**: 각 child tab은 자기 URL key를 선언하고, host는 child를 바꾸지 않는다. host는 child의 key를 자기 state로 끌어올리지 않는다.
- **Callers**:

| Page                | Tabs                                         |
| ------------------- | -------------------------------------------- |
| `StatisticsPage`    | `allocation-history`, `user-session-history` |
| `WebUISettingsPage` | `settings`, `configurations`                 |

### 4. tab의 query를 가진 page는 `useKeyedSnapshot`을 쓴다

- **Scope**: tab body가 Relay 목록을 읽는 모든 page-level tab set이 이 모양이다. `RBACManagementPage`는 tab의 query를 이렇게 load하지만 snapshot은 두지 않는다(2절). tab body는 자기 목록에 `useLazyLoadQuery`를 부르지 않는다. page가 `useQueryLoader`를 부르고, body는 `usePreloadedQuery`로 `queryRef`를 읽는다.
- **State owner**: page는 `tab`, 목록 key, `current`, `pageSize`를 담은 parser group 하나를 선언한다. 값은 router location에서 `createLoader(group)(useWebUILocation().search)`로 읽고, 쓸 때는 `useQueryStates(group)`를 쓰되 nuqs state는 읽지 않는다. 버튼 action(`clickAction`, `BAIButton` `action`)이 진행 중이면 nuqs는 자기 URL 사본을 붙잡아 두고, 어떤 key를 빼고 쓰면 그 key를 붙잡힌 사본에서 다시 읽는다. 다른 tab에서 정렬했을 때 `tab`을 이전 tab으로 되읽은 것이 그 예다. `AdminUsersPage`, `MaintenancePage`, `ResourcePolicyPage`는 아직 nuqs state를 읽고 `useBAIPaginationOptionStateOnSearchParam`을 쓴다. page가 목록을 load하는 child tab은 `queryRef`와 `onReload(variables, options)` callback을 받고 URL key를 선언하지 않는다. `MaintenancePage`의 `maintenance` tab처럼 page가 load하는 목록이 없는 tab은 둘 다 받지 않는다.
- **State the variables do not carry**: child는 filter, order, page를 `queryRef.variables`에서 되읽는다. `AgentList`와 `AdminComputeSessionList`처럼 variables가 사용자의 filter를 다른 조건과 합치면, child는 tab의 상태를 `listState`로도 받는다. 이런 child는 상태를 variables로 바꾸는 함수를 export하고 `onReload(listState, options)`를 부른다.
- **Variables unknown at the click**: `PendingSessionNodeList`가 요청하는 resource group은 활성 group 목록과 대조해야 유효하므로, variables가 다른 응답에서 나온다. 이 component는 `useLazyLoadQuery`와 자기 URL key를 유지하고, page는 저장하고 되살리는 데만 쓰려고 같은 key를 선언한다.
- **Snapshot**: `useKeyedSnapshot<TabKey, TabSnapshot>(urlTab, currentSnapshot)`(`urlTab`과 `currentSnapshot`은 router location에서 읽음)은 `[currentTab, setCurrentTab, peekTabSnapshot]`을 돌려준다. 각 page는 `tab`이 빠진 `{ queryParams, tablePaginationOption }` 모양으로 자기 `TabSnapshot` type을 정의한다.
- **Tab click**: handler는 `peekTabSnapshot(tab) ?? <defaults>`를 읽고, `setCurrentTab(tab)`을 부르고, `useQueryLoader`의 load 함수로 tab의 query를 시작하고, snapshot을 `history: 'push'`로 URL에 쓴다.
- **Reload inside a tab**: child의 `onReload`는 query를 load하고 variables를 `history: 'replace'`로 URL에 다시 반영한다. 같은 variables로 하는 새로고침은 사용자가 tab을 떠난 뒤에 끝날 수 있으므로 URL에 아무것도 쓰지 않는다. 비동기 호출 뒤의 새로고침은 `useEventNotStable`로 최신 variables를 읽는다.
- **Mount, back/forward and links**: `useLoadOnNavigation`은 mount 때, 뒤로 가기나 앞으로 가기 뒤, page 자신의 sidebar 항목처럼 page를 mount된 채 두는 link 뒤에 router의 query string으로 page를 부른다. page는 `useQueryStates`에 넘기는 parser를 nuqs `createLoader`에도 넘겨 이 문자열을 parse한다. 여기서 자기 nuqs state는 읽지 않는다. nuqs가 외부 URL 변경을 transition 안에서 적용하므로 state가 아직 이전 entry를 가리킬 수 있기 때문이다. hook은 page 자신의 URL 쓰기를 건너뛴다. nuqs는 이 쓰기를 router에 `REPLACE`로 보낸다. `history: 'push'`일 때도 같다. nuqs가 `history.pushState`로 history entry를 직접 더한 뒤 router에는 replace로 알리기 때문이다. `StatisticsPage`는 `navigate`로 tab을 바꿔 `PUSH`가 되므로, query가 이미 load되어 있으면 load를 건너뛴다. `AdminSessionPage`, `EnvironmentPage`, `RBACManagementPage`, `ResourcesPage`, `StatisticsPage`가 이 hook을 부른다. 새 page도 부른다.
- **Pages on the earlier hook**: `AdminUsersPage`, `MaintenancePage`, `ResourcePolicyPage`는 mount 때 effect에서 load하고, 뒤로 가기나 앞으로 가기 뒤에는 nuqs를 기다리는 `useBrowserPopstateEffect`로 load한다.
- **Callers**: `AdminSessionPage`, `AdminUsersPage`, `EnvironmentPage`, `MaintenancePage`, `ResourcePolicyPage`, `ResourcesPage`.

### 5. 자기 목록을 바꾸는 component는 `queryMapRef`를 둔다

- **Scope**: session `type` tab이나 folder `statusCategory` tab처럼 자기가 그리는 목록을 tab bar로 거르는 component는 그 key의 값을 key로 하는 `queryMapRef`를 둔다. 각 항목은 `{ queryParams, tablePaginationOption }`이다.
- **Switch order**: tab handler는 먼저 nuqs setter(`setQueryParams`나 `setQuery`)에 `null`을 넘긴다. 그다음 새 `type`이나 `statusCategory` 값과 함께 저장된 `queryParams`나 기본 `queryParams`를 쓴다. 마지막으로 `tablePaginationOption`을 되살린다. 처음의 reset이 떠나는 tab의 key가 URL에 남지 않게 한다.
- **Page-owned state**: `AdminComputeSessionList`는 4절의 tab body다. 이 component는 `queryMapRef`를 두되, URL을 쓰는 대신 다음 상태를 `onReload` 한 번으로 넘긴다.
- **Page-level keys**: `AdminComputeSessionList`의 `view`처럼 tab이 아니라 page에 속한 key는 snapshot에 넣지 않고 전환마다 다시 쓴다.
- **Files**: `AdminComputeSessionList`, `ComputeSessionListPage`, `VFolderNodeListPage`, `AdminVFolderNodeListPage`.
- **Page-level tab set with this order**: `AdminDeploymentPage`는 `queryMapRef`의 key를 `tab`으로 하고, 같은 순서로 `history: 'replace'`를 써서 전환한다. 이 page는 click handler에서 들어오는 tab의 query도 시작한다. 이 page는 mount와 tab click 때만 load하므로, 뒤로 가기나 앞으로 가기는 목록을 다시 load하지 않는다.

### 6. router가 바꾸는 tab은 router location에서 읽는다

- **Rule**: `navigate`로 tab이 바뀌는 host는 `useTabQuerySnapshot`처럼 `useWebUILocation().search`에서 `currentTab`을 얻는다. nuqs로 읽으면 nuqs가 변경을 transition 안에서 적용한다(Context 참고).
- **Section 4 hosts**: `AdminSessionPage`, `EnvironmentPage`, `ResourcesPage`도 tab을 router location에서 읽고, nuqs로 쓴다. nuqs의 쓰기는 transition이므로 버튼 action이 진행 중이면 그 업데이트는 action이 끝날 때까지 기다린다. 그때 뒤로 가기나 앞으로 가기를 누르면 transition 없이 render되어, action이 끝날 때까지 page 수준 fallback이 보인다.
- **nuqs-driven hosts**: 5절 component와 `AdminUsersPage`, `MaintenancePage`, `ResourcePolicyPage`는 click handler에서 자기 nuqs setter로 `tab`을 쓰고 nuqs에서 다시 읽는다.

### 7. 화면에 있는 page의 다른 tab으로 가는 link는 document를 다시 load한다

- **Cause**: 현재 pathname으로 query만 바꿔 router navigation을 하면 page는 mount된 채 남고 `popstate`가 발생하지 않는다. 그래서 `useLoadOnNavigation`가 없는 4절 page는 query를 시작하지 않는다. `AdminUsersPage`, `MaintenancePage`, `ResourcePolicyPage`가 그런 page이고, `AdminDeploymentPage`도 그렇다.
- **Rule**: 그런 page가 화면에 있을 때 그 page를 향할 수 있는 앱 안의 caller는 `navigate` 대신 `location.assign(href)`를 부른다. `RBACManagementPage` role drawer의 View Presets처럼 `useLoadOnNavigation`를 부르는 page 안의 link는 router link로 둔다. `GlobalSearchPalette`와 walkthrough client(`packages/backend.ai-review-overlay/client/guided.ts`)가 이렇게 한다.
- **Electron exception**: `GlobalSearchPalette`는 `globalThis.isElectron`이 false일 때만 `location.assign`을 부른다. Electron에서는 `file://` 창이 깊은 경로를 load할 수 없으므로 routing을 그대로 쓴다.

### 8. widget tab은 tab key만 URL에 둔다

- **Tab key**: detail page 안의 tab 달린 card는 `tab`이 아니라 card 이름을 딴 key 아래에 `history: 'replace'`로 tab을 저장한다. `DeploymentRevisionCard`는 `revisionTab`을 쓴다.
- **Table state**: 새 widget tab은 filter, order, pagination을 React state에 두고, pagination에는 `useBAIPaginationOptionState`를 쓴다. `DeploymentAuditLogTab`이 이렇게 한다.
- **Existing URL keys**: `DeploymentRevisionHistoryTab`(`rv*` key)과 `DeploymentReplicasCard`(`r*` key)는 아직 table 상태를 deployment detail URL에 쓴다. 두 component의 prefix가 서로를 갈라 놓으며, 2절이 이것을 요구한다.

### 9. 설정 rail과 drawer tab은 search param을 쓰지 않는다

- **Settings rail**: `SettingList`는 왼쪽 rail을 `Layout` 조합(ADR 0020 6절)으로 그리고 선택을 `useState`(`activeTabKey`)에 둔다. rail은 page 내부 state이고 page의 `?tab=`과 따로 있다. `ConfigurationsSettingList`, `MaintenanceSettingList`, `BrandingSettingList`, `UserSettingsGeneralPane`이 `SettingList`를 그린다.
- **Drawer tabs**: drawer의 `TabList`는 `RoleDetailDrawerContentV2`처럼 tab을 `useState`에 둔다. drawer는 widget surface이고, drawer의 tab은 reload 뒤에 남을 필요가 없다.

## 대안과 기각 사유

- **Replace the query string on switch**: `onTabChange`가 `?tab=<key>`로 navigate한다. 코드가 한 줄이라는 것이 장점이다. 기각한 이유는 다른 모든 tab의 filter, order, pagination을 지우기 때문이다.
- **Merge the new tab into the query string**: handler가 `tab`만 바꾸고 다른 key는 둔다. 아무것도 지워지지 않는다는 것이 장점이다. 기각한 이유는 형제 tab들이 같은 일반 key를 읽어서, 한 tab의 `current`나 `filter`가 다음 tab에 나타나기 때문이다.
- **Child-owned queries on a page-level tab set**: 각 tab body가 `useTabQuerySnapshot` host 아래에서 `useLazyLoadQuery`를 부르고 자기 URL key를 갖는다. host가 tab에 대해 아무것도 몰라도 된다는 것이 장점이다. 기각한 이유는 tab이 render된 뒤에야 요청이 시작되기 때문이다. Relay 문서도 같은 이유로 `usePreloadedQuery`를 권한다.
- **Per-tab prefixed keys on a page-level tab set**: 각 tab이 자기 prefix를 붙인 key를 쓰고, 방문한 모든 tab이 한꺼번에 URL에 남는다. snapshot이 필요 없다는 것이 장점이다. 기각한 이유는 그러면 사용자가 보고 있지 않은 tab의 상태까지 URL에 실리기 때문이다. 공유 key 집합 하나를 쓰면 비활성 tab이 자기 `filter`나 `order`를 다른 tab에 흘릴 수 없다(`AdminDeploymentPage`의 `useQueryStates` 위 주석이 이것을 기록한다).
- **Read the tab with nuqs in a router-driven host**: host가 `useQueryState('tab', tabParser)`를 쓴다. parsing 어휘가 하나라는 것이 장점이다. 기각한 이유는 들어오는 tab이 suspend하면 tab bar가 전환을 멈출 수 있기 때문이다(6절).

## Consequences

- **Reload and deep links**: reload나 공유된 link는 활성 tab을 filter, order, page와 함께 그대로 재현한다.
- **Tab history**: 3절이나 4절 page의 tab 전환은 브라우저 history entry를 하나 더한다. 그래서 뒤로 가기는 이전 tab으로 상태와 함께 돌아간다. `AdminDeploymentPage`를 포함한 5절 component는 `history: 'replace'`로 쓰므로, 뒤로 가기는 page를 떠난다.
- **Snapshot lifetime**: snapshot은 page가 살아 있는 동안 메모리에 있다. reload 전에 방문한 tab은 마지막 상태가 아니라 기본값으로 돌아온다.
- **Same-path links**: `useLoadOnNavigation`가 없는 page에서는 화면에 있는 page의 다른 tab으로 가는 link가 document 전체 load를 치른다(7절).
- **Wider page files**: 4절 page는 모든 tab의 URL key와 query variables를 안다.
- **Shape changes**: page를 3절에서 4절 모양으로 옮기면 child가 바뀐다. child는 URL key를 잃고 대신 `queryRef`와 `onReload`를 받는다.

## 출처

- GitHub: #8173 (FR-3267), PR #8251 (`useTabQuerySnapshot`과 page migration), 2026-07-22 결정.
- GitHub: #8418 (FR-3387), PR #8588 (`AdminUsersPage`의 `useKeyedSnapshot`과 `useBrowserPopstateEffect`), 2026-08-19; #9197 (FR-3735), PR #9198 (`ResourcePolicyPage`), 2026-08-31; FR-4136, PR #10101 (`MaintenancePage` tab).
- GitHub: #10265, PR #10336 (같은 경로 link가 document를 다시 load한다), 2026-10-20.
- GitHub: #11906 (Relay 목록을 읽는 3절 page를 4절로 옮김, `useLoadOnNavigation`), 2026-12-17.
- GitHub: #10802 (이 ADR로 옮김, 2026-11-03). 이전 위치는 `.specs/FR-3267-tab-url-state/migration-targets.md`와 `.specs/FR-3482-astryx-migration/CONVERSION-IDIOMS.md` 1절의 규칙 5다(#10802에서 삭제, git history 참고).
- 코드: `react/src/hooks/index.tsx` (`useTabQuerySnapshot`, `useKeyedSnapshot`, `useBrowserPopstateEffect`, `useLoadOnNavigation`, `useWebUILocation`), `react/src/hooks/useKeyedSnapshot.test.tsx`, `react/src/hooks/useBrowserPopstateEffect.test.tsx`, `react/src/hooks/useLoadOnNavigation.test.tsx`.
- 관련: [ADR 0004](0004-walkthrough-stops-in-the-v3-anchor.ko.md) (walkthrough stop)와 [ADR 0008](0008-host-agnostic-review-overlay-client.ko.md) (review-overlay client). 이 client가 같은 경로의 stop을 다시 load한다. [ADR 0018](0018-adrs-as-the-only-design-record.ko.md) (ADR이 유일한 설계 기록이다).

## 용어

| 용어                | 뜻                                                                                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| page-level tab set  | page-level tab set은 tab이 page의 주 내용인 tab bar다. `AdminUsersPage`의 Users tab과 Credentials tab이 그 예이고, 보통 `BAICard`의 `tabList`로 그린다.                 |
| widget tab          | widget tab은 detail page의 card나 drawer 하나 안에 있는 tab bar다. `DeploymentRevisionCard`의 revision tab이 그 예다. 그것을 둘러싼 page는 자기 URL 상태를 따로 갖는다. |
| render-as-you-fetch | render-as-you-fetch는 component가 render한 뒤 effect가 query를 시작하는 대신, event handler가 re-render 전에 `useQueryLoader`로 query를 시작하는 Relay 패턴이다.        |
