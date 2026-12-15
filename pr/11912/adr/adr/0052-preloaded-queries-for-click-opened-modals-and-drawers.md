# 0052 — Preloaded queries for click-opened modals and drawers

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- A modal or drawer that a click opens, and whose body query variables are known at that click, does not call `useLazyLoadQuery`. It takes a `queryRef` and reads it with `usePreloadedQuery`. The [opener](#glossary) owns `useQueryLoader`.
- The opener loads the query inside the click and opens the modal only after the data is in the Relay store. A button shows its loading state during the wait.
- The opener does not catch a failed load. The modal stays closed and the error reaches the nearest error boundary above the clicked control (ADR 0049).
- A modal opened by a search param or an event, a query whose variables are decided inside the modal, and a query owned by a shared component or hook keep `useLazyLoadQuery`.

## Context

- **Request after render**: A modal that calls `useLazyLoadQuery` starts its request when it renders, one render after the click. The modal opens empty and shows a skeleton until the response arrives.
- **Queries of closed modals**: `AgentSettingModal`, `MyKeypairManagementModal` and `RoleFormModal` ran their query while closed, each time the row or page that holds them mounted.
- **Relay's recommendation**: The Relay documentation of `useLazyLoadQuery` says the hook "waits until render to start a data fetch" and tells the reader to prefer `usePreloadedQuery`, whose `queryRef` comes from `useQueryLoader` ([render-as-you-fetch](0021-per-tab-url-state-for-multi-tab-pages.md#glossary)).
- **Differing openers**: The openers that already preloaded a modal's query did it in three different ways, which Rejected alternatives describes.

## Diagram

```mermaid
sequenceDiagram
  participant User
  participant Opener as Opener (owns useQueryLoader)
  participant Relay as Relay store and network
  participant Modal as Modal (usePreloadedQuery)
  participant Boundary as Error boundary above the clicked control
  User->>Opener: click
  Opener->>Relay: await fetchQuery(relayEnvironment, Query, variables).toPromise()
  alt the request succeeds
    Relay-->>Opener: response written to the store
    Opener->>Relay: loadQuery(variables, fetchPolicy store-or-network)
    Relay-->>Opener: queryRef served from the store
    Opener->>Modal: open with queryRef and onReload
    Modal->>Relay: usePreloadedQuery(Query, queryRef) reads the store
  else the request fails
    Relay-->>Opener: the promise rejects
    Opener-->>Boundary: React rethrows the rejection of the async transition
  end
  User->>Modal: change filter, order or page, or refresh
  Modal->>Opener: onReload(changed variables, fetch policy)
  Opener->>Modal: next queryRef
```

## Decision

### 1. The modal reads a `queryRef` and the opener owns `useQueryLoader`

- **Scope**: The rule binds a modal or drawer in `react/` or `packages/backend.ai-ui/` that a click opens and whose body query variables the opener knows at the click.
- **Modal contract**: The modal declares its query at module level, takes the required prop `queryRef: PreloadedQuery<…>` and reads it with `usePreloadedQuery`. It does not call `useLazyLoadQuery` for that query.
- **Query export**: The modal's file exports the query when the opener is in another file (`export const AgentSettingQuery = graphql…`), and keeps it unexported when the opener is in the same file. A BUI modal also exports the query and its operation type from the package, as `BAIProjectSettingQuery` and `BAIProjectSettingModalQuery` are.
- **Opener contract**: The opener calls `useQueryLoader<…>(Query)` and renders the modal only while `queryRef != null`.
- **Second query**: A drawer that reads two queries takes one more ref and reload prop named for the query, as `sessionOptionsQueryRef` and `onReloadSessionOptions` of `ResourceGroupDetailDrawer` are.

### 2. The opener loads in the click and opens the modal after the data is in the store

- **Step order**: The click handler runs three steps in this order.
  1. `await fetchQuery(relayEnvironment, Query, variables).toPromise()` sends the request and writes the response to the store.
  2. `loadQuery(variables, { fetchPolicy: 'store-or-network' })`, with the same `variables` object, produces the `queryRef` from the store.
  3. The handler sets the state that shows the modal: an `open` flag, or the record the modal edits. When `queryRef != null` alone shows the modal, step 2 is the last step.
- **No suspension on open**: `usePreloadedQuery` does not suspend when the modal opens, so the modal renders no skeleton for this query.
- **Two queries**: An opener whose drawer reads two queries awaits both `fetchQuery` calls in one `Promise.all`, then calls both `loadQuery` functions, then opens the drawer.
- **Handler location**: The clicked control's prop runs the handler. The table lists the prop for each control.

| Clicked control                                       | Prop or call that runs the three steps                                  | Feedback during the wait                 |
| ----------------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------- |
| `BAIButton`                                           | its `action` prop                                                       | The button shows its loading state.      |
| Astryx `Button` or `IconButton`                       | its `clickAction` prop                                                  | The button shows its loading state.      |
| A `BAINameActionCell` action shown as an icon         | the action's `action` field                                             | The icon button shows its loading state. |
| A `BAINameActionCell` action in the More menu         | the action's `action` field                                             | None.                                    |
| A row click, a title click or a link without a button | the opener's own `startTransition(async () => …)`, from `useTransition` | None. The opener adds no indicator.      |

- **Control in a child component**: When a child renders the control, the opener passes the handler down as a prop typed `() => Promise<void>`, and the child gives it to `action`, never to `onClick`. `VFolderNodesV2` passes `onShare` this way.
- **Transition owner**: Every row of the table runs the handler in a transition from the `useTransition` hook, never from the standalone `startTransition` import. `BAIButton` passes `action` to Astryx `clickAction`, which runs it in the button's `useTransition`. `BAINameActionCell` renders an icon action as a `BAIButton` and runs a More menu action in its own `useTransition`.

### 3. A failed load reaches the error boundary above the clicked control

- **No catch**: The handler has no `try`/`catch` around the load and shows no toast for it. The rejection leaves the `action`, `clickAction` or `startTransition` callback, and the modal stays closed because the handler never reaches step 3.
- **Path to the boundary**: React 19 rethrows an error from an async `useTransition` callback to the nearest error boundary above the component that owns the transition. Astryx `Button` (`handleClick` in `Button.tsx`) and `BAINameActionCell` await the action without catching it.
- **Boundary**: A failed backend request is not an error the opener expects, in the terms of [ADR 0049](0049-error-boundary-fallback-policy.md). The boundary that ADR assigns shows it: the `BAIErrorBoundary` of the card or tab panel that holds the clicked control, or else the page's boundary. The opener and the modal add no boundary for the load.

### 4. A reload inside the modal goes through `onReload`

- **`onReload` prop**: A modal that reloads its query (filter, order, page, refresh, after a mutation) takes `onReload: (variables: Query['variables'], options?: UseQueryLoaderLoadQueryOptions) => void`. The opener passes its `loadQuery`.
- **Reload call**: An event handler in the modal calls `onReload({ ...queryRef.variables, …changes }, { fetchPolicy })`. A refresh and a reload after a mutation use `'network-only'`. The modal starts no reload from render or from an effect.
- **Previous result**: The modal reads `usePreloadedQuery(Query, useDeferredValue(queryRef))`, so the previous result stays on screen while the next one loads. `deferredQueryRef !== queryRef` is the modal's loading state.

### 5. Modals and drawers that follow this decision

| Modal or drawer                                                            | Query                                                                 | Opener                                                                      | Clicked control                                                             |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `AgentSettingModal`                                                        | `AgentSettingQuery`                                                   | `AgentActionButtons`                                                        | `IconButton` `clickAction`                                                  |
| `SessionSchedulingHistoryModal`                                            | `SessionSchedulingHistoryQuery`                                       | `SessionDetailContent`, `PendingSessionTable` in `PendingSessionsPanel.tsx` | `clickAction` in the first; a table row click and a name link in the second |
| `MyKeypairManagementModal`                                                 | `MyKeypairManagementQuery`                                            | `UserSettingsGeneralPane`                                                   | `clickAction`                                                               |
| `InviteFolderSettingModal`                                                 | `InviteFolderSettingQuery`                                            | `VFolderNodesV2`                                                            | `BAINameActionCell` action                                                  |
| `AutoScalingRuleEditorModal`                                               | `AutoScalingRuleEditorPresetsQuery`                                   | `DeploymentAutoScalingCardContent` in `DeploymentAutoScalingCard.tsx`       | `BAIButton` `action`, and the row action of `AutoScalingRuleListNodes`      |
| `RoleFormModal`                                                            | `RoleFormPermissionMatrixQuery`                                       | `RoleListTab` in `RBACManagementPage.tsx`, `RoleDetailDrawerV2`             | `BAIButton` `action` in the first, `clickAction` in the second              |
| `PresetDetailLoader` in `DeploymentAddRevisionModal.tsx`                   | `PresetDetailQuery`                                                   | `DeploymentAddRevisionModal`                                                | `clickAction`                                                               |
| `BAIProjectSettingModal` (BUI)                                             | `BAIProjectSettingQuery`                                              | `ProjectPage`                                                               | `BAIButton` `action` and a `BAINameActionCell` action                       |
| `EditingRegistryModal` in `ContainerRegistryList.tsx`                      | `EditingRegistryQuery`                                                | `ContainerRegistryList`                                                     | `BAINameActionCell` action                                                  |
| `AppConfigFixturePurgeImpact` in the purge confirm modal                   | `PurgeImpactQuery`                                                    | `AppConfigFixtureDiagnosticsSection`                                        | `BAIButton` `action`                                                        |
| `ResourceGroupDetailDrawer` with `ResourceGroupDefaultSessionOptionsPanel` | `ResourceGroupDetailQuery`, `ResourceGroupDefaultSessionOptionsQuery` | `ResourceGroupList`                                                         | title click of `BAINameActionCell`                                          |
| `StorageHostDetailDrawer` with `ProjectFolderPermissionPanel`              | `ProjectFolderPermissionQuery`, `ProjectFolderPermissionDomainQuery`  | `StorageProxyList`                                                          | `BAILink` click                                                             |

- **Reload exception**: `ResourceGroupDetailDrawer` follows sections 1 to 3 but not the last bullet of section 4. It reads its `queryRef` without `useDeferredValue` and calls `onReload` inside its own `startTransition`.

### 6. Queries that keep `useLazyLoadQuery`

- **Search param or event**: A modal or drawer opened by a search param or an event, such as the folder explorer that `FolderExplorerOpener` opens from the `folder` search param.
- **In-modal variables**: A query whose variables depend on what the user picks in the modal, such as `VariantDefaultModelDefinitionLoader` in `DeploymentAddRevisionModal.tsx`.
- **Shared owner**: A query owned by a shared component or hook that loads its own data wherever it renders: form selects such as `ProjectSelect` (through `useAccessibleProjects`) and `UserResourcePolicySelect`, `BAIEntityLabelTargetCell`, the dashboard panel bodies, and `useScopedAppConfig`.

## Rejected alternatives

- **Unawaited `loadQuery`**: The click calls `loadQuery` and sets the open state at once, and the modal suspends in `usePreloadedQuery`, as `RouteSchedulingHistoryModal` opened from `DeploymentReplicasCard` does. Its advantage is one call and no `fetchQuery`. It is rejected because the modal renders before its data exists: the user sees the previous screen, a Suspense fallback or nothing, depending on the Suspense boundaries around that modal.
- **Opener-owned `useTransition`**: The opener wraps `loadQuery` and the open state in its own `startTransition` and passes `isPending` to the button, as the setting modal of `ResourceGroupDetailDrawer` does. Its advantage is a loading state on a control that has no `clickAction`. It is rejected because React holds the previous screen only while no Suspense boundary mounts together with the modal, so each such modal needs a `<Suspense>` that stays mounted, as `ModelCardDetailLoader` in `DeploymentAddRevisionModal.tsx` has.
- **Caught failure with a toast**: The opener awaits `fetchQuery` in `try`/`catch`, logs the error and calls `message.error`, as `ProjectPage.openProjectAdminSettingModal` does. Its advantage is that the page stays on screen. It is rejected because ADR 0049 sends an error the component does not expect to a boundary, and a caught load would report the same backend failure as a toast from a click and as a boundary from a render.
- **Preloaded select queries**: The opener also loads the queries of the selects the modal renders. Its advantage is a modal with no loading state at all. It is rejected because each select owns its query and many parents render it, so every opener would have to know the queries of every component inside its modal.

## Consequences

- **Request timing**: The request starts in the click, and a closed modal runs no query. Each open sends one request, because `fetchQuery` always goes to the network.
- **Later open**: The modal appears after the response instead of at the click.
- **Wait without an indicator**: The row click and the name link in `PendingSessionsPanel.tsx`, the title click in `ResourceGroupList`, the link in `StorageProxyList` and an action in the More menu of `BAINameActionCell` wait with no loading indicator.
- **Failure scope**: A failed load replaces the card, tab or page around the clicked control with that boundary's error view. For `ResourceGroupDetailDrawer` and `StorageHostDetailDrawer` this includes queries that used to fail inside a boundary of one tab of the drawer.
- **Sites on a rejected shape**: #11905 does not change `RouteSchedulingHistoryModal` opened from `DeploymentReplicasCard`, the setting modal of `ResourceGroupDetailDrawer`, or `ModelCardDetailLoader`, which still calls `useLazyLoadQuery` for a card the click already knows. `ProjectPage.openProjectAdminSettingModal` awaits `fetchQuery` before it opens `ProjectAdminSettingModal` but still catches a failed load and shows `message.error`, so it does not follow section 3.
- **BUI contract**: `BAIProjectSettingModal` has a required `queryRef` prop. A caller that renders it must load `BAIProjectSettingQuery` first.

## Sources

- #11909, and #11905 (the conversion of the modals in section 5), decided on 2026-12-15.
- Relay documentation, [`useLazyLoadQuery`](https://relay.dev/docs/api-reference/use-lazy-load-query/); the same text is the doc comment of `useLazyLoadQuery` in the installed `react-relay` package (`relay-hooks/useLazyLoadQuery.js.flow`).
- Code: `react/src/components/AgentNodeItems/AgentActionButtons.tsx` and `react/src/components/AgentSettingModal.tsx` (a form modal), `react/src/components/UserSettingsGeneralPane.tsx` and `react/src/components/MyKeypairManagementModal.tsx` (a list modal with reloads), `packages/backend.ai-ui/src/components/Table/BAINameActionCell.tsx`, `.github/instructions/react.instructions.md` (the Relay section).
- Related: [ADR 0049](0049-error-boundary-fallback-policy.md) (which boundary shows an unexpected error), [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.md) (a page that loads each tab's `queryRef` in the tab click).

## Glossary

| Term   | Meaning                                                                                                                                                                                                 |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| opener | The opener is the component that calls `useQueryLoader` and renders the modal or drawer. The control the user clicks is in the opener or in a child that receives the opener's async handler as a prop. |
