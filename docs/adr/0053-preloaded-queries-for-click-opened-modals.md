# 0053 — Preloaded queries for click-opened modals

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- A modal that a button or a `BAINameActionCell` action opens, with body query variables known at the click, does not call `useLazyLoadQuery`. It takes a `queryRef` and reads it with `usePreloadedQuery`. The [opener](#glossary) owns `useQueryLoader`.
- The opener calls `loadQuery` and opens the modal in the button's action (`BAIButton` `action`, Astryx `clickAction`, a `BAINameActionCell` action's `action`), which runs in a transition. The modal suspends, React keeps the current screen, and the button shows its loading state until the modal can render.
- Nothing catches a failed request. The modal's render throws it to the nearest error boundary above the modal (ADR 0049). The modal handles a root field that comes back `null` with a visible state of its own.
- A Suspense boundary around the modal is mounted before the click and never mounts together with the modal. This narrows ADR 0051 for these modals.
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
  User->>Opener: click on a button or a BAINameActionCell action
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

- **Scope**: The rule binds a modal in `react/` or `packages/backend.ai-ui/` when both hold: a button (`BAIButton`, Astryx `Button` or `IconButton`) or a `BAINameActionCell` action opens it, and the opener knows the body query variables at the click. Which prop the button uses today does not decide the scope: a button that opens such a modal from `onClick` is in scope and does not follow section 2. A modal opened from a button inside a drawer is in scope, as `RoleFormModal` opened from the edit button of `RoleDetailDrawerV2` is. Section 6 lists what is out of scope.
- **Modal contract**: The modal declares its query at module level, takes the required prop `queryRef: PreloadedQuery<…>` and reads it with `usePreloadedQuery`. It does not call `useLazyLoadQuery` for that query.
- **Null root field**: The manager answers a denied or failed field with HTTP 200, `null` for that field and an entry in `errors[]`, and `usePreloadedQuery` then returns `null` without throwing. The modal handles a `null` root field with a visible state of its own ([ADR 0049](0049-error-boundary-fallback-policy.md)). A modal that edits one record never renders a `null` record as its create mode.
- **Query export**: The modal's file exports the query when the opener is in another file (`export const FooQuery = graphql…`), and keeps it unexported when the opener is in the same file. A BUI modal also exports the query and its operation type from the package.
- **Opener contract**: The opener calls `useQueryLoader<…>(Query)` and renders the modal only while `queryRef != null`.
- **State reset**: The opener's close handler clears the `open` state and calls `disposeQuery()`, the third value `useQueryLoader` returns. `queryRef` becomes `null`, the `queryRef != null` condition unmounts the modal, and each open mounts a new modal, so no form value, filter, sort order or page survives from the previous open. The opener does not wrap the modal in `BAIUnmountAfterClose`. ui-common's `Modal` has no exit animation, so the unmount cuts none short.
- **No `afterClose`**: A modal unmounted this way does not fire `afterClose`. The opener does in the close handler what it would have done there.
- **Modal mounted by other state**: When other state mounts the modal, such as the record being edited or a confirm modal that is always mounted, the close handler still calls `disposeQuery()`.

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
- **Set, not toggle**: The update that shows the modal sets a value (`setOpen(true)`) and never toggles one. A second click while the query loads then repeats the same update instead of undoing the first.
- **Required prop**: The button runs the handler from the prop in the table, never from `onClick`.

| Clicked control                               | Prop that runs the handler  | Feedback during the wait                 |
| --------------------------------------------- | --------------------------- | ---------------------------------------- |
| `BAIButton`                                   | its `action` prop           | The button shows its loading state.      |
| Astryx `Button` or `IconButton`               | its `clickAction` prop      | The button shows its loading state.      |
| A `BAINameActionCell` action shown as an icon | the action's `action` field | The icon button shows its loading state. |
| A `BAINameActionCell` action in the More menu | the action's `action` field | The More button shows its loading state. |

