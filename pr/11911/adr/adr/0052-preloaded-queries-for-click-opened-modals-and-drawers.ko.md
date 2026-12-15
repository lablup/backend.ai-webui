# 0052 — Preloaded queries for click-opened modals and drawers

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- click으로 열리고 body query의 variables가 그 click 시점에 정해지는 modal이나 drawer는 `useLazyLoadQuery`를 호출하지 않는다. `queryRef`를 받아 `usePreloadedQuery`로 읽는다. [opener](#용어)가 `useQueryLoader`를 가진다.
- opener는 click 안에서 query를 load하고, 데이터가 Relay store에 들어온 뒤에만 modal을 연다. 기다리는 동안 button이 loading 상태를 보여 준다.
- opener는 실패한 load를 catch하지 않는다. modal은 닫힌 채로 남고, error는 click된 control 위의 가장 가까운 error boundary에 도달한다(ADR 0049).
- search param이나 event로 열리는 modal, variables가 modal 안에서 정해지는 query, 공용 component나 hook이 가진 query는 `useLazyLoadQuery`를 유지한다.

## Context

- **Request after render**: `useLazyLoadQuery`를 호출하는 modal은 render될 때, 곧 click보다 한 render 뒤에 request를 시작한다. modal은 빈 채로 열리고 response가 올 때까지 skeleton을 보여 준다.
- **Queries of closed modals**: `AgentSettingModal`, `MyKeypairManagementModal`, `RoleFormModal`은 닫혀 있는 동안에도, 자신을 가진 row나 page가 mount될 때마다 query를 실행했다.
- **Relay's recommendation**: Relay의 `useLazyLoadQuery` 문서는 이 hook이 "waits until render to start a data fetch"라고 적고, `usePreloadedQuery`를 쓰라고 권한다. `usePreloadedQuery`의 `queryRef`는 `useQueryLoader`가 만든다([render-as-you-fetch](0021-per-tab-url-state-for-multi-tab-pages.ko.md#용어)).
- **Differing openers**: modal의 query를 이미 preload하던 opener들은 세 가지 다른 방식으로 그렇게 했고, 대안과 기각 사유가 그 방식들을 적는다.

## 설계도

```mermaid
sequenceDiagram
  participant User
  participant Opener as Opener (useQueryLoader를 가진다)
  participant Relay as Relay store와 network
  participant Modal as Modal (usePreloadedQuery)
  participant Boundary as click된 control 위의 error boundary
  User->>Opener: click
  Opener->>Relay: await fetchQuery(relayEnvironment, Query, variables).toPromise()
  alt request가 성공한다
    Relay-->>Opener: response를 store에 쓴다
    Opener->>Relay: loadQuery(variables, fetchPolicy store-or-network)
    Relay-->>Opener: store에서 만든 queryRef
    Opener->>Modal: queryRef와 onReload를 주고 연다
    Modal->>Relay: usePreloadedQuery(Query, queryRef)가 store를 읽는다
  else request가 실패한다
    Relay-->>Opener: promise가 reject된다
    Opener-->>Boundary: React가 async transition의 rejection을 다시 throw한다
  end
  User->>Modal: filter, order, page를 바꾸거나 refresh한다
  Modal->>Opener: onReload(바뀐 variables, fetch policy)
  Opener->>Modal: 다음 queryRef
```

## Decision

### 1. modal은 `queryRef`를 읽고 opener가 `useQueryLoader`를 가진다

- **Scope**: 이 규칙은 `react/`나 `packages/backend.ai-ui/`에서 click으로 열리고, opener가 click 시점에 body query의 variables를 아는 modal이나 drawer에 적용된다.
- **Modal contract**: modal은 query를 module 수준에 선언하고, 필수 prop `queryRef: PreloadedQuery<…>`를 받아 `usePreloadedQuery`로 읽는다. modal은 그 query에 `useLazyLoadQuery`를 호출하지 않는다.
- **Query export**: opener가 다른 파일에 있으면 modal의 파일이 query를 export하고(`export const AgentSettingQuery = graphql…`), opener가 같은 파일에 있으면 export하지 않는다. BUI modal은 `BAIProjectSettingQuery`와 `BAIProjectSettingModalQuery`처럼 query와 그 operation type을 package에서도 export한다.
- **Opener contract**: opener는 `useQueryLoader<…>(Query)`를 호출하고, `queryRef != null`인 동안에만 modal을 render한다.
- **Second query**: query 두 개를 읽는 drawer는 `ResourceGroupDetailDrawer`의 `sessionOptionsQueryRef`와 `onReloadSessionOptions`처럼, 그 query의 이름을 붙인 ref와 reload prop을 하나씩 더 받는다.

### 2. opener는 click 안에서 load하고 데이터가 store에 들어온 뒤 modal을 연다

- **Step order**: click handler는 세 단계를 이 순서로 실행한다.
  1. `await fetchQuery(relayEnvironment, Query, variables).toPromise()`가 request를 보내고 response를 store에 쓴다.
  2. 같은 `variables` 객체를 넘긴 `loadQuery(variables, { fetchPolicy: 'store-or-network' })`가 store에서 `queryRef`를 만든다.
  3. handler가 modal을 보이게 하는 state를 설정한다. 그 state는 `open` flag이거나 modal이 편집하는 record다. `queryRef != null`만으로 modal이 보이는 경우에는 2단계가 마지막 단계다.
- **No suspension on open**: modal이 열릴 때 `usePreloadedQuery`가 suspend하지 않으므로, modal은 이 query를 위한 skeleton을 render하지 않는다.
- **Two queries**: drawer가 query 두 개를 읽는 opener는 두 `fetchQuery` 호출을 `Promise.all` 하나로 await하고, 이어서 두 `loadQuery` 함수를 호출한 다음 drawer를 연다.
- **Handler location**: click된 control의 prop이 handler를 실행한다. 표는 control마다 그 prop을 적는다.

| click된 control                                | 세 단계를 실행하는 prop 또는 호출                                        | 기다리는 동안의 표시                        |
| ---------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------- |
| `BAIButton`                                    | 그 button의 `action` prop                                                | button이 loading 상태를 보여 준다.          |
| Astryx `Button` 또는 `IconButton`              | 그 button의 `clickAction` prop                                           | button이 loading 상태를 보여 준다.          |
| icon으로 보이는 `BAINameActionCell` action     | 그 action의 `action` field                                               | icon button이 loading 상태를 보여 준다.     |
| More menu 안의 `BAINameActionCell` action      | 그 action의 `action` field                                               | 없다.                                       |
| button이 없는 row click, title click 또는 link | opener 자신의 `startTransition(async () => …)`. `useTransition`에서 온다 | 없다. opener는 indicator를 추가하지 않는다. |

- **Control in a child component**: child가 control을 render하면, opener는 handler를 `() => Promise<void>` type의 prop으로 내려 주고, child는 그 prop을 `onClick`이 아니라 `action`에 준다. `VFolderNodesV2`가 `onShare`를 이렇게 내려 준다.
- **Transition owner**: 표의 모든 행은 standalone `startTransition` import가 아니라 `useTransition` hook의 transition 안에서 handler를 실행한다. `BAIButton`은 `action`을 Astryx `clickAction`에 넘기고, `clickAction`은 button의 `useTransition` 안에서 그 action을 실행한다. `BAINameActionCell`은 icon action을 `BAIButton`으로 render하고, More menu action은 자신의 `useTransition` 안에서 실행한다.

### 3. 실패한 load는 click된 control 위의 error boundary에 도달한다

- **No catch**: handler는 load 주위에 `try`/`catch`를 두지 않고, load 실패에 toast를 띄우지 않는다. rejection은 `action`, `clickAction` 또는 `startTransition` callback 밖으로 나가고, handler가 3단계에 도달하지 못하므로 modal은 닫힌 채로 남는다.
- **Path to the boundary**: React 19는 async `useTransition` callback에서 나온 error를, 그 transition을 가진 component 위의 가장 가까운 error boundary로 다시 throw한다. Astryx `Button`(`Button.tsx`의 `handleClick`)과 `BAINameActionCell`은 action을 catch하지 않고 await한다.
- **Boundary**: 실패한 backend request는 [ADR 0049](0049-error-boundary-fallback-policy.ko.md)의 기준으로 opener가 예상하는 error가 아니다. 그 ADR이 정한 boundary가 error를 보여 준다. 그 boundary는 click된 control을 가진 card나 tab panel의 `BAIErrorBoundary`이고, 그것이 없으면 page의 boundary다. opener와 modal은 load를 위한 boundary를 추가하지 않는다.

### 4. modal 안의 reload는 `onReload`를 거친다

- **`onReload` prop**: query를 reload하는 modal(filter, order, page, refresh, mutation 이후)은 `onReload: (variables: Query['variables'], options?: UseQueryLoaderLoadQueryOptions) => void`를 받는다. opener가 자신의 `loadQuery`를 넘긴다.
- **Reload call**: modal의 event handler가 `onReload({ ...queryRef.variables, …changes }, { fetchPolicy })`를 호출한다. refresh와 mutation 이후의 reload는 `'network-only'`를 쓴다. modal은 render나 effect에서 reload를 시작하지 않는다.
- **Previous result**: modal은 `usePreloadedQuery(Query, useDeferredValue(queryRef))`로 읽으므로, 다음 결과를 load하는 동안 이전 결과가 화면에 남는다. `deferredQueryRef !== queryRef`가 modal의 loading 상태다.

### 5. 이 결정을 따르는 modal과 drawer

| modal 또는 drawer                                                       | query                                                                 | opener                                                                     | click된 control                                                      |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `AgentSettingModal`                                                     | `AgentSettingQuery`                                                   | `AgentActionButtons`                                                       | `IconButton` `clickAction`                                           |
| `SessionSchedulingHistoryModal`                                         | `SessionSchedulingHistoryQuery`                                       | `SessionDetailContent`, `PendingSessionsPanel.tsx`의 `PendingSessionTable` | 앞의 것은 `clickAction`, 뒤의 것은 table row click과 name link       |
| `MyKeypairManagementModal`                                              | `MyKeypairManagementQuery`                                            | `UserSettingsGeneralPane`                                                  | `clickAction`                                                        |
| `InviteFolderSettingModal`                                              | `InviteFolderSettingQuery`                                            | `VFolderNodesV2`                                                           | `BAINameActionCell` action                                           |
| `AutoScalingRuleEditorModal`                                            | `AutoScalingRuleEditorPresetsQuery`                                   | `DeploymentAutoScalingCard.tsx`의 `DeploymentAutoScalingCardContent`       | `BAIButton` `action`, 그리고 `AutoScalingRuleListNodes`의 row action |
| `RoleFormModal`                                                         | `RoleFormPermissionMatrixQuery`                                       | `RBACManagementPage.tsx`의 `RoleListTab`, `RoleDetailDrawerV2`             | 앞의 것은 `BAIButton` `action`, 뒤의 것은 `clickAction`              |
| `DeploymentAddRevisionModal.tsx`의 `PresetDetailLoader`                 | `PresetDetailQuery`                                                   | `DeploymentAddRevisionModal`                                               | `clickAction`                                                        |
| `BAIProjectSettingModal` (BUI)                                          | `BAIProjectSettingQuery`                                              | `ProjectPage`                                                              | `BAIButton` `action`과 `BAINameActionCell` action                    |
| `ContainerRegistryList.tsx`의 `EditingRegistryModal`                    | `EditingRegistryQuery`                                                | `ContainerRegistryList`                                                    | `BAINameActionCell` action                                           |
| purge confirm modal 안의 `AppConfigFixturePurgeImpact`                  | `PurgeImpactQuery`                                                    | `AppConfigFixtureDiagnosticsSection`                                       | `BAIButton` `action`                                                 |
| `ResourceGroupDetailDrawer`와 `ResourceGroupDefaultSessionOptionsPanel` | `ResourceGroupDetailQuery`, `ResourceGroupDefaultSessionOptionsQuery` | `ResourceGroupList`                                                        | `BAINameActionCell`의 title click                                    |
| `StorageHostDetailDrawer`와 `ProjectFolderPermissionPanel`              | `ProjectFolderPermissionQuery`, `ProjectFolderPermissionDomainQuery`  | `StorageProxyList`                                                         | `BAILink` click                                                      |

- **Reload exception**: `ResourceGroupDetailDrawer`는 1절부터 3절까지를 따르지만 4절의 마지막 bullet은 따르지 않는다. 이 drawer는 `useDeferredValue` 없이 `queryRef`를 읽고, 자신의 `startTransition` 안에서 `onReload`를 호출한다.

### 6. `useLazyLoadQuery`를 유지하는 query

- **Search param or event**: search param이나 event로 열리는 modal이나 drawer. `FolderExplorerOpener`가 `folder` search param으로 여는 folder explorer가 그 예다.
- **In-modal variables**: 사용자가 modal 안에서 고르는 값에 variables가 달린 query. `DeploymentAddRevisionModal.tsx`의 `VariantDefaultModelDefinitionLoader`가 그 예다.
- **Shared owner**: render되는 곳마다 자신의 데이터를 load하는 공용 component나 hook이 가진 query. `ProjectSelect`(`useAccessibleProjects`를 거친다)와 `UserResourcePolicySelect` 같은 form select, `BAIEntityLabelTargetCell`, dashboard panel body, `useScopedAppConfig`가 여기에 든다.

## 대안과 기각 사유

- **Unawaited `loadQuery`**: click이 `loadQuery`를 호출하고 곧바로 open state를 설정하며, modal은 `usePreloadedQuery`에서 suspend한다. `DeploymentReplicasCard`에서 열리는 `RouteSchedulingHistoryModal`이 이렇게 한다. 장점은 호출이 하나이고 `fetchQuery`가 없다는 것이다. 기각한다. modal이 데이터보다 먼저 render되므로, 사용자는 그 modal 주위의 Suspense boundary에 따라 이전 화면이나 Suspense fallback을 보거나 아무것도 보지 못한다.
- **Opener-owned `useTransition`**: opener가 `loadQuery`와 open state를 자신의 `startTransition`으로 감싸고 `isPending`을 button에 넘긴다. `ResourceGroupDetailDrawer`의 setting modal이 이렇게 한다. 장점은 `clickAction`이 없는 control에 loading 상태를 줄 수 있다는 것이다. 기각한다. React는 modal과 함께 mount되는 Suspense boundary가 없을 때에만 이전 화면을 유지하므로, 이런 modal마다 `DeploymentAddRevisionModal.tsx`의 `ModelCardDetailLoader`처럼 계속 mount되어 있는 `<Suspense>`가 필요하다.
- **Caught failure with a toast**: opener가 `try`/`catch` 안에서 `fetchQuery`를 await하고, error를 log로 남기고 `message.error`를 호출한다. `ProjectPage.openProjectAdminSettingModal`이 이렇게 한다. 장점은 page가 화면에 남는다는 것이다. 기각한다. ADR 0049는 component가 예상하지 못한 error를 boundary로 보내는데, load를 catch하면 같은 backend 실패가 click에서는 toast로, render에서는 boundary로 보고된다.
- **Preloaded select queries**: opener가 modal이 render하는 select들의 query도 load한다. 장점은 modal에 loading 상태가 전혀 없다는 것이다. 기각한다. select마다 자신의 query를 가지고 여러 parent가 그 select를 render하므로, 모든 opener가 자신의 modal 안에 있는 모든 component의 query를 알아야 한다.

## Consequences

- **Request timing**: request는 click 안에서 시작하고, 닫힌 modal은 query를 실행하지 않는다. `fetchQuery`가 항상 network로 가므로 modal을 열 때마다 request를 하나 보낸다.
- **Later open**: modal은 click 시점이 아니라 response가 온 뒤에 나타난다.
- **Wait without an indicator**: `PendingSessionsPanel.tsx`의 row click과 name link, `ResourceGroupList`의 title click, `StorageProxyList`의 link, `BAINameActionCell`의 More menu action은 loading indicator 없이 기다린다.
- **Failure scope**: 실패한 load는 click된 control을 감싼 card, tab 또는 page를 그 boundary의 error view로 바꾼다. `ResourceGroupDetailDrawer`와 `StorageHostDetailDrawer`에서는 drawer의 tab 하나에 있는 boundary 안에서 실패하던 query도 여기에 포함된다.
- **Sites on a rejected shape**: #11905는 `DeploymentReplicasCard`에서 열리는 `RouteSchedulingHistoryModal`, `ResourceGroupDetailDrawer`의 setting modal, `ModelCardDetailLoader`를 바꾸지 않는다. `ModelCardDetailLoader`는 click이 이미 아는 card에 대해 여전히 `useLazyLoadQuery`를 호출한다. `ProjectPage.openProjectAdminSettingModal`은 `ProjectAdminSettingModal`을 열기 전에 `fetchQuery`를 await하지만 실패한 load를 여전히 catch하고 `message.error`를 보여 주므로 3절을 따르지 않는다.
- **BUI contract**: `BAIProjectSettingModal`에는 필수 prop `queryRef`가 있다. 이 modal을 render하는 caller는 먼저 `BAIProjectSettingQuery`를 load해야 한다.

## 출처

- #11909, 그리고 #11905(5절의 modal들을 전환한 작업), 2026-12-15 결정.
- Relay 문서, [`useLazyLoadQuery`](https://relay.dev/docs/api-reference/use-lazy-load-query/). 같은 문장이 설치된 `react-relay` package의 `useLazyLoadQuery` doc comment(`relay-hooks/useLazyLoadQuery.js.flow`)에 있다.
- Code: `react/src/components/AgentNodeItems/AgentActionButtons.tsx`와 `react/src/components/AgentSettingModal.tsx`(form modal), `react/src/components/UserSettingsGeneralPane.tsx`와 `react/src/components/MyKeypairManagementModal.tsx`(reload가 있는 list modal), `packages/backend.ai-ui/src/components/Table/BAINameActionCell.tsx`, `.github/instructions/react.instructions.md`(Relay 절).
- 관련: [ADR 0049](0049-error-boundary-fallback-policy.ko.md)(예상하지 못한 error를 어느 boundary가 보여 주는가), [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.ko.md)(tab click 안에서 각 tab의 `queryRef`를 load하는 page).

## 용어

| 용어   | 뜻                                                                                                                                                                                       |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| opener | opener는 `useQueryLoader`를 호출하고 modal이나 drawer를 render하는 component다. 사용자가 click하는 control은 opener 안에 있거나, opener의 async handler를 prop으로 받는 child 안에 있다. |
