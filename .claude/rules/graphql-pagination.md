---
paths:
  - "react/**/*.{tsx,ts}"
  - "packages/backend.ai-ui/**/*.{tsx,ts}"
  - "e2e/**/*.ts"
  - "e2e-agent/**/*.ts"
---

# GraphQL Pagination, Order and Filter Variables (v2 API)

A v2 list field is one of two kinds. Its type decides the arguments; a field
never takes both.

| Kind                   | Arguments                                  | Result                              | Use for                                               |
| ---------------------- | ------------------------------------------ | ----------------------------------- | ----------------------------------------------------- |
| Offset page `<X>Page`  | `limit` + `offset` (+ `filter`, `orderBy`) | `items`, `totalCount`               | Page-number tables, selects, "load more"              |
| Cursor `<X>Connection` | `first` + `after`                          | `edges { node cursor }`, `pageInfo` | The few time-ordered logs that only have a Connection |

A Page field has no `first`; a Connection field has no `offset`, no
`orderBy` and no `totalCount` (fixed `created_at DESC`). relay-compiler
rejects a mix.

## Rules

1. **A page-number table** reads its variables from `useBAIOffsetPageState`
   (component state) or `useBAIOffsetPageStateOnSearchParam` (URL keys
   `current`, `pageSize`, `order`, `filter`) in
   `react/src/hooks/reactPaginationQueryOptions.tsx`. Pass
   `variables.limit`, `variables.offset`, `variables.filter` and
   `variables.orderBy`, merging page-owned conditions into `filter` with
   `combineFilters`. Use `queryOptions` as the `useLazyLoadQuery` options
   (it holds the `store-and-network` / `network-only` branch) and
   `updateFetchKey` to refetch.
2. **A select or "load more" list** uses `useLazyOffsetPageQuery`
   (`backend.ai-ui`) with `getPage: (r) => r.<field>`. Select `id` in
   `items` next to the fragment spread: items are deduplicated by `id`
   unless `getId` is given, and an item with no id is never deduplicated.
3. **Count only**: select `totalCount` alone; the server reads no rows when
   `items` is not selected.
4. **orderBy** is a list of `@oneOf` entries with one key each:
   `[{ createdAt: DESC }]`. Build it from a UI order string (`-createdAt`)
   with `convertToV2OrderBy`; read it back with
   `convertFirstV2OrderByToString`. Pass the sortable fields of the
   `<X>OrderBy` input as `orderFields`; a stored order on another field
   (an old bookmark) falls back to the default order.
5. **filter**: `AND`, `OR` and `NOT` are lists of at least one filter.
   `toV2GraphQLFilter` rewrites a stored filter into that shape and drops
   empty combinators. `BAIGraphQLPropertyFilter` already emits lists.
   When the filter input has no `AND`, give `BAIGraphQLPropertyFilter`
   `maxConditions={1}`.
6. **A Connection field** uses `usePaginationFragment` + `@connection` with
   `first` + `after` only.

## Pattern

```tsx
const { variables, queryOptions, setFilter, setOrder, ...page } =
  useBAIOffsetPageStateOnSearchParam<AdminDomainFilter, DomainOrderBy>({
    pageSize: 10,
    order: "-createdAt",
    orderFields: ["createdAt", "updatedAt", "name"],
  });
const deferredVariables = useDeferredValue(variables);
const { adminDomains } = useLazyLoadQuery<DomainListPageQuery>(
  graphql`
    query DomainListPageQuery(
      $limit: Int!
      $offset: Int!
      $filter: AdminDomainFilter
      $orderBy: [DomainOrderBy!]
    ) {
      adminDomains(
        limit: $limit
        offset: $offset
        filter: $filter
        orderBy: $orderBy
      ) {
        items {
          id
          ...DomainNodesFragment
        }
        totalCount
      }
    }
  `,
  deferredVariables,
  queryOptions,
);
```

## Deprecated

`useBAIPaginationOptionState`, `useBAIPaginationOptionStateOnSearchParam`
(they return `first` next to `offset`), `convertToOrderBy`,
`convertFirstOrderByToString` (`{ field, direction }` shape) and
`useLazyPaginatedQuery` stay only until each screen moves to the v2 API. Do
not use them in new code.
