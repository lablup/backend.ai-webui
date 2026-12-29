# 0055 — Relay network and store for the v2 Go API

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- `data/schema.graphql` is `api/schema.graphql` of the backend.ai `v2` branch with every `extend type` block merged into its base type, and relay-compiler reads it alone. No client directive (`@since`, `@sinceMultiple`, `@deprecatedSince`, `@deprecatedSinceMultiple`, `@skipOnClient`) exists, and no document or component chooses fields by manager version.
- Every request goes out unsigned with the login session cookie: GraphQL is `POST /api/admin/gql`, REST is below `/api/v2`. There is no subscription network; state changes arrive by [polling](#glossary).
- An error is read from GraphQL `errors[].extensions.code` or from the REST problem+json `error_code` and `msg`, both shaped `{domain}_{operation}_{detail}`.
- The Relay store keys a `Node` by its global `id` and a [non-Node id type](#glossary) by `<typename>:<uuid>`.
- A screen reads with one route query and colocated fragments, pages with `limit` and `offset`, polls with `useStatusPolling`, refreshes after a mutation by the table in section 7, and uses `entityId` everywhere outside the store.

## Context

- **Server**: The v2 Go manager serves GraphQL at `POST /api/admin/gql` and REST at `/api/v2/<entity>/...`. It accepts a personal bearer token or a login session cookie, and refuses a keypair HMAC signature and the `X-BackendAI-SessionID` header (backend.ai BEP-1086, auth). It has no `Subscription` type and recommends polling (BEP-1086, events).
- **Before this decision**: `RelayEnvironment.ts` signed `/admin/gql` with the keypair, removed version-gated fields through `graphql-transformer.ts` before sending ([ADR 0006](0006-version-gated-field-pairs-across-manager-versions.md), [ADR 0010](0010-component-level-manager-version-gates.md)), received subscriptions through `graphql-sse`, and stored a removed field as `null` (`treatMissingFieldsAsNull`).
- **Store keys**: Relay's default `getDataID` takes `id` whatever the type. Seven v2 types that do not implement `Node` carry `id: UUID!`: `ResourcePresetAvailability`, `SessionScopeRef`, `AgentResourceScopeRef`, `ResourceAllocationScopeRef`, `PartialBulkFailure`, `TransitionHistory`, `AuditLog`. Two of them with the same UUID would share one record; `ResourcePresetAvailability` answers different values per input for the same preset.
- **Page shape**: Search answers `<X>Page { items, totalCount }` with `limit` and `offset`. Eight `Query` fields (`adminAuditLogConnection`, `adminUsersConnection`, ...) answer a cursor `<X>Connection`, ordered by creation time only and read forward only.

## Diagram

```mermaid
flowchart LR
  route["Route query<br/>useLazyLoadQuery"] -- "fragment refs" --> rows["Row, state and detail fragments<br/>useFragment"]
  route -- "operation text and variables" --> env["RelayEnvironment<br/>createFetchFn, getDataID"]
  poll["useStatusPolling<br/>pauses on a hidden tab"] -- "nodes(ids) every 2 s" --> env
  poll -- "list refetch every 30 s" --> route
  env -- "newSignedRequest('POST', '/admin/gql')" --> client["backend.ai-client<br/>apiURL, _wrapWithPromise"]
  client -- "POST /api/admin/gql, session cookie" --> manager["v2 manager"]
  client -- "/api/v2/..., session cookie" --> manager
  manager -- "data and errors[].extensions.code" --> client
  manager -- "problem+json error_code, msg" --> client
```

## Decision

### 1. Schema and compiler

| Item              | Value                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Schema            | `data/schema.graphql`, written by `node scripts/sync-v2-schema.mjs <backend.ai>/api/schema.graphql`, which merges the `extend type` blocks into their base types with `buildSchema` and `printSchema`. relay-compiler reads an `extend type` field in a schema file as a client extension and leaves it out of the operation text. `relay-base.config.js` points relay-compiler at it |
| Client directives | None. `data/client-directives.graphql`, `react/src/helper/graphql-transformer.ts` and `graphqlClientDirectives.ts` are deleted                                                                                                                                                                                                                                                        |
| Version gates     | None. A field the schema has is selected; a field it lacks is not. `isManagerVersionCompatibleWith` and `supports` calls go with the screens that hold them                                                                                                                                                                                                                           |

### 2. Requests

| Item         | Value                                                                                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| URL          | `Client.apiURL`: `/admin/gql` becomes `<endpoint>/api/admin/gql`, a `/server` path `<endpoint><path>` (the login endpoints), any other path `<endpoint>/api/v2<path>`, in both connection modes |
| Credential   | `_wrapWithPromise` sends `credentials: 'include'`. No `Authorization`, `X-BackendAI-Version`, `X-BackendAI-Date` or `X-BackendAI-SessionID` header                                              |
| Relay fetch  | `createFetchFn` posts the operation text unchanged through `newSignedRequest('POST', '/admin/gql')` and hands Relay the whole body. A 401 becomes an `AuthorizationError`                       |
| Subscription | None. `createRelayEnvironment(fetch)` creates the network without a subscribe function; `graphql-sse` is not a dependency                                                                       |
| Reachability | `Client.probeServer` posts `/api/v2/app-configs/public/get`, the path open before login. A problem+json 4xx counts as an answer                                                                 |
| Old paths    | The `bai/no-func-path` lint rule rejects a `/func` path segment in the sources of `react`, `backend.ai-ui` and `backend.ai-client`                                                              |

### 3. Errors

| Source                   | Read                                                                                                                         |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| REST 4xx                 | `_wrapWithPromise` throws `msg` and `description` from the problem `msg`, and `error_code`                                   |
| REST 5xx                 | The problem has no `msg`; `title` is the description                                                                         |
| GraphQL, non-2xx         | `error_code` from `errors[0].extensions.code`, `msg` from `errors[0].message`                                                |
| GraphQL root field error | `Client.query` throws it with `error_code`; Relay keeps `extensions.code` and adds `extensions.rawErrorMessage` for `@catch` |

A screen chooses its message by the last `_` part of the code: `bad-request`, `unauthorized`, `forbidden`, `not-found`, `conflict`, `not-implemented`.

### 4. Scalars and store keys

| Scalar                     | TypeScript                                                                     |
| -------------------------- | ------------------------------------------------------------------------------ |
| `UUID`, `DateTime`, `Date` | `string`                                                                       |
| `Decimal`                  | `string`, computed with `react/src/helper/big-number.ts`                       |
| `BigInt`                   | `number` (every `BigInt` field is a byte size below `Number.MAX_SAFE_INTEGER`) |
| `JSON`                     | `unknown`, narrowed where it is read                                           |

`getDataID` in `RelayEnvironment.ts` returns `id` unchanged unless it is a bare UUID, which only a non-Node type has; that `id` becomes `<typename>:<uuid>`. `treatMissingFieldsAsNull` is off, since no field is removed before sending.

The key holds the type and the UUID only, not the field arguments. A non-Node type whose value changes with the input, such as `ResourcePresetAvailability` per `projectId` and `resourceGroupId`, keeps one record per preset, and a read with other inputs overwrites it. The query that reads such a type with several inputs separates them with an alias per input or a path-based id; the session launcher work does this.

### 5. Reads and pages

- A route has one `useLazyLoadQuery`; its children take fragments (`queryRef`, `{typeName}Frgmt`).
- An entity has three fragments on its concrete type: a row fragment, a state fragment (`id`, `state`, `desiredState` and what the status display needs) and a detail fragment. They share the record, so polling the state fragment updates rows and details.
- A numbered table builds `limit`, `offset`, `filter` and `orderBy` from URL state and passes `items` to a plural fragment; `totalCount` gives the page count. A select or "load more" list appends offset pages with `useLazyPaginatedQuery`. Only the eight `<X>Connection` fields use `usePaginationFragment` with `@connection`.
- A relation field is nullable when the caller may not read the target, so a relation field never takes `@required(action: THROW)`.

### 6. Polling

`useStatusPolling` (`packages/backend.ai-ui/src/hooks/useStatusPolling.ts`) takes a `nodes(ids)` query that spreads the state fragment, the Relay ids of the rows in transition, and the list refetch.

| Item               | Value                                                                                                             |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| List               | `onStableTick` every 30 s (`STABLE_POLL_INTERVAL_MS`)                                                             |
| Rows in transition | `nodes(ids)` every 2 s (`TRANSITION_POLL_INTERVAL_MS`), 100 ids per request, no tick while a request is in flight |
| Hidden tab         | No request of either kind (`useInterval`)                                                                         |
| `null` answer      | `onVanished(ids)`: the row was purged or is no longer readable                                                    |

### 7. Refresh after a mutation

| Mutation                                  | Refresh                                                              |
| ----------------------------------------- | -------------------------------------------------------------------- |
| update, restore, terminate, state request | Spread the screen's fragments on the returned entity; no refetch     |
| partial bulk update, restore              | Spread the row fragment on `successes`; show `failed`                |
| create, soft delete, purge, link          | Refetch the list                                                     |
| unlink                                    | `purgedId @deleteRecord`; refetch a list whose `totalCount` is shown |

### 8. Identifiers

| Use                                                                             | Value                                                                     |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| URL, route parameter, select value, filter, scope, mutation argument, REST call | `entityId`, or the UUID field of a relation or field row                  |
| Relay store, `@refetchable`, `node`/`nodes`, `@deleteRecord`, React `key`       | `id`                                                                      |
| Never                                                                           | Decoding `id` or building it from a type name (`toLocalId`, `toGlobalId`) |

## Rejected alternatives

- **Keep the client directives against the v2 schema**: the screens of older managers would keep working from one document. Rejected because the v2 branch talks to one server, so every gate is a branch that never runs.
- **A merged schema of v2 and the old manager**: the old documents would keep compiling. Rejected because the Go server does not answer the old fields, so a screen that compiles still fails at run time.
- **An explicit list of the non-Node types in `getDataID`**: the rule would name its types. Rejected because a new non-Node type with `id: UUID!` would silently share records until someone extends the list; the UUID shape covers it.
- **An `@connection` handler over offset pages**: `usePaginationFragment` would work on every list. Rejected because it patches Relay internals and offset pages duplicate or skip rows when earlier rows change.

## Consequences

- relay-compiler fails on the integration branch until every screen's documents match the v2 schema.
- `get_manager_version` and the version checks in screens remain until the login and area work removes them; they have no effect on requests.
- A REST call with no v2 path keeps its method and answers 404 under `/api/v2` until its screen moves.
- The keypair signing helpers stay in `Client` for the Electron local proxy (`src/wsproxy`), which no request of the web app uses.

## Sources

- #11969; backend.ai BEP-1086 (v2 API: operations, auth, events), `api/AGENTS.md` of the backend.ai `v2` branch. Decided 2026-12-17.
- Related: [ADR 0006](0006-version-gated-field-pairs-across-manager-versions.md), [ADR 0010](0010-component-level-manager-version-gates.md), [ADR 0036](0036-component-unit-test-conventions.md).

## Glossary

| Term             | Meaning                                                                                                                 |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Polling          | Reading the same query again on a timer instead of receiving pushed updates                                             |
| Non-Node id type | A GraphQL type that does not implement `Node` but has an `id: UUID!` field, whose value is unique only within that type |