- **Control in a child component**: When a child renders the button, the opener passes the handler down as a prop typed `() => Promise<void>`, and the child gives it to `action`, never to `onClick`.
- **Transition owner**: `BAIButton` passes `action` to Astryx `clickAction`, which runs it in the button's `useTransition`. `BAINameActionCell` passes `action` to the `clickAction` of ui-common `NameActionCell`, which gives it to the icon button and runs a More menu action in its own `useTransition`.
- **No boundary mounted with the modal**: No Suspense boundary mounts together with the modal between the opener and the component that calls `usePreloadedQuery`, so the opener never writes `{queryRef != null && <Suspense>…</Suspense>}`. A boundary that mounts inside a transition shows its fallback at once, so the modal would appear with a skeleton and the button would leave its loading state early. A child of the modal that has its own Suspense boundary shows that fallback inside the open modal, as the scope selects of `RoleFormModal` do.
- **Lint guard**: #11905 adds `suspenseWithPreloadedModalRestriction`, a `no-restricted-syntax` selector in `packages/eslint-config-bai/react.js` that `react/src` and `packages/backend.ai-ui/src` use. It reports a `<Suspense>` that is the direct result of a condition on an identifier named `queryRef` or ending in `QueryRef`: `queryRef != null && <Suspense>`, `queryRef && <Suspense>` and `queryRef ? <Suspense> : null`. The out-of-scope opener of section 6 carries an inline disable that states its reason. The selector has no suppressions baseline, because [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md) gives none to a `no-restricted-*` rule.
- **Boundary mounted before the click**: The opener may keep a `<Suspense fallback={null}>` mounted at all times around the `queryRef != null` condition, and needs one when a child of the modal can suspend after the modal is open: that suspension is outside the transition and would otherwise reach the page's boundary. `VFolderNodesV2` keeps one around `VFolderDeployModal`.
- **Relation to ADR 0051**: [ADR 0051](0051-suspense-boundary-placed-by-the-caller.md) lets each caller place the boundary and names `null` as the fallback for a closed modal. For a modal in scope the caller still owns the boundary, and the two bullets above narrow where it may sit.

### 3. A failed request reaches the error boundary above the modal

- **No catch**: The action has no `try`/`catch` and shows no toast for a failed request. `loadQuery` does not throw. The modal's `usePreloadedQuery` throws the error of a request that failed (a network error, or a response `RelayEnvironment.ts` turns into a thrown error) during render. A field error on HTTP 200 does not throw; section 1 covers it.
- **Boundary**: A failed backend request is not an error the modal expects, in the terms of [ADR 0049](0049-error-boundary-fallback-policy.md). The nearest error boundary above the modal shows it. The opener renders the modal, so that boundary is the `BAIErrorBoundary` of the card or tab panel that holds the opener, or else the page's boundary.
- **No boundary in the modal**: The opener and the modal add no error boundary for the load, and the modal has no error boundary with a `null` fallback around the component that calls `usePreloadedQuery`. Such a boundary would open the modal empty.
- **Failed reload**: A reload of section 4 goes through the same read, so a failed reload throws to the same boundary and unmounts everything under it: the opener, the open modal and all content in the modal. Content that is shown once or is not saved yet survives only when it is rendered above that boundary, or when the modal starts no reload while that content is on screen.

### 4. A reload inside the modal goes through `onReload`

- **`onReload` prop**: A modal that reloads its query (filter, order, page, refresh, after a mutation) takes `onReload: (variables: Query['variables'], options?: UseQueryLoaderLoadQueryOptions) => void`. The opener passes its `loadQuery`.
- **Reload call**: An event handler in the modal calls `onReload({ ...queryRef.variables, …changes }, { fetchPolicy })` and always passes a fetch policy, because the default `'store-or-network'` sends no request for variables already in the store. A refresh and a reload after a mutation pass `'network-only'`. [ADR 0074](0074-store-updates-after-a-relay-mutation.md) decides which mutations reload. A filter, order or page change passes `'network-only'` or `'store-and-network'`. The modal starts no reload from render or from an effect.
- **Previous result**: The modal reads `usePreloadedQuery(Query, useDeferredValue(queryRef))`, so the previous result stays on screen while the next one loads. `deferredQueryRef !== queryRef` is the modal's loading state. `RouteSchedulingHistoryModal` reloads this way.

### 5. Modals that #11905 converts

- **Conversion list**: #11905 converts the modals in the table to sections 1 to 4. Until it lands, each of them calls `useLazyLoadQuery`, and several of the buttons open with `onClick`. The last column is the button's prop after #11905.

| Modal                                                    | Opener                                                                | Button's prop after #11905                                             |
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

- **Row click or link**: A modal that a table row click, a title click or a link opens is out of scope and keeps its own loading state.
- **Drawer**: This ADR does not cover drawers, whichever control opens them. A drawer opened by a button, such as `ModelCardDrawer` opened from an `IconButton` in `DeploymentAddRevisionModal.tsx`, keeps its own loading.
- **Out-of-scope opener of a converted modal**: A converted modal requires a `queryRef`, so an out-of-scope opener of it owns its own `useQueryLoader`, calls `loadQuery` with `'network-only'` in its plain handler, and keeps its own Suspense boundary around the modal. It may keep `BAIUnmountAfterClose` and dispose the query from `afterClose`. That boundary is the caller's loading state under ADR 0051, and the rule against a boundary that mounts with the modal does not bind it. `PendingSessionTable` in `PendingSessionsPanel.tsx` opens `SessionSchedulingHistoryModal` from a row click and a name link, while the button in `SessionDetailContent` that opens the same modal is in scope.
- **Search param or event**: A modal opened by a search param or an event, such as the folder explorer that `FolderExplorerOpener` opens from the `folder` search param.
- **In-modal variables**: A query whose variables depend on what the user picks in the modal, such as `VariantDefaultModelDefinitionLoader` in `DeploymentAddRevisionModal.tsx`.
- **Shared owner**: A query owned by a shared component or hook that loads its own data wherever it renders: form selects such as `ProjectSelect` (through `useAccessibleProjects`) and `UserResourcePolicySelect`, `BAIEntityLabelTargetCell`, the dashboard panel bodies, and `useScopedAppConfig`.

