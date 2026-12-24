# ModelStoreListPageV2

- Route: `/project/:projectName/model-store` (menu "Model Store"), any logged-in project member.
- Card grid of model cards; a card opens `components/ModelCardDrawer` to read details and deploy.
- Shared with `DeploymentDetailPage`: `components/ModelCardDrawer`, `components/ModelCardDeployModal`, `components/ModelBrandIcon`, `helper/modelBrandIcons` and `hooks/useModelStoreProject`, used by its revision modal and model card select.
