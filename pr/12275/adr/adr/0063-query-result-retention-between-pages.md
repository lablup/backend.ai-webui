# 0063 — Query result retention between pages

## Summary

- The Relay store keeps the results of the last 200 queries that no mounted component uses, each for at most five minutes after the response arrived.
- A page opened again within that time renders its last result at once when its query uses `store-and-network`, and requests a new one.
- When a second client signs in without a page reload, `react/src/RelayEnvironment.ts` replaces the Relay environment, so the new account starts with an empty store.

## Context

- **Small buffer**: The store kept the last 20 released queries. The admin dashboard runs 18 to 25 queries, so one visit to it dropped the results of every page visited before, and those pages showed skeletons again.
- **No age limit**: A `store-or-network` query sends no request while its result is in the store. The hooks that read storage host permissions and project roles use it, and nothing limited the age of what they reused.
- **Account change**: Logout reloads the page, and act-as runs in a tab of its own, so both start with an empty store. A sign-in that fails after its user query leaves that account's results in the store for the next sign-in.

## Diagram

```mermaid
flowchart TD
  page["Page query"] -- "component unmounts" --> kept["Released results<br/>last 200, five minutes"]
  kept -- "opened again within five minutes" --> show["store-and-network: last result, then a new request"]
  kept -- "older than five minutes" --> wait["request, as on a first visit"]
  signin["backend-ai-connected"] -- "another client filled the store" --> fresh["new Relay environment, TanStack Query cache cleared"]
```

## Decision

### 1. Limits of the store

| Store option               | Value        | Meaning                                                           |
| -------------------------- | ------------ | ----------------------------------------------------------------- |
| `gcReleaseBufferSize`      | 200          | the number of released queries whose results stay                 |
| `queryCacheExpirationTime` | five minutes | the age at which Relay calls a result stale and requests it again |

- **Every fetch policy**: The age limit holds for `store-or-network` too, so a permission read with it is at most five minutes old when a component mounts.
- **Mounted components**: The limit does not refetch a query while its component stays mounted. Such a component refreshes through its own fetch key.

### 2. What a page may render from the store

- **Lists and dashboards**: They use `store-and-network` for the first load and show that a refresh is running.
- **Limits a launch form checks**: They use `store-and-network`, never `store-or-network`: the form opens at once and takes the new limits when they arrive, and the manager enforces the limits itself. `network-only` made the session launcher open in about 1.5 s instead of 0.14 s.
- **Values a user acts on without a later check**: Values a confirm modal shows, tokens and secrets use `network-only`.

### 3. One store per signed-in client

- **Replacement**: `RelayEnvironment.ts` records the clients that sent requests through the current environment. On `backend-ai-connected` it makes a new environment when one of them is not the connected client. `DefaultProviders` passes the new environment to React and clears the TanStack Query cache.
- **Import**: `RelayEnvironment` is a live binding. Code outside React reads it when it sends a request and does not copy it to a module variable.

## Rejected alternatives

- **No limit on the number**: Every page of the session would reopen at once. Rejected, because the store would grow with every filter and page number the user tries.
- **A retained query per page**: The router would keep the main query of each visited page. Rejected, because every page would need code for it, while the store option covers all of them.
- **Clearing the records of the existing store**: The environment would stay the same object. Rejected, because React Relay keeps results per environment outside the store, and those would still be read.

## Consequences

- A page reopened after more than five minutes shows its skeleton again.
- A launch form opened again shows its last limits, up to five minutes old, until the new ones arrive.
- The page uses more memory. #12261 holds the comparison between 20 and 200 results.
- A `store-or-network` hook that mounts after five minutes suspends for one request, where it reused the old result before.

## Sources

- #12261 — the issue, with the measurement that led to this decision.
- Decided 2026-12-24. The number and the time limit are defaults chosen for that change.

Related: [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.md) (tab queries), [ADR 0053](0053-preloaded-queries-for-click-opened-modals.md) (modal queries)
