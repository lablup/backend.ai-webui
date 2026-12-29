# 0065 — Deployments listed by kind, each kind through its own API

## Summary

- The three deployment lists have two kind tabs: model deployments (default) and general deployments.
- A model deployment is read and terminated through the model deployment API; a general deployment through the deployment API.
- The kind is in the URL (`?tab=`, or `?kind=` on the admin page) through `useTabQuerySnapshot` (ADR 0021).
- Both kinds share the deployment detail addresses.

## Context

- **Two entities**: The server has a model deployment on top of a deployment of the same UUID, marked `managedBy: MODEL_DEPLOYMENT`. Its permissions, filter and order inputs differ from those of a deployment.
- **One list**: Each console listed every deployment through the deployment API, so a model deployment and a general deployment showed the same columns.
- **Tabs already there**: The admin page `/admin/deployments` already uses `?tab=` for deployments, presets, model cards and more.

## Diagram

```mermaid
flowchart LR
  list["deployment list of a console"]
  model["model tab"]
  general["general tab"]
  modelApi["scopedModelDeployments / adminModelDeployments"]
  api["scopedDeployments / adminDeployments"]
  detail["DeploymentDetailPage"]
  list --> model
  list --> general
  model -->|"rows: ModelDeployment.deployment"| modelApi
  general -->|"managedBy notEquals MODEL_DEPLOYMENT"| api
  model -->|"deploymentId"| detail
  general -->|"deploymentId"| detail
```

## Decision

### 1. Two kind tabs, each with its own API

- **Model tab**: It reads `scopedModelDeployments` (`adminModelDeployments` on the admin page) and terminates with `terminateModelDeployment`.
- **General tab**: It reads `scopedDeployments` (`adminDeployments`) with `managedBy: { notEquals: MODEL_DEPLOYMENT }`, which includes a deployment nothing manages, and terminates with `terminateDeployment`.
- **One table**: Both tabs draw `BAIModelDeploymentNodes` from `Deployment` rows. The model tab also passes the model deployments for the model and runtime variant columns; the general tab shows the image and port columns.
- **Filter and order**: A tab offers only the conditions its filter input has, and drops the others from a URL. The model tab has no label condition and no replica condition.

### 2. The kind tab in the URL

- **Values**: `model` and `general`; an unknown or missing value is `model`.
- **User and project admin lists**: The key is `tab`.
- **Admin page**: The kind tabs are a second tab set inside the Deployments tab, under the key `kind`. The page holds `useTabQuerySnapshot` with `isActive` only on that tab, and clears and restores `kind` with the rest of the tab's state.

### 3. Shared detail addresses

- **Detail**: Both kinds open `deployments/:deploymentId` of the console.
- **Back to the list**: A list passes its address as `listHref` in the location state, and the breadcrumb link to that list uses it.

### 4. Deployment groups

A deployment group tab, when the public API has one, is a third value of the same tab set.

## Rejected alternatives

- **One list with a kind column**: One query and no tabs. It is rejected because the two kinds have different columns, filters and permissions.
- **Every list through the deployment API, split by `managedBy`**: One API. It is rejected because a model deployment's permissions and shares belong to the model deployment, and its model revision is read from there.
- **Kind as more values of the admin page's `tab`**: One key. It is rejected because the kinds are two views of the Deployments tab, not pages next to presets and model cards.

## Consequences

- **No `managedBy`**: The server has migrated every existing model deployment, so a deployment with no `managedBy` is a general deployment, and its screens read no model field from it.
- **Detail opened without a list**: A detail page opened by its address or from a dashboard panel links back to the tab of the deployment's kind, read from `managedBy`.

## Sources

- #11969 (epic), 2026-12-24.

Related: [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.md).
