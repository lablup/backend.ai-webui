# AdminDeploymentPresetSettingPage

- Routes: `/admin/deployments/deployment-presets/new` and `/admin/deployments/deployment-presets/:presetId/edit`, superadmin only.
- Full-page form that creates or edits a deployment revision preset; the form itself is `components/AdminDeploymentPresetSettingPageContent`.
- `new?sourceRevisionId=<revision UUID>` seeds the create form from that revision (`helper/presetFormValues`); `DeploymentDetailPage`'s revision history links here.
- Shared with `DeploymentDetailPage`: `components/AdminDeploymentPresetFormTypes` (the form types), imported by its `components/DeploymentAddRevisionModal`.
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
