# DeploymentListPage

- Route: `/project/:projectName/deployments` (menu "Deployments"), any logged-in project member.
- The current project's deployments on a model tab (default) and a general tab (`?tab=`, ADR 0065), with create (model tab `DeploymentSettingModal`, general tab `components/GeneralDeploymentModal`) / edit (`DeploymentSettingModal`) and the revision detail drawer.
- The kind tabs live in `react/src/helper/deploymentKind` (used by this page, `ProjectAdminDeploymentsPage`, `AdminDeploymentPage` and `DeploymentDetailPage`).
- Its project-admin twin is `ProjectAdminDeploymentsPage`; a row opens `DeploymentDetailPage`.
- `components/GeneralDeploymentModal` (an image-based deployment, or a revision of one; sends no model field) is shared with `DeploymentDetailPage`.
- `components/WebMCPDeploymentTools` (the WebMCP read tools, ADR 0025) is shared with `DeploymentDetailPage`.
- A create of a general deployment chooses the address of each HTTP or preopen port (`react/src/components/DeploymentPortAccessField`, `react/src/helper/portAccess`) and sends `ingressFrontends`.
- A create of a model deployment has one access field (`react/src/components/ModelDeploymentAccessField`). Untouched, it sends no `ingressFrontends`, so the preset's list or the server's default applies. The create is refused while the preset is read, when the default group cannot be used and nothing is chosen, and when a chosen access has no group.
