# 0053 — Preloaded queries for click-opened modals

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- button이나 `BAINameActionCell` action으로 열리고 body query의 variables가 그 click 시점에 정해지는 modal은 `useLazyLoadQuery`를 호출하지 않는다. `queryRef`를 받아 `usePreloadedQuery`로 읽는다. [opener](#용어)가 `useQueryLoader`를 가진다.
- opener는 button의 action(`BAIButton`의 `action`, Astryx `clickAction`, `BAINameActionCell` action의 `action`) 안에서 `loadQuery`를 호출하고 modal을 열며, 그 action은 transition 안에서 실행된다. modal은 suspend하고, React는 현재 화면을 유지하며, modal이 render될 수 있을 때까지 button이 loading 상태를 보여 준다.
- 실패한 request는 아무도 catch하지 않는다. modal의 render가 그 error를 modal 위의 가장 가까운 error boundary로 throw한다(ADR 0049). `null`로 돌아온 root field는 modal이 자신의 visible state로 처리한다.
- modal 주위의 Suspense boundary는 click 전에 mount되어 있고, modal과 함께 mount되지 않는다. 이 결정은 이런 modal에 한해 ADR 0051을 좁힌다.
- drawer, row click·link·search param·event로 열리는 modal, variables가 modal 안에서 정해지는 query, 공용 component나 hook이 가진 query는 이 결정의 대상이 아니다.

## Context

- **Request after render**: `useLazyLoadQuery`를 호출하는 modal은 render될 때, 곧 click보다 한 render 뒤에 request를 시작한다. modal은 빈 채로 열리고 response가 올 때까지 skeleton을 보여 준다.
- **Queries of closed modals**: `open`을 확인하지 않고 `useLazyLoadQuery`를 호출하는 modal은 닫혀 있는 동안에도, 자신을 가진 row나 page가 mount될 때마다 query를 실행한다.
- **Relay's recommendation**: Relay의 `useLazyLoadQuery` 문서는 이 hook이 "waits until render to start a data fetch"라고 적고, `usePreloadedQuery`를 쓰라고 권한다. `usePreloadedQuery`의 `queryRef`는 `useQueryLoader`가 만든다([render-as-you-fetch](0021-per-tab-url-state-for-multi-tab-pages.ko.md#용어)).
- **Differing openers**: modal의 query를 이미 preload하던 opener들은 transition을 누가 가지는지, fetch policy가 무엇인지, 실패한 load를 어떻게 처리하는지가 서로 달랐다.

## 설계도

```mermaid
sequenceDiagram
  participant User
  participant Opener as Opener (useQueryLoader를 가진다)
  participant Relay as Relay network와 store
  participant Modal as Modal (usePreloadedQuery)
  participant Boundary as modal 위의 error boundary
  User->>Opener: button이나 BAINameActionCell action을 click한다
  Opener->>Relay: button action의 transition 안에서 loadQuery(variables, fetchPolicy network-only)
  Relay-->>Opener: 진행 중인 request의 queryRef
  Opener->>Modal: 같은 transition 안에서 open state를 설정하고 queryRef와 onReload로 render한다
  Modal->>Relay: usePreloadedQuery(Query, queryRef)가 suspend한다
  Note over Opener,Modal: React는 현재 화면을 유지하고 button은 loading 상태를 보여 준다
  alt request가 성공한다
    Relay-->>Modal: response
    Modal-->>User: modal이 데이터와 함께 나타난다
  else request가 실패한다
    Relay-->>Modal: error
    Modal-->>Boundary: usePreloadedQuery가 render 중에 error를 throw한다
  end
  User->>Modal: filter, order, page를 바꾸거나 refresh한다
  Modal->>Opener: onReload(바뀐 variables, fetch policy)
  Opener->>Modal: 다음 queryRef
```

## Decision

### 1. modal은 `queryRef`를 읽고 opener가 `useQueryLoader`를 가진다

- **Scope**: 이 규칙은 `react/`나 `packages/backend.ai-ui/`의 modal 가운데 두 조건을 모두 만족하는 것에 적용된다. button(`BAIButton`, Astryx `Button`이나 `IconButton`)이나 `BAINameActionCell` action이 그 modal을 열고, opener가 click 시점에 body query의 variables를 안다. button이 지금 어떤 prop을 쓰는지는 대상 여부를 정하지 않는다. 그런 modal을 `onClick`으로 여는 button도 대상이며, 2절을 따르지 않는 것이다. drawer 안의 button에서 열리는 modal도 대상이다. `RoleDetailDrawerV2`의 edit button에서 열리는 `RoleFormModal`이 그 예다. 6절이 대상이 아닌 것을 적는다.
- **Modal contract**: modal은 query를 module 수준에 선언하고, 필수 prop `queryRef: PreloadedQuery<…>`를 받아 `usePreloadedQuery`로 읽는다. modal은 그 query에 `useLazyLoadQuery`를 호출하지 않는다.
- **Null root field**: 매니저는 거부되거나 실패한 field에 HTTP 200과 함께 그 field를 `null`로 주고 `errors[]`에 항목을 담으며, 이때 `usePreloadedQuery`는 throw하지 않고 `null`을 반환한다. modal은 `null`인 root field를 자신의 visible state로 처리한다([ADR 0049](0049-error-boundary-fallback-policy.ko.md)). record 하나를 편집하는 modal은 `null`인 record를 create mode로 render하지 않는다.
- **Query export**: opener가 다른 파일에 있으면 modal의 파일이 query를 export하고(`export const FooQuery = graphql…`), opener가 같은 파일에 있으면 export하지 않는다. BUI modal은 query와 그 operation type을 package에서도 export한다.
- **Opener contract**: opener는 `useQueryLoader<…>(Query)`를 호출하고, `queryRef != null`인 동안에만 modal을 render한다.
- **State reset**: opener의 close handler는 `open` state를 지우고 `useQueryLoader`가 반환하는 세 번째 값인 `disposeQuery()`를 호출한다. `queryRef`가 `null`이 되고, `queryRef != null` 조건이 modal을 unmount하며, 열 때마다 새 modal이 mount되므로, 이전에 열었을 때의 form 값, filter, sort order, page는 남지 않는다. opener는 modal을 `BAIUnmountAfterClose`로 감싸지 않는다. ui-common의 `Modal`에는 exit animation이 없으므로, 이 unmount가 중간에 끊는 animation은 없다.
- **No `afterClose`**: 이렇게 unmount되는 modal은 `afterClose`를 호출하지 않는다. opener는 거기서 하던 일을 close handler에서 한다.
- **Modal mounted by other state**: 편집 중인 record나 항상 mount되어 있는 confirm modal처럼 다른 state가 modal을 mount하는 경우에도, close handler는 `disposeQuery()`를 호출한다.

### 2. opener는 button의 action 안에서 `loadQuery`를 호출하고 modal을 연다

- **Handler**: action은 앞에서 아무것도 await하지 않고 두 가지를 호출한다. 먼저 `loadQuery(variables, { fetchPolicy: 'network-only' })`를 호출하고, 이어서 modal을 보이게 하는 update(`open` flag, 또는 modal이 편집하는 record)를 한다. `queryRef != null`만으로 modal이 보이는 경우에는 `loadQuery`만 호출한다. opener는 `fetchQuery`, `useRelayEnvironment`, 자신의 `startTransition`을 쓰지 않는다.

  ```tsx
  action={async () => {
    loadQuery(variables, { fetchPolicy: 'network-only' });
    setOpen(true);
  }}
  ```

- **Transition updates**: button이 action을 transition 안에서 실행하므로 두 호출은 모두 transition update다. modal은 `usePreloadedQuery`에서 suspend하고, React는 현재 화면을 유지하며, modal의 query와 mount될 때 suspend하는 modal의 child가 모두 준비될 때까지 button이 loading 상태로 남는다.
- **Fetch policy on open**: 모든 opener가 `'network-only'`를 넘기므로, modal은 열릴 때마다 새 request의 데이터를 보여 준다.
- **Set, not toggle**: modal을 보이게 하는 update는 값을 설정하고(`setOpen(true)`) toggle하지 않는다. 그러면 query를 load하는 동안의 두 번째 click은 첫 번째 update를 되돌리지 않고 같은 update를 반복한다.
- **Required prop**: button은 `onClick`이 아니라 표의 prop으로 handler를 실행한다.

| click된 control                            | handler를 실행하는 prop        | 기다리는 동안의 표시                    |
| ------------------------------------------ | ------------------------------ | --------------------------------------- |
| `BAIButton`                                | 그 button의 `action` prop      | button이 loading 상태를 보여 준다.      |
| Astryx `Button` 또는 `IconButton`          | 그 button의 `clickAction` prop | button이 loading 상태를 보여 준다.      |
| icon으로 보이는 `BAINameActionCell` action | 그 action의 `action` field     | icon button이 loading 상태를 보여 준다. |
| More menu 안의 `BAINameActionCell` action  | 그 action의 `action` field     | More button이 loading 상태를 보여 준다. |

- **Control in a child component**: child가 button을 render하면, opener는 handler를 `() => Promise<void>` type의 prop으로 내려 주고, child는 그 prop을 `onClick`이 아니라 `action`에 준다.
- **Transition owner**: `BAIButton`은 `action`을 Astryx `clickAction`에 넘기고, `clickAction`은 button의 `useTransition` 안에서 그 action을 실행한다. `BAINameActionCell`은 `action`을 ui-common `NameActionCell`의 `clickAction`에 넘기고, `NameActionCell`은 그것을 icon button에 주거나 More menu action이면 자신의 `useTransition` 안에서 실행한다.
- **No boundary mounted with the modal**: opener와 `usePreloadedQuery`를 호출하는 component 사이에서는 어떤 Suspense boundary도 modal과 함께 mount되지 않으므로, opener는 `{queryRef != null && <Suspense>…</Suspense>}`를 쓰지 않는다. transition 안에서 mount되는 boundary는 곧바로 fallback을 보여 주므로, modal이 skeleton과 함께 나타나고 button이 loading 상태에서 일찍 벗어난다. 자신의 Suspense boundary를 가진 modal의 child는 열린 modal 안에서 그 fallback을 보여 준다. `RoleFormModal`의 scope select들이 그렇다.
- **Lint guard**: #11905가 `suspenseWithPreloadedModalRestriction`을 추가한다. `packages/eslint-config-bai/react.js`에 있는 `no-restricted-syntax` selector이고, `react/src`와 `packages/backend.ai-ui/src`가 쓴다. 이 selector는 이름이 `queryRef`이거나 `QueryRef`로 끝나는 identifier에 대한 조건의 직접 결과인 `<Suspense>`를 보고한다. `queryRef != null && <Suspense>`, `queryRef && <Suspense>`, `queryRef ? <Suspense> : null`이 그 형태다. 6절의 대상이 아닌 opener는 이유를 적은 inline disable을 가진다. [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md)가 `no-restricted-*` rule에 baseline을 주지 않으므로, 이 selector에는 suppressions baseline이 없다.
- **Boundary mounted before the click**: opener는 `queryRef != null` 조건 주위에 항상 mount되어 있는 `<Suspense fallback={null}>`을 둘 수 있고, modal이 열린 뒤에 modal의 child가 suspend할 수 있으면 그 boundary가 필요하다. 그 suspension은 transition 밖에서 일어나므로, boundary가 없으면 page의 boundary까지 도달한다. `VFolderNodesV2`가 `VFolderDeployModal` 주위에 이런 boundary를 둔다.
- **Relation to ADR 0051**: [ADR 0051](0051-suspense-boundary-placed-by-the-caller.ko.md)은 caller가 boundary를 두게 하고, 닫힌 modal의 fallback으로 `null`을 든다. 대상인 modal에서도 boundary는 여전히 caller가 가지며, 위의 두 bullet이 그 boundary가 놓일 수 있는 자리를 좁힌다.

### 3. 실패한 request는 modal 위의 error boundary에 도달한다

- **No catch**: action은 `try`/`catch`를 두지 않고, 실패한 request에 toast를 띄우지 않는다. `loadQuery`는 throw하지 않는다. modal의 `usePreloadedQuery`가 실패한 request(network error, 또는 `RelayEnvironment.ts`가 throw되는 error로 바꾸는 response)의 error를 render 중에 throw한다. HTTP 200의 field error는 throw되지 않으며, 1절이 그 경우를 다룬다.
- **Boundary**: 실패한 backend request는 [ADR 0049](0049-error-boundary-fallback-policy.ko.md)의 기준으로 modal이 예상하는 error가 아니다. modal 위의 가장 가까운 error boundary가 그 error를 보여 준다. opener가 modal을 render하므로, 그 boundary는 opener를 가진 card나 tab panel의 `BAIErrorBoundary`이고, 그것이 없으면 page의 boundary다.
- **No boundary in the modal**: opener와 modal은 load를 위한 error boundary를 추가하지 않고, modal은 `usePreloadedQuery`를 호출하는 component 주위에 `null` fallback을 가진 error boundary를 두지 않는다. 그런 boundary가 있으면 modal이 빈 채로 열린다.
- **Failed reload**: 4절의 reload도 같은 read를 거치므로, 실패한 reload는 같은 boundary로 throw되고 그 boundary 아래의 모든 것을 unmount한다. opener, 열린 modal, modal 안의 모든 내용이 여기에 든다. 한 번만 보여 주거나 아직 저장되지 않은 내용은 그 boundary 위에서 render될 때, 또는 그 내용이 화면에 있는 동안 modal이 reload를 시작하지 않을 때에만 남는다.

### 4. modal 안의 reload는 `onReload`를 거친다

- **`onReload` prop**: query를 reload하는 modal(filter, order, page, refresh, mutation 이후)은 `onReload: (variables: Query['variables'], options?: UseQueryLoaderLoadQueryOptions) => void`를 받는다. opener가 자신의 `loadQuery`를 넘긴다.
- **Reload call**: modal의 event handler가 `onReload({ ...queryRef.variables, …changes }, { fetchPolicy })`를 호출하고, fetch policy를 항상 넘긴다. 기본값 `'store-or-network'`는 이미 store에 있는 variables에 대해 request를 보내지 않기 때문이다. refresh와 mutation 이후의 reload는 `'network-only'`를 넘긴다. 어떤 mutation이 reload하는지는 [ADR 0074](0074-store-updates-after-a-relay-mutation.ko.md)가 정한다. filter, order, page 변경은 `'network-only'`나 `'store-and-network'`를 넘긴다. modal은 render나 effect에서 reload를 시작하지 않는다.
- **Previous result**: modal은 `usePreloadedQuery(Query, useDeferredValue(queryRef))`로 읽으므로, 다음 결과를 load하는 동안 이전 결과가 화면에 남는다. `deferredQueryRef !== queryRef`가 modal의 loading 상태다. `RouteSchedulingHistoryModal`이 이렇게 reload한다.

### 5. #11905가 전환하는 modal

- **Conversion list**: #11905가 표의 modal을 1절부터 4절까지에 맞게 전환한다. #11905가 들어오기 전까지 이 modal들은 `useLazyLoadQuery`를 호출하고, 그중 여러 button은 `onClick`으로 연다. 마지막 열은 #11905 이후 button의 prop이다.

| modal                                                   | opener                                                               | #11905 이후 button의 prop                                            |
| ------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `AgentSettingModal`                                     | `AgentActionButtons`                                                 | `IconButton` `clickAction`                                           |
| `SessionSchedulingHistoryModal`                         | `SessionDetailContent`                                               | `clickAction`                                                        |
| `MyKeypairManagementModal`                              | `UserSettingsGeneralPane`                                            | `clickAction`                                                        |
| `InviteFolderSettingModal`                              | `VFolderNodesV2`                                                     | `BAINameActionCell` action                                           |
| `AutoScalingRuleEditorModal`                            | `DeploymentAutoScalingCard.tsx`의 `DeploymentAutoScalingCardContent` | `BAIButton` `action`, 그리고 `AutoScalingRuleListNodes`의 row action |
| `RoleFormModal`                                         | `RBACManagementPage.tsx`의 `RoleListTab`, `RoleDetailDrawerV2`       | 앞의 것은 `BAIButton` `action`, 뒤의 것은 `clickAction`              |
| `DeploymentAddRevisionModal.tsx`의 `PresetDetailLoader` | `DeploymentAddRevisionModal`                                         | `clickAction`                                                        |
| `BAIProjectSettingModal` (BUI)                          | `ProjectPage`                                                        | `BAIButton` `action`과 `BAINameActionCell` action                    |
| `ContainerRegistryList.tsx`의 `EditingRegistryModal`    | `ContainerRegistryList`                                              | `BAINameActionCell` action                                           |
| purge confirm modal 안의 `AppConfigFixturePurgeImpact`  | `AppConfigFixtureDiagnosticsSection`                                 | `BAIButton` `action`                                                 |

### 6. 이 결정의 대상이 아닌 것

- **Row click or link**: table row click, title click 또는 link로 열리는 modal은 대상이 아니며 자신의 loading 상태를 유지한다.
- **Drawer**: 이 ADR은 어떤 control로 열리든 drawer를 다루지 않는다. `DeploymentAddRevisionModal.tsx`의 `IconButton`에서 열리는 `ModelCardDrawer`처럼 button으로 열리는 drawer는 자신의 loading을 유지한다.
- **Out-of-scope opener of a converted modal**: 전환된 modal은 `queryRef`를 요구하므로, 대상이 아닌 opener도 자신의 `useQueryLoader`를 가지고, 일반 handler 안에서 `'network-only'`로 `loadQuery`를 호출하며, modal 주위에 자신의 Suspense boundary를 둔다. 이 opener는 `BAIUnmountAfterClose`를 유지하고 `afterClose`에서 query를 dispose해도 된다. 그 boundary는 ADR 0051에 따른 caller의 loading 상태이고, modal과 함께 mount되는 boundary를 금지하는 규칙은 여기에 적용되지 않는다. `PendingSessionsPanel.tsx`의 `PendingSessionTable`은 row click과 name link로 `SessionSchedulingHistoryModal`을 열고, 같은 modal을 여는 `SessionDetailContent`의 button은 대상이다.
- **Search param or event**: search param이나 event로 열리는 modal. `FolderExplorerOpener`가 `folder` search param으로 여는 folder explorer가 그 예다.
- **In-modal variables**: 사용자가 modal 안에서 고르는 값에 variables가 달린 query. `DeploymentAddRevisionModal.tsx`의 `VariantDefaultModelDefinitionLoader`가 그 예다.
- **Shared owner**: render되는 곳마다 자신의 데이터를 load하는 공용 component나 hook이 가진 query. `ProjectSelect`(`useAccessibleProjects`를 거친다)와 `UserResourcePolicySelect` 같은 form select, `BAIEntityLabelTargetCell`, dashboard panel body, `useScopedAppConfig`가 여기에 든다.

## 대안과 기각 사유

- **Awaited `fetchQuery` before `loadQuery`**: handler가 `fetchQuery(...).toPromise()`를 await한 다음 `'store-or-network'`로 `loadQuery`를 호출하고 modal을 연다. 장점은 데이터가 생긴 뒤에만 modal이 render된다는 것이다. 세 가지 이유로 기각한다. handler가 request 하나에 두 단계를 쓰고, 그 사이에 store가 데이터를 버릴 수 있으며, `await` 뒤에 오는 update는 transition update가 아니어서 mount될 때 suspend하는 modal의 child가 page의 Suspense boundary를 fallback으로 바꾼다.
- **`loadQuery` outside a transition**: button의 `onClick`이 `loadQuery`를 호출하고 open state를 설정하거나, Suspense boundary가 modal과 함께 mount된다. 장점은 opener에 `action` prop이 필요 없다는 것이다. 기각한다. 이때는 가장 가까운 Suspense boundary가 fallback을 보여 주므로, page의 skeleton이나 열린 modal 안의 skeleton이 나타난다.
- **Caught failure with a toast**: opener가 modal을 열기 전에 `try`/`catch` 안에서 `fetchQuery`를 await하고, error를 log로 남기고 `message.error`를 호출한다. `ProjectPage.openProjectAdminSettingModal`이 이렇게 한다. 장점은 page가 화면에 남는다는 것이다. 기각한다. ADR 0049는 component가 예상하지 못한 error를 boundary로 보내는데, load를 catch하면 같은 backend 실패가 click에서는 toast로, render에서는 boundary로 보고된다.
- **Preloaded select queries**: opener가 modal이 render하는 select들의 query도 load한다. 장점은 modal에 loading 상태가 전혀 없다는 것이다. 기각한다. select마다 자신의 query를 가지고 여러 parent가 그 select를 render하므로, 모든 opener가 자신의 modal 안에 있는 모든 component의 query를 알아야 한다.

## Consequences

- **Request timing**: request는 click 안에서 시작하고, 닫힌 modal은 query를 실행하지 않는다. modal을 열 때마다 request를 하나 보낸다.
- **Later open**: modal은 click 시점이 아니라, response가 오고 자신의 Suspense boundary 없이 mount될 때 suspend하는 modal의 child가 모두 준비된 뒤에 나타난다.
- **More menu action**: `BAINameActionCell`의 More menu action은 같은 handler를 실행하고, More button은 modal이 render될 수 있을 때까지 loading 상태를 보여 준다.
- **Failure scope**: 열 때든 reload할 때든 실패한 request는 modal을 감싼 card, tab 또는 page를 그 boundary의 error view로 바꾼다.
- **Earlier preloaded modals**: #11905는 1절·2절과 다른 네 opener를 바꾸지 않는다. `DeploymentReplicasCard`(`RouteSchedulingHistoryModal`), `DeploymentBasicInfoCard`(`DeploymentSchedulingHistoryModal`), `VFolderNodesV2`(`VFolderDeployModal`)는 `'store-and-network'`로 열고, modal을 `BAIUnmountAfterClose`로 감싸며, `disposeQuery()`를 호출하지 않는다. `ResourceGroupDetailDrawer`는 자신의 `useTransition`에서 setting modal을 열고, `isPending`을 edit button에 넘기며, modal을 `BAIUnmountAfterClose`로 감싸고 `afterClose`에서 query를 dispose한다.
- **Opener that still catches**: `ProjectPage.openProjectAdminSettingModal`은 `ProjectAdminSettingModal`을 열기 전에 `fetchQuery`를 await하고, 실패한 load를 catch해서 `message.error`를 보여 준다. 이 opener는 2절도 3절도 따르지 않는다.
- **BUI contract**: #11905가 `BAIProjectSettingModal`에 필수 prop `queryRef`를 추가한다. 이 modal을 render하는 caller는 먼저 modal의 query를 load해야 한다.

## 출처

- #11909, 그리고 #11905(5절의 modal들을 전환한 작업), 2026-12-15 결정.
- Relay 문서, [`useLazyLoadQuery`](https://relay.dev/docs/api-reference/use-lazy-load-query/). 같은 문장이 설치된 `react-relay` package의 `useLazyLoadQuery` doc comment(`relay-hooks/useLazyLoadQuery.js.flow`)에 있다.
- Code: `packages/backend.ai-ui/src/components/BAIButton.tsx`와 `packages/backend.ai-ui/src/components/Table/BAINameActionCell.tsx`(action을 transition 안에서 실행하는 control), `react/src/pages/DeploymentDetailPage/components/RouteSchedulingHistoryModal.tsx`(`queryRef`를 읽고 `onReload`로 reload하는 modal), `.github/instructions/react.instructions.md`(Relay 절).
- 관련: [ADR 0049](0049-error-boundary-fallback-policy.ko.md)(예상하지 못한 error를 어느 boundary가 보여 주는가), [ADR 0051](0051-suspense-boundary-placed-by-the-caller.ko.md)(caller가 Suspense boundary를 둔다. 2절이 이런 modal에 한해 그 "Caller" 항목을 좁힌다), [ADR 0027](0027-dashboard-filter-bar.ko.md)(매니저가 `errors[]`와 함께 주는 `null` field), [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.ko.md)(`no-restricted-*` rule에는 baseline이 없다), [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.ko.md)(tab click 안에서 각 tab의 `queryRef`를 load하는 page).

## 용어

| 용어   | 뜻                                                                                                                                                                           |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| opener | opener는 `useQueryLoader`를 호출하고 modal을 render하는 component다. 사용자가 click하는 button은 opener 안에 있거나, opener의 async handler를 prop으로 받는 child 안에 있다. |