## Rejected alternatives

- **Awaited `fetchQuery` before `loadQuery`**: The handler awaits `fetchQuery(...).toPromise()`, then calls `loadQuery` with `'store-or-network'` and opens the modal. Its advantage is that the modal renders only after its data exists. It is rejected for three reasons: the handler takes two steps for one request, the store can drop the data between them, and an update that follows an `await` is not a transition update, so a child of the modal that suspends on mount sends the page's Suspense boundary to its fallback.
- **`loadQuery` outside a transition**: A button's `onClick` calls `loadQuery` and sets the open state, or a Suspense boundary mounts with the modal. Its advantage is that the opener needs no `action` prop. It is rejected because the nearest Suspense boundary then shows its fallback: the page's skeleton, or a skeleton inside the open modal.
- **Caught failure with a toast**: The opener awaits `fetchQuery` in `try`/`catch` before it opens the modal, logs the error and calls `message.error`, as `ProjectPage.openProjectAdminSettingModal` does. Its advantage is that the page stays on screen. It is rejected because ADR 0049 sends an error the component does not expect to a boundary, and a caught load would report the same backend failure as a toast from a click and as a boundary from a render.
- **Preloaded select queries**: The opener also loads the queries of the selects the modal renders. Its advantage is a modal with no loading state at all. It is rejected because each select owns its query and many parents render it, so every opener would have to know the queries of every component inside its modal.

## Consequences

- **Request timing**: The request starts in the click, and a closed modal runs no query. Each open sends one request.
- **Later open**: The modal appears after the response, and after every child of the modal that suspends on mount outside a Suspense boundary of its own is ready, instead of at the click.
- **More menu action**: An action in the More menu of `BAINameActionCell` runs the same handler, and the More button shows its loading state until the modal can render.
- **Failure scope**: A failed request, on open or on a reload, replaces the card, tab or page around the modal with that boundary's error view.
- **Earlier preloaded modals**: #11905 does not change four openers that differ from sections 1 and 2. `DeploymentReplicasCard` (`RouteSchedulingHistoryModal`), `DeploymentBasicInfoCard` (`DeploymentSchedulingHistoryModal`) and `VFolderNodesV2` (`VFolderDeployModal`) open with `'store-and-network'`, wrap the modal in `BAIUnmountAfterClose` and never call `disposeQuery()`. `ResourceGroupDetailDrawer` opens its setting modal from its own `useTransition`, passes `isPending` to the edit button, wraps the modal in `BAIUnmountAfterClose` and disposes the query from `afterClose`.
- **Opener that still catches**: `ProjectPage.openProjectAdminSettingModal` awaits `fetchQuery` before it opens `ProjectAdminSettingModal`, catches a failed load and shows `message.error`. It follows neither section 2 nor section 3.
- **BUI contract**: #11905 gives `BAIProjectSettingModal` a required `queryRef` prop. A caller that renders it must load the modal's query first.

## Sources

- #11909, and #11905 (the conversion of the modals in section 5), decided on 2026-12-15.
- Relay documentation, [`useLazyLoadQuery`](https://relay.dev/docs/api-reference/use-lazy-load-query/); the same text is the doc comment of `useLazyLoadQuery` in the installed `react-relay` package (`relay-hooks/useLazyLoadQuery.js.flow`).
- Code: `packages/backend.ai-ui/src/components/BAIButton.tsx` and `packages/backend.ai-ui/src/components/Table/BAINameActionCell.tsx` (the controls that run an action in a transition), `react/src/pages/DeploymentDetailPage/components/RouteSchedulingHistoryModal.tsx` (a modal that reads a `queryRef` and reloads through `onReload`), `.github/instructions/react.instructions.md` (the Relay section).
- Related: [ADR 0049](0049-error-boundary-fallback-policy.md) (which boundary shows an unexpected error), [ADR 0051](0051-suspense-boundary-placed-by-the-caller.md) (the caller places the Suspense boundary; section 2 narrows its "Caller" item for these modals), [ADR 0027](0027-dashboard-filter-bar.md) (the manager's `null` field with `errors[]`), [ADR 0054](0054-eslint-suppressions-baseline-for-new-lint-rules.md) (no baseline for a `no-restricted-*` rule), [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.md) (a page that loads each tab's `queryRef` in the tab click).

## Glossary

| Term   | Meaning                                                                                                                                                                                      |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| opener | The opener is the component that calls `useQueryLoader` and renders the modal. The button the user clicks is in the opener or in a child that receives the opener's async handler as a prop. |
