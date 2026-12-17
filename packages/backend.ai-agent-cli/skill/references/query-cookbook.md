# `bai-agent query` cookbook

Ready-to-run documents. Copy one, pass it to `bai-agent query '<document>'`, add
`--var k=v` for the variables it declares. Every block here is validated against
`data/schema.graphql` by `packages/backend.ai-agent-cli/src/init/skill.test.ts`,
so a block that stops matching the SDL fails CI rather than failing at a user.

**Pagination**: every list is offset mode (`limit` + `offset`) and answers
`items` and `totalCount`. Never add an argument from another mode — see
`.claude/rules/graphql-pagination.md`.

**Links**: `query` annotates every node whose type has a resource page with
`webui_path` / `webui_url` (inline on the node, and again under `data.links`).
Hand the `webui_url` — or `webui_path` if no WebUI origin is known — to the
user so they can open it themselves; never describe a click path you could
report directly.

## Sessions

### 1. My sessions, newest first — offset mode (`limit` + `offset`)

```graphql
query Sessions($limit: Int!, $offset: Int!, $filter: ScopedSessionFilter) {
  mySessions(
    limit: $limit
    offset: $offset
    filter: $filter
    orderBy: [{ createdAt: DESC }]
  ) {
    totalCount
    items {
      id
      entityId
      name
      state
      sessionType
      createdAt
      resourceGroup {
        name
      }
    }
  }
}
```

`--var limit=20 --var offset=0`. Filter by state with
`--var 'filter={"state":{"equals":"RUNNING"}}'`. Rows carry `webui_path`
`/session?sessionDetail=<entityId>`. A superadmin who wants the whole cluster
uses `adminSessions` with the same arguments instead.

### 2. One session in full

```graphql
query Session($id: UUID!) {
  session(id: $id) {
    id
    entityId
    name
    state
    desiredState
    result
    createdAt
    startedAt
    terminatedAt
    resourceAllocation {
      requested {
        slotName
        quantity
      }
      used {
        slotName
        quantity
      }
    }
  }
}
```

