# DeploymentDetailPage

- Serves three routes: `/project/:projectName/deployments/:deploymentId`, `/project/:projectName/admin/deployments/:deploymentId` and `/admin/deployments/:deploymentId`; respectively any project member, project admins of that project, plus superadmin members by URL (`access: 'projectAdmin'`), and superadmin only.
- Detail of one model deployment: the header (name, status, refresh, edit, delete), a status summary, then page tabs (`?tab=`, ADR 0021) for revision, replicas, auto-scaling rules, access tokens and basic info. Each tab body is a card in `components/`; only the open one is mounted.
- The header's refresh button owns the page query's poll, so it runs on every tab. The `#revisions` and `#access-tokens` hashes of older links open the matching tab.
- Because it serves several URL spaces it is the sanctioned page-level reader of the ambient project (ADR 0001) and is excluded from the project-agnostic ESLint block.
- `DeploymentRevisionDetailDrawer` is used by other deployment pages and stays in `react/src/components`.
- Shared with `AdminDeploymentPresetSettingPage`: `components/ModelServiceFormItems/`, `components/RuntimeParameterFormSection`, `components/RuntimeParameterAddInput`, `helper/modelServiceCommand`, `hooks/useVariantConfigs`, `hooks/useRuntimeParameterSchema`; `helper/runtimeParameterArgs` is also used by `SessionLauncherPage`'s `components/EnvVarFormList`.
