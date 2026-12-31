# 0074 — Store updates after a Relay mutation

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- A mutation that changes fields of an entity already in the Relay store selects those fields in its response. Relay merges the response into the [normalized record](#glossary) by `id`, every component that reads the record renders the new values, and the caller sends no [refetch](#glossary).
- A mutation that only changes an entity's state, such as activating or deactivating it, is such an update. The row stays in its list with the new state, even when the list's filter no longer matches it, until the user refreshes the list.
- A mutation that adds a row to a list or removes one from it, such as a create, a delete or a restore, refetches the list.
- An update keeps its refetch only when the [payload](#glossary) cannot return what changed.
- The decision covers `react/src` and `packages/backend.ai-ui/src`. Review checks it; no lint rule does.

## Context

- **Normalized store**: Relay keeps one record per `id`, and every fragment that selects a field of that record reads the same copy. Relay writes a mutation response into the store the same way it writes a query response.
- **Refetch after every success**: The usual call site is `onRequestClose={(success) => { if (success) updateFetchKey(); }}`. `react/src` and `packages/backend.ai-ui/src` update a [fetch key](#glossary) about 130 times in 82 files. After an update, that call sends the list query again for values the mutation response could have carried, and the list shows its loading state. A page that preloads its query (ADR 0053) refetches with `onReload(variables, { fetchPolicy: 'network-only' })` instead.
- **Payloads that carry the entity**: Most mutation payloads in `data/schema.graphql` return the changed entity, such as `ModifyUser.user` and `UpdateResourcePresetPayload.resourcePreset`.
- **Payloads without the entity**: Some legacy payloads return only `ok` and `msg`, such as `ModifyAgent`, `ModifyImage`, `ModifyKeyPair`, `ModifyScalingGroup`, `ModifyResourcePreset` and the three `Modify*ResourcePolicy` types.

## Diagram

```mermaid
flowchart TD
  done["Mutation"] -- "success" --> what{"What did the mutation change?"}
  what -- "a row was added or removed" --> refetch["Caller refetches and the list query runs again"]
  what -- "fields or state of an entity in the store" --> carry{"Can the payload return every changed field the list reads?"}
  carry -- "yes" --> select["Mutation selects those fields"]
  select -- "response fields" --> merge["Relay merges them into the record by id"]
  merge -- "new field values" --> row["The row renders them in place, with no request"]
  carry -- "no" --> keep["Caller keeps the refetch, with a one-line reason"]
```

## Decision

### 1. An update mutation selects what it changed

- **Selection set**: The mutation selects the returned entity and every field that a mounted component reads and the mutation's input can change. Relay merges them into the record by `id`.
- **Fragment spread**: The mutation spreads the fragment the row already renders when one exists, so the selection follows the component. Without such a fragment, the author lists the fields.
- **Computed fields**: The mutation also selects a field the server computes from the change, such as a status or a timestamp.
- **Partial selection**: A field that the input can change, a component reads and the payload omits leaves that component on the old value. The author adds the field, or keeps the refetch under section 4.
- **Call site**: The call site sends no refetch after such a mutation.

### 2. A patched row stays in its list

- **State change**: The mutation behind an Activate or Deactivate action changes the entity's state and keeps the entity in the list. It is an update and not a delete. Activating or deactivating a user is one. The mutation selects the state field, and the row stays in the list it was shown in, with its new state, even when that list shows only the other state.
- **Visible action**: The action the page shows decides, not the name of the mutation. Deactivate and Activate on the Reservoir page run `partialBulkDeleteArtifacts` and `partialBulkRestoreArtifacts`, and they are state changes.
- **Other labels**: An action with another label is an update when it changes a value on a row the user keeps looking at. It belongs to section 3 when its purpose is to put a row into the list or take one out.
- **Filter and sort**: When the changed field is part of the list's `filter` or `orderBy`, the call site still sends no refetch. The row keeps its place and shows the values the user just saved.
- **Actions offered by tab or filter**: An action that a page offers because of the selected tab or filter, such as the bulk Purge on the inactive users tab, checks the state of each selected row before it runs. A row can stay on a tab whose filter it no longer matches.
- **List count**: The total of the list and a count in its tab label follow the same rule. They keep their value until the list query runs again.
- **Other list**: A list with its own query, such as the inactive tab, gains the row when its query next runs.
- **Next refresh**: The list query evaluates its filter and sort again for the page on screen when the user presses the refresh button (`BAIFetchKeyButton`), changes the filter or the sort, or opens the page again. The row then moves or leaves.

### 3. A create or delete refetches the list

- **Row added or removed**: The caller refetches the list after the mutation behind an action the page shows as Create, Delete, Move to trash, Restore or Purge. Each of them puts a row into a list or takes one out, also when the server keeps the entity and only changes its status.
- **List-editing directives**: New code does not use Relay's `@appendEdge`, `@prependEdge`, `@deleteEdge` or `@deleteRecord`. The server decides a row's position by sort, filter and page, and the client cannot compute it. `BAIImportArtifactModal.tsx` uses `@appendEdge` from before this decision.

### 4. Updates that keep the refetch

| Case                                                                             | Example                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The payload does not return the entity the list reads                            | `ModifyAgent` returns only `ok` and `msg`; the legacy container registry save returns a V1 record while `ContainerRegistryList` reads V2 records; `adminUpdateKeypairV2` returns a `KeyPairV2` while `AdminUserCredentialList` reads `KeyPair` records from `keypair_list`. |
| The mutation changes entities the payload does not return                        | A resource policy change that recomputes the quota of several users.                                                                                                                                                                                                        |
| The page shows a total or usage that the server computes from the changed values | A resource usage summary above the list. The list's own count is section 2.                                                                                                                                                                                                 |

- **Reason comment**: A refetch after an update carries a one-line comment that names the reason, such as `// ModifyAgent returns only ok and msg`.
- **Hand-written `updater`**: An `updater` passed to the mutation may write a field into the store only when the mutation sent that field and the server stores it unchanged. For a value the server transforms, the call site refetches.
- **`invalidateRecord()`**: When many rows each read the changed value through their own small `store-or-network` query, the mutation's `updater` also calls `invalidateRecord()` on the record, as [ADR 0063](0063-query-result-retention-between-pages.md) section 2 decides. The call makes only those small queries request the value again. A list that reads the entity still refetches under this section: `BAIProjectSettingModal.tsx` invalidates the record for `modify_group`, and `ProjectPage` refetches its project list.

### 5. The call site decides the refetch

- **`success` argument**: A modal calls `onRequestClose(success)` with `true` whenever its mutation succeeded. It does not pass `false` to stop the caller's refetch.
- **Preloaded query**: [ADR 0053](0053-preloaded-queries-for-click-opened-modals.md) section 4 passes `'network-only'` to `onReload` after a mutation. This decision narrows that reload to the mutations of section 3 and the cases of section 4.
- **Create or update**: A modal that serves both takes a nullable `*Frgmt` prop, where `null` means create. The caller refetches for create, and for update only in a case of section 4. When the update's payload returns the entity, the call is `if (success && !editingFrgmt) updateFetchKey()`.

### 6. Existing call sites and review

- **Existing refetches**: This decision converts no call site. An author who changes a mutation or its call site for another reason applies sections 1 to 5 to it.
- **Review**: A reviewer checks sections 1 to 5. `.claude/skills/relay-mutation-store-updates/SKILL.md` holds the worked examples.

## Rejected alternatives

- **Refetch after every mutation**: Every call site refetches on success, so the list always shows what the server holds. Rejected, because an update then costs a second request and a loading state for values the response can carry, and nobody notices a payload that selects too little.
- **Refetch when the state or a filtered field changes**: The list always matches its filter. Rejected, because the row the user just changed moves or disappears before the user sees the saved state, and the refresh button already evaluates the filter again.
- **List-editing directives for create and delete**: `@appendEdge` and `@deleteRecord` change the list with no request. Rejected, because a page-sized list that the server sorts and filters gets a row at a position the client guessed.
- **Hand-written `updater` for every `ok` and `msg` mutation**: The call site writes the sent values into the store and skips the refetch. Rejected as the default, because the client then assumes the server stored each value unchanged.
- **Lint rule for a refetch after an update**: A `no-restricted-syntax` selector can match `if (success) updateFetchKey()`. Rejected, because the selector cannot tell a create from an update or read the cases of section 4 (FR-3372).

## Consequences

- **Request count**: An update sends one request, and the list shows no loading state after it.
- **Rows outside the filter**: A list can show a row that no longer matches its filter or sort, and a count that is off by that row, until the next refresh.
- **Page boundary**: With `limit` and `offset`, a page the user opens after the change is counted by the server without the changed row, while the page already on screen is not requested again. One row that moved up into the earlier page is on neither page until the user refreshes. This is accepted.
- **Tab-gated actions**: A page that gates an action on its tab or filter has to check each row's own state before it drops the refetch after a state change.
- **Selection upkeep**: A field added to a row's fragment that a mutation can change has to reach that mutation's selection. A fragment spread does this without a second edit; a hand-listed selection does not.
- **Two forms in the tree**: Call sites written before this decision keep their refetch until an author changes them.

## Sources

- #12588 — the issue that records this decision.
- FR-3170 — the audit of refetches after mutations; FR-3372 — its analysis, which left a lint rule out.
- `.claude/skills/relay-mutation-store-updates/SKILL.md` — the working guide with worked examples.
- [Relay: GraphQL mutations](https://relay.dev/docs/guided-tour/updating-data/graphql-mutations/) — how a mutation response updates the store.
- Decided 2026-12-29.

Related: [ADR 0053](0053-preloaded-queries-for-click-opened-modals.md) (how a click-opened modal loads its query), [ADR 0063](0063-query-result-retention-between-pages.md) (how long a query result stays in the store).

## Glossary

| Term              | Meaning                                                                                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Normalized record | Relay stores each entity once under its `id`, and every query, fragment and mutation response that returns that entity reads or writes this one record.  |
| Payload           | The object type a mutation field returns, such as `ModifyUser`, whose fields the mutation document selects.                                              |
| Refetch           | The call site runs the list query again: it updates a fetch key, calls `onReload` or `loadQuery` with `'network-only'` (ADR 0053), or calls `refetch()`. |
| Fetch key         | A value passed to a query as `fetchKey`; a call such as `updateFetchKey()` changes it, and the query runs again.                                         |
