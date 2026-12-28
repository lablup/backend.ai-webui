# 0063 — Query result retention between pages

## Summary

- The Relay store keeps the results of the last 200 queries that no mounted component uses, without an age limit.
- A page opened again renders its last result at once when its query uses `store-and-network`, and requests a new one.
- `store-or-network` is only for values that do not change in this tab, because it sends no request while the store has the result.
- When the refresh of a shown result fails, the result stays, and a notice with a retry button says that it is the previous one.
- When a second client signs in without a page reload, `react/src/RelayEnvironment.ts` replaces the Relay environment, so the new account starts with an empty store.

## Context

- **Small buffer**: The store kept the last 20 released queries. The admin dashboard runs 18 to 25 queries, so one visit to it dropped the results of every page visited before, and those pages showed skeletons again.
- **Reads without a request**: A `store-or-network` query, which is also the default of `useLazyLoadQuery` and `loadQuery`, sends no request while its result is in the store. With 20 kept results an old one was soon dropped. With 200 it stays, so a preset, a project or a resource group created in the same tab would stay invisible to such a query.
- **Account change**: Logout reloads the page, and act-as runs in a tab of its own, so both start with an empty store. A sign-in that fails after its user query leaves that account's results in the store for the next sign-in.

## Diagram

```mermaid
flowchart TD
  page["Page query"] -- "component unmounts" --> kept["Released results<br/>last 200"]
  kept -- "opened again: store-and-network" --> show["last result, then a new request"]
  kept -- "opened again: store-or-network" --> reuse["last result, no request"]
  kept -- "opened again: network-only" --> wait["request, as on a first visit"]
  signin["backend-ai-connected"] -- "another client filled the store" --> fresh["new Relay environment, TanStack Query results reset"]
```

## Decision

### 1. The limit of the store

- **Number**: `gcReleaseBufferSize` in `react/src/RelayEnvironment.ts` is 200. The oldest released query is dropped when one more is released.
- **No age limit**: `queryCacheExpirationTime` is not set. Relay counts the age from the response, so with a limit a page that stayed open longer than the limit shows its skeleton again right after the user leaves and comes back.

### 2. The fetch policy of a query

| Policy                      | Use it for                                                                                                                                                                                                                                               |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `store-and-network`         | Lists, dashboards, and limits a launch form checks                                                                                                                                                                                                       |
| `useRangeQuery`             | Dashboard cards whose time range ends now: a card opened again first shows the range it last showed, without a request, then requests the current one. It shows only a result that was on the screen and is still in the store                           |
| `useRefreshedLazyLoadQuery` | A value a user can change in this tab that a form, a select or a whole page reads, for example the options of a select or the allowed folder hosts                                                                                                       |
| `store-or-network`          | Only values that do not change in this tab, for example permission names, entity types, or the name of a selected item looked up by its ID                                                                                                               |
| `network-only`              | Values a confirm modal shows, and checks where an old answer tells the user something wrong, for example "no preset exists", and a list a form fills its fields from, because a list that changes after the first render would reset what the user typed |