`--var id=<entityId from entry 1>` — the UUID, not the global `id`. Follow up
by giving the user `webui_path` `/session?sessionDetail=<entityId>` (or the
row's `webui_url`).

## Storage

### 3. Virtual folders — offset mode (`limit` + `offset`)

```graphql
query VFolders($limit: Int!, $offset: Int!, $filter: ScopedVFolderFilter) {
  myVFolders(
    limit: $limit
    offset: $offset
    filter: $filter
    orderBy: [{ createdAt: DESC }]
  ) {
    totalCount
    items {
      id
      entityId
      name
      state
      usageMode
      mountPermission
      createdAt
      storageVolume {
        name
      }
    }
  }
}
```

`--var limit=20 --var offset=0`. Narrow it with
`--var 'filter={"name":{"contains":"my-folder"}}'` — a filter is a GraphQL
input object, and a string field takes a `StringFilter`. Rows carry
`webui_path` `/data?folder=<entityId>`.

## Serving

### 4. Model service deployments — offset mode (`limit` + `offset`)

```graphql
query Deployments($limit: Int!, $offset: Int!) {
  myDeployments(limit: $limit, offset: $offset) {
    totalCount
    items {
      id
      entityId
      name
      state
      url
      replicaCount
      createdAt
      resourceGroup {
        name
      }
    }
  }
}
```

`--var limit=10 --var offset=0`. `state` is one of `PENDING`, `DEPLOYING`,
`ROLLING_BACK`, `READY`, `TERMINATING`, `TERMINATED`. Rows carry `webui_path`
`/deployments/<entityId>`.

## Cluster

### 5. Agents — offset mode (`limit` + `offset`)

```graphql
query Agents($limit: Int!, $offset: Int!) {
  adminAgents(
    limit: $limit
    offset: $offset
    filter: { status: { equals: ALIVE } }
  ) {
    totalCount
    items {
      id
      name
      status
      schedulable
      architecture
      version
      resourceGroup {
        name
      }
      resources {
        slotName
        capacity
        used
      }
    }
  }
}
```

`--var limit=20 --var offset=0`. Agents have no detail page yet, so the rows
carry no `webui_path`; because the root field is list-shaped, `data.links`
carries one entry for the whole field, pointing at `/admin/agent?tab=agents`.
Hand that over. A singular root field (`agent(id: …)`) gets no link at all.

### 6. Resource groups

```graphql
query ResourceGroups($limit: Int!, $offset: Int!) {
  adminResourceGroups(
    limit: $limit
    offset: $offset
    filter: { isActive: true }
  ) {
    totalCount
    items {
      id
      name
      description
      isActive
      isPublic
      useHostNetwork
    }
  }
}
```

`--var limit=20 --var offset=0`.

### 7. Resource presets

```graphql
query ResourcePresets($limit: Int!, $offset: Int!, $filter: AdminResourcePresetFilter) {
  adminResourcePresets(limit: $limit, offset: $offset, filter: $filter) {
    totalCount
    items {
      id
      name
      sharedMemory
      resourceSlots {
        slotName
        quantity
      }
      resourceGroup {
        name
      }
    }
  }
}
```

`--var limit=20 --var offset=0`. `--var 'filter={"name":{"equals":"gpu-small"}}'`
narrows it.

## Accounts

### 8. Users — offset mode (`limit` + `offset`)

```graphql
query Users($limit: Int!, $offset: Int!) {
  adminUsers(limit: $limit, offset: $offset, orderBy: [{ email: ASC }]) {
    totalCount
    items {
      id
      username
      email
      fullName
      role
      state
      isActive
      createdAt
    }
  }
}
```

`--var limit=20 --var offset=0`. `state` is one of `READY`, `DELETED`,
`PURGING`, and `isActive` tells whether the account may sign in —
`bai-agent explain User.state` for the meanings.

### 9. Projects — offset mode (`limit` + `offset`)

```graphql
query Projects($limit: Int!, $offset: Int!) {
  adminProjects(limit: $limit, offset: $offset) {
    totalCount
    items {
      id
      name
      description
      type
      state
      createdAt
    }
  }
}
```

`--var limit=10 --var offset=0`. Every list takes offset mode only, so there is
no `first` or `after` to add.

## Mutations

### 10. Create a VFolder — allow-listed, needs `--allow-mutation`

```graphql
mutation CreateFolder($input: CreateVFolderInput!) {
  createVFolder(input: $input) {
    id
    entityId
    name
    state
  }
}
```

Save the document above as `cookbook-10.graphql` first, then run it through the
root proxy from the repository root:

```bash
pnpm run bai-agent query --allow-mutation --json \
  --var 'input={"name":"demo","usageMode":"GENERAL","cloneable":false}' \
  "$(cat cookbook-10.graphql)"
```

`createVFolder` is one of the two names on
`packages/backend.ai-agent-cli/src/mutation-allowlist.ts`. The result's
`data.links` entry is annotated with a `webui_path` / `webui_url` built from
the folder's `entityId`, the raw UUID the Data page wants. Hand the user the
emitted `webui_url` — it opens the folder that was just created.

### 11. Delete a VFolder — refused on purpose

```graphql
mutation DeleteFolder($id: UUID!) {
  deleteVFolder(id: $id) {
    id
  }
}
```

This document is valid GraphQL and valid against the SDL, and it still never
runs: the gate refuses it **before any network call**, whether or not you pass
`--allow-mutation`. Only the message differs. Without the flag:

```
error: Mutation "deleteVFolder" needs --allow-mutation.
code:  mutation_refused
hint:  /data
```

With `--allow-mutation`, because `deleteVFolder` is not on the allow-list:

```
error: Mutation "deleteVFolder" is not on the allow-list.
code:  mutation_refused
hint:  /data
```

Exit 4 either way. Give the person the `hint` page and let them delete it from
the Data page — do not look for another route to the same effect.
