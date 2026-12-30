# DeploymentDetailPage

- Serves three routes: `/project/:projectName/deployments/:deploymentId`, `/project/:projectName/admin/deployments/:deploymentId` and `/admin/deployments/:deploymentId`; respectively any project member, project admins of that project, plus superadmin members by URL (`access: 'projectAdmin'`), and superadmin only.
- Detail of one deployment. `managedBy` picks the kind, not the address (ADR 0065): a model deployment shows its model, endpoint and Start chat; a general deployment shows what it runs, how to reach it and View logs. Basic info, revisions, replicas and auto-scaling rules are the same cards for both, in `components/`.
- The banners and the title sit above five tabs (`?tab=`, `useTabQuerySnapshot` of ADR 0021, default `overview`): `overview` (summary, basic info), `revisions`, `replicas`, `auto-scaling`, `addresses` (with their count). Only the active tab is mounted, so polling and anything a banner opens belong to the page.
- `#revisions` moves `?tab` to `revisions` and `#access-tokens` (built by `packages/backend.ai-agent-cli/src/webui-path.ts`, and in older links) to `addresses`; picking a tab drops the hash. A section on another tab is shown with `showSection`.
- Access tokens belong to an app address and are managed on `AppAddressDetailPage`; the `addresses` tab says so.
- The `addresses` tab (`components/DeploymentAddressesTab`) lists the deployment's ingress frontends for both kinds and reads them again every 5 s while one is `PENDING` or `RELEASING`. An address links to `AppAddressDetailPage` in the deployment's project, from the admin URLs too. Add (`components/DeploymentAddressAddButton`) shows only to a caller holding `UPDATE` on the deployment (`myHeldPermissions`) and offers the HTTP and `PREOPEN` ports the current and target revisions both have.
- The audit log of both kinds reads the `deployment` entity type (`components/DeploymentAuditLogTab`).
- Add revision opens `DeploymentAddRevisionModal` for a model deployment, else the list page's `GeneralDeploymentModal` (`helper/revisionWindow`).
- The model values of a model deployment come from `modelDeployment(id)`, which `components/ModelDeploymentModelMetadata` queries inside the Model card: it errors for a general deployment, so the page query does not ask for it.
- A page opened without a list sets the breadcrumb's `listHref` to the list tab of its kind (`hooks/useDeploymentListCrumb`).
- Because it serves several URL spaces it is the sanctioned page-level reader of the ambient project (ADR 0001) and is excluded from the project-agnostic ESLint block.
- A model deployment reads the model values of a revision from its `ModelRevision` and activates it with `activateModelRevision`. The two are joined by `deploymentRevisionId` over the 100 newest; a revision without one shows `-` and cannot be applied.
- `DeploymentRevisionDetailDrawer` is used by other deployment pages and stays in `react/src/components`.