- **Failed refresh**: When the request behind a kept result fails, the result stays usable and one notice at the top of the page says that it is the previous content. Its retry button requests only the failed queries, and nothing is retried by itself. The notice goes when a later request for the same query and variables succeeds, or when the component that shows the result unmounts. This covers `store-and-network`, `loadQuery` with that policy, and `useRefreshedLazyLoadQuery`. A modal or a drawer has no notice of its own unless it renders one for a permission it could not check.
- **Where the failure is caught**: Relay stores the error of a failed `store-and-network` request and throws it in the next render. `BackgroundRefreshEnvironment` in `backend.ai-ui`, the class of the app's Relay environment, ends such a request with the kept result instead. It reads the policy and the availability from Relay's `queryresource.fetch` log event. A first load, a `network-only` query, an imperative `fetchQuery`, also one that shares the request of a hook, and a mutation get their errors as before.
- **Denied refresh**: An expired login (401), a 403 and the codes `user_auth_forbidden` and `permission_access_forbidden` are not failed refreshes. A `store-and-network` query throws them at once, so the error boundary replaces the old content. `useRefreshedLazyLoadQuery` keeps its result, because a form reads it, and counts them as a failed refresh. A denied answer to the retry button goes to the error boundary around that button, and a hidden value stays hidden. A result of `useRefreshedLazyLoadQuery` stays then too, so a form keeps its input.
- **Values that must not be shown old**: While `useIsRefreshFailed(query, variables)` is true, a remaining amount and a displayed limit are replaced by `<BAIRefreshFailureNotice isContentHidden />`, and an action that needs the permission is disabled with the reason that the permission could not be checked, never as if it were missing (ADR 0049). The bounds and the allowed folder hosts of a launch form stay, because the manager checks them and an empty list would drop what the user selected. The row actions of a kept list stay for the same reason: the manager checks them, and the list stays usable.
- **Default policy**: A query without `fetchPolicy` counts as `store-or-network`. Name the policy when the value can change in this tab.
- **Last result of a card**: While a dashboard card with a time range, or the resource card of the Sessions page, shows the result of its last visit, its refresh button spins, and the time the dashboard gives as its last update is that result's time. When the request for the current result fails, the card shows its error or empty state instead of the last result. The cards that show a last result move to their current results together, as they do on a refresh: one slow query delays the new values of the others until it answers. A card with a query that has no last result moves on alone, without waiting. A dashboard card without a time range reads with `store-and-network`, so the Failed refresh item applies to it.
- **Component that reads an atom**: A component that reads a jotai atom, directly or through a hook such as `useBAISettingUserState`, and calls `useLazyLoadQuery` itself sends no request when it is opened again within five minutes, whatever the policy is. #12328 describes this defect, which is older than this decision, and lists the pages. `useRefreshedLazyLoadQuery` sends its request there too, and so does a query in a child component that reads no atom.
- **Mutations**: A value whose mutation returns the changed fields is updated in the store and may stay `store-or-network`. A list is not: a created or deleted item does not change it. When many rows each send the same small query, for example the resource group warning of each project on the Scheduler page, keep them `store-or-network` and call `invalidateRecord()` in the updater of the mutation that changes the value, so only the changed record is requested again.
- **Query that stays mounted**: A second component with the same query and variables gets the result of the mounted one. The project roles and the accessible projects, which the header and the menu keep mounted, are refreshed only by a reload or by the project selector, as before.
- **Launch forms**: The form opens at once with the last limits and takes the new ones when they arrive. The manager enforces the limits itself. `network-only` made the session launcher open in about 1.5 s instead of 0.14 s.
- **Chat**: The default deployment and the access tokens of a chat use `useRefreshedLazyLoadQuery`. A refreshed result does not disturb a chat in progress: only a new chat that is not stored yet takes a changed default deployment, and the token in use stays while it is valid. Without a deployment the query is skipped (`isSkipped`).
- **Access token lists**: The two lists of deployment access tokens keep `store-and-network`, so a deleted token can be listed until the refresh answers.

### 3. One store per signed-in client

- **Replacement**: `RelayEnvironment.ts` records the clients that sent requests through the current environment. On `backend-ai-connected` it makes a new environment when one of them is not the connected client. `DefaultProviders` passes the new environment to React. `ResetQueriesOnClientChange` resets the TanStack Query results of the client `BAIConfigProvider` provides, so mounted components request theirs again.
- **Import**: `RelayEnvironment` is a live binding. Code outside React reads it when it sends a request and does not copy it to a module variable.

## Rejected alternatives

- **No limit on the number**: Every page of the session would reopen at once. Rejected, because the store would grow with every filter and page number the user tries.
- **An age limit of five or 30 minutes**: `queryCacheExpirationTime` would bound the age of a result. Rejected, because a page read for longer than the limit would show its skeleton again, a value created a minute ago would still be missing, and Relay does not check the age of records that another kept query holds.
- **A retained query per page**: The router would keep the main query of each visited page. Rejected, because every page would need code for it, while the store option covers all of them.
- **Clearing the records of the existing store**: The environment would stay the same object. Rejected, because React Relay keeps results per environment outside the store, and those would still be read.
- **A hook that wraps `useLazyLoadQuery`**: Each query would report its own failure. Rejected, because more than 100 files would change, and a query that does not use the hook would still turn into an error later.

## Consequences

- A launch form opened again shows its last limits until the new ones arrive.
- Queries that moved from `store-or-network` to `useRefreshedLazyLoadQuery` send one more request each time their component mounts again.
- The queries that already used `store-and-network` keep it. After a failed refresh they show the kept result with the notice. A page whose result was not kept shows the error.
- One notice speaks for the whole page, so it does not name the card or table whose refresh failed. A failure in an open modal or drawer shows on the page behind it.
- The notice depends on the `queryresource.fetch` log event, which Relay may change in an upgrade. `backgroundRefresh.test.tsx` in `backend.ai-ui` fails then.
- The page uses more memory. #12261 holds the comparison between 20 and 200 results.
- A new query that reads a changing value with the default policy shows an old value until the tab is reloaded. No lint rule reports it; review checks it.

## Sources

- #12261 — the issue, with the measurement that led to this decision.
- #12398 — the failed refresh and its notice.
- Decided 2026-12-24. The number and the missing age limit are defaults chosen for that change.

Related: [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.md) (tab queries), [ADR 0053](0053-preloaded-queries-for-click-opened-modals.md) (modal queries)
