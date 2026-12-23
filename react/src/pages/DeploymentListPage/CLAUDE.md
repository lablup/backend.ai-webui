# DeploymentListPage

- Route: `/project/:projectName/deployments` (menu "Deployments"), any logged-in project member.
- The current project's deployments on a model tab (default) and a general tab (`?tab=`, ADR 0065), with create (model tab `DeploymentSettingModal`, general tab `components/GeneralDeploymentModal`) / edit (`DeploymentSettingModal`) and the revision detail drawer.
- The kind tabs live in `react/src/helper/deploymentKind` (used by this page, `ProjectAdminDeploymentsPage`, `AdminDeploymentPage` and `DeploymentDetailPage`).
- Its project-admin twin is `ProjectAdminDeploymentsPage`; a row opens `DeploymentDetailPage`.
- `components/GeneralDeploymentModal` (an image-based deployment, or a revision of one; sends no model field) is shared with `DeploymentDetailPage`.
- `components/WebMCPDeploymentTools` (the WebMCP read tools, ADR 0025) is shared with `DeploymentDetailPage`.
