# 0053 — Preloaded queries for click-opened modals

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- A modal opened by a button that has an action (`BAIButton` `action`, Astryx `clickAction`, a `BAINameActionCell` action), and whose body query variables are known at the click, does not call `useLazyLoadQuery`. It takes a `queryRef` and reads it with `usePreloadedQuery`. The [opener](#glossary) owns `useQueryLoader`.
- The opener calls `loadQuery` and opens the modal in the button's action, which runs in a transition. The modal suspends, React keeps the current screen, and the button shows its loading state until the modal can render.
- Nothing catches a failed load. The modal's render throws it to the nearest error boundary above the modal (ADR 0049).
- A drawer, a modal opened by a row click, a link, a search param or an event, a query whose variables are decided inside the modal, and a query owned by a shared component or hook are out of scope.

## Context

- **Request after render**: A modal that calls `useLazyLoadQuery` starts its request when it renders, one render after the click. The modal opens empty and shows a skeleton until the response arrives.
- **Queries of closed modals**: A modal that calls `useLazyLoadQuery` without a guard on `open` runs its query while closed, each time the row or page that holds it mounts.
- **Relay's recommendation**: The Relay documentation of `useLazyLoadQuery` says the hook "waits until render to start a data fetch" and tells the reader to prefer `usePreloadedQuery`, whose `queryRef` comes from `useQueryLoader` ([render-as-you-fetch](0021-per-tab-url-state-for-multi-tab-pages.md#glossary)).
- **Differing openers**: The openers that already preloaded a modal's query differed in who owned the transition, in the fetch policy, and in what they did with a failed load.

## Diagram

```mermaid
sequenceDiagram
  participant User
  participant Opener as Opener (owns useQueryLoader)
  participant Relay as Relay network and store
  participant Modal as Modal (usePreloadedQuery)
  participant Boundary as Error boundary above the modal
  User->>Opener: click on a button that has an action
  Opener->>Relay: loadQuery(variables, fetchPolicy network-only), in the transition of the button's action
  Relay-->>Opener: queryRef of the request in flight
  Opener->>Modal: open state set in the same transition, render with queryRef and onReload
  Modal->>Relay: usePreloadedQuery(Query, queryRef) suspends
  Note over Opener,Modal: React keeps the current screen and the button shows its loading state
  alt the request succeeds
    Relay-->>Modal: response
    Modal-->>User: the modal appears with its data
  else the request fails
    Relay-->>Modal: error
    Modal-->>Boundary: usePreloadedQuery throws the error in render
  end
  User->>Modal: change filter, order or page, or refresh
  Modal->>Opener: onReload(changed variables, fetch policy)
  Opener->>Modal: next queryRef
```

## Decision

### 1. The modal reads a `queryRef` and the opener owns `useQueryLoader`

- **Scope**: The rule binds a modal in `react/` or `packages/backend.ai-ui/` when both hold: the control that opens it is a button with an action (`BAIButton` `action`, Astryx `Button` or `IconButton` `clickAction`, a `BAINameActionCell` action), and the opener knows the body query variables at the click. A modal opened from such a button inside a drawer is in scope, as `RoleFormModal` opened from the edit button of `RoleDetailDrawerV2` is. Section 6 lists what is out of scope.
- **Modal contract**: The modal declares its query at module level, takes the required prop `queryRef: PreloadedQuery<…>` and reads it with `usePreloadedQuery`. It does not call `useLazyLoadQuery` for that query.
- **Query export**: The modal's file exports the query when the opener is in another file (`export const FooQuery = graphql…`), and keeps it unexported when the opener is in the same file. A BUI modal also exports the query and its operation type from the package.
- **Opener contract**: The opener calls `useQueryLoader<…>(Query)` and renders the modal only while `queryRef != null`.
- **State reset**: A preloaded modal stays mounted while it is closed, and the opener loads the default variables on each click. The opener wraps the modal in `BAIUnmountAfterClose` at the call site when the modal keeps state that the new load would contradict: form values, a filter, a sort order or a page.

### 2. The opener calls `loadQuery` and opens the modal inside the button's action

- **Handler**: The action makes two calls with nothing awaited before them: `loadQuery(variables, { fetchPolicy: 'network-only' })`, then the update that shows the modal (an `open` flag, or the record the modal edits). When `queryRef != null` alone shows the modal, `loadQuery` is the only call. The opener uses no `fetchQuery`, no `useRelayEnvironment` and no `startTransition` of its own.

  ```tsx
  action={async () => {
    loadQuery(variables, { fetchPolicy: 'network-only' });
    setOpen(true);
  }}
  ```

- **Transition updates**: The button runs its action inside a transition, so both calls are transition updates. The modal suspends in `usePreloadedQuery`, React keeps the current screen, and the button stays in its loading state until the modal's query and every child of the modal that suspends on mount are ready.
- **Fetch policy on open**: Every opener passes `'network-only'`, so each open shows data from a new request.
- **Action prop**: The table lists the prop that runs the handler for each control.

| Clicked control                               | Prop that runs the handler  | Feedback during the wait                 |
| --------------------------------------------- | --------------------------- | ---------------------------------------- |
| `BAIButton`                                   | its `action` prop           | The button shows its loading state.      |
| Astryx `Button` or `IconButton`               | its `clickAction` prop      | The button shows its loading state.      |
| A `BAINameActionCell` action shown as an icon | the action's `action` field | The icon button shows its loading state. |
| A `BAINameActionCell` action in the More menu | the action's `action` field | None.                                    |

- **Control in a child component**: When a child renders the button, the opener passes the handler down as a prop typed `() => Promise<void>`, and the child gives it to `action`, never to `onClick`.
- **Transition owner**: `BAIButton` passes `action` to Astryx `clickAction`, which runs it in the button's `useTransition`. `BAINameActionCell` renders an icon action as a `BAIButton` and runs a More menu action in its own `useTransition`.
- **No boundary mounted with the modal**: No Suspense boundary mounts together with the modal between the opener and the component that calls `usePreloadedQuery`. A boundary that mounts inside a transition shows its fallback at once, so the modal would appear with a skeleton and the button would leave its loading state early. A child of the modal that has its own Suspense boundary shows that fallback inside the open modal, as the scope selects of `RoleFormModal` do.

### 3. A failed load reaches the error boundary above the modal

- **No catch**: The action has no `try`/`catch` and shows no toast for a failed load. `loadQuery` does not throw. The modal's `usePreloadedQuery` throws the error of the failed request during render.
- **Boundary**: A failed backend request is not an error the modal expects, in the terms of [ADR 0049](0049-error-boundary-fallback-policy.md). The nearest error boundary above the modal shows it. The opener renders the modal, so that boundary is the `BAIErrorBoundary` of the card or tab panel that holds the opener, or else the page's boundary.
- **No boundary in the modal**: The opener and the modal add no error boundary for the load, and the modal has no error boundary with a `null` fallback around the component that calls `usePreloadedQuery`. Such a boundary would open the modal empty.

### 4. A reload inside the modal goes through `onReload`

- **`onReload` prop**: A modal that reloads its query (filter, order, page, refresh, after a mutation) takes `onReload: (variables: Query['variables'], options?: UseQueryLoaderLoadQueryOptions) => void`. The opener passes its `loadQuery`.
- **Reload call**: An event handler in the modal calls `onReload({ ...queryRef.variables, …changes }, { fetchPolicy })`. A refresh and a reload after a mutation use `'network-only'`. The modal starts no reload from render or from an effect.
- **Previous result**: The modal reads `usePreloadedQuery(Query, useDeferredValue(queryRef))`, so the previous result stays on screen while the next one loads. `deferredQueryRef !== queryRef` is the modal's loading state. `RouteSchedulingHistoryModal` reloads this way.

### 5. Modals that #11905 converts

- **Conversion list**: #11905 converts the modals in the table to sections 1 to 4. Until it lands, each of them calls `useLazyLoadQuery`.

| Modal                                                    | Opener                                                                | Button                                                                 |
| -------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `AgentSettingModal`                                      | `AgentActionButtons`                                                  | `IconButton` `clickAction`                                             |
| `SessionSchedulingHistoryModal`                          | `SessionDetailContent`                                                | `clickAction`                                                          |
| `MyKeypairManagementModal`                               | `UserSettingsGeneralPane`                                             | `clickAction`                                                          |
| `InviteFolderSettingModal`                               | `VFolderNodesV2`                                                      | `BAINameActionCell` action                                             |
| `AutoScalingRuleEditorModal`                             | `DeploymentAutoScalingCardContent` in `DeploymentAutoScalingCard.tsx` | `BAIButton` `action`, and the row action of `AutoScalingRuleListNodes` |
| `RoleFormModal`                                          | `RoleListTab` in `RBACManagementPage.tsx`, `RoleDetailDrawerV2`       | `BAIButton` `action` in the first, `clickAction` in the second         |
| `PresetDetailLoader` in `DeploymentAddRevisionModal.tsx` | `DeploymentAddRevisionModal`                                          | `clickAction`                                                          |
| `BAIProjectSettingModal` (BUI)                           | `ProjectPage`                                                         | `BAIButton` `action` and a `BAINameActionCell` action                  |
| `EditingRegistryModal` in `ContainerRegistryList.tsx`    | `ContainerRegistryList`                                               | `BAINameActionCell` action                                             |
| `AppConfigFixturePurgeImpact` in the purge confirm modal | `AppConfigFixtureDiagnosticsSection`                                  | `BAIButton` `action`                                                   |

### 6. What is out of scope

- **Opening control without an action**: A modal or drawer that a table row click, a title click or a link opens is out of scope and keeps its own loading state. The drawers of this app open this way, so no drawer is in scope. `PendingSessionTable` in `PendingSessionsPanel.tsx` opens `SessionSchedulingHistoryModal` from a row click and a name link, while the button in `SessionDetailContent` that opens the same modal is in scope.
- **Search param or event**: A modal opened by a search param or an event, such as the folder explorer that `FolderExplorerOpener` opens from the `folder` search param.
- **In-modal variables**: A query whose variables depend on what the user picks in the modal, such as `VariantDefaultModelDefinitionLoader` in `DeploymentAddRevisionModal.tsx`.
- **Shared owner**: A query owned by a shared component or hook that loads its own data wherever it renders: form selects such as `ProjectSelect` (through `useAccessibleProjects`) and `UserResourcePolicySelect`, `BAIEntityLabelTargetCell`, the dashboard panel bodies, and `useScopedAppConfig`.

## Rejected alternatives

- **Awaited `fetchQuery` before `loadQuery`**: The handler awaits `fetchQuery(...).toPromise()`, then calls `loadQuery` with `'store-or-network'` and opens the modal. Its advantage is that the modal renders only after its data exists. It is rejected for three reasons: the handler takes two steps for one request, the store can drop the data between them, and an update that follows an `await` is not a transition update, so a child of the modal that suspends on mount sends the page's Suspense boundary to its fallback.
- **`loadQuery` outside a transition**: A plain `onClick` calls `loadQuery` and sets the open state, or a Suspense boundary mounts with the modal. Its advantage is that the opener needs no `action` prop. It is rejected because the nearest Suspense boundary then shows its fallback: the page's skeleton, or a skeleton inside the open modal.
- **Caught failure with a toast**: The opener awaits `fetchQuery` in `try`/`catch` before it opens the modal, logs the error and calls `message.error`, as `ProjectPage.openProjectAdminSettingModal` does. Its advantage is that the page stays on screen. It is rejected because ADR 0049 sends an error the component does not expect to a boundary, and a caught load would report the same backend failure as a toast from a click and as a boundary from a render.
- **Preloaded select queries**: The opener also loads the queries of the selects the modal renders. Its advantage is a modal with no loading state at all. It is rejected because each select owns its query and many parents render it, so every opener would have to know the queries of every component inside its modal.

## Consequences

- **Request timing**: The request starts in the click, and a closed modal runs no query. Each open sends one request.
- **Later open**: The modal appears after the response, and after every child of the modal that suspends on mount outside a Suspense boundary of its own is ready, instead of at the click.
- **Wait without an indicator**: An action in the More menu of `BAINameActionCell` runs the same handler and waits with no loading indicator for the whole of that time.
- **Failure scope**: A failed load replaces the card, tab or page around the modal with that boundary's error view.
- **Earlier preloaded modals**: #11905 does not change two openers that differ from section 2. `DeploymentReplicasCard` opens `RouteSchedulingHistoryModal` from a `clickAction` with `'store-and-network'`. `ResourceGroupDetailDrawer` opens its setting modal from its own `useTransition` and passes `isPending` to the edit button.
- **Opener that still catches**: `ProjectPage.openProjectAdminSettingModal` awaits `fetchQuery` before it opens `ProjectAdminSettingModal`, catches a failed load and shows `message.error`. It follows neither section 2 nor section 3.
- **BUI contract**: #11905 gives `BAIProjectSettingModal` a required `queryRef` prop. A caller that renders it must load the modal's query first.

## Sources

- #11909, and #11905 (the conversion of the modals in section 5), decided on 2026-12-15.
- Relay documentation, [`useLazyLoadQuery`](https://relay.dev/docs/api-reference/use-lazy-load-query/); the same text is the doc comment of `useLazyLoadQuery` in the installed `react-relay` package (`relay-hooks/useLazyLoadQuery.js.flow`).
- Code: `packages/backend.ai-ui/src/components/BAIButton.tsx` and `packages/backend.ai-ui/src/components/Table/BAINameActionCell.tsx` (the controls that run an action in a transition), `react/src/pages/DeploymentDetailPage/components/RouteSchedulingHistoryModal.tsx` (a modal that reads a `queryRef` and reloads through `onReload`), `.github/instructions/react.instructions.md` (the Relay section).
- Related: [ADR 0049](0049-error-boundary-fallback-policy.md) (which boundary shows an unexpected error), [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.md) (a page that loads each tab's `queryRef` in the tab click).

## Glossary

| Term   | Meaning                                                                                                                                                                                      |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| opener | The opener is the component that calls `useQueryLoader` and renders the modal. The button the user clicks is in the opener or in a child that receives the opener's async handler as a prop. |
