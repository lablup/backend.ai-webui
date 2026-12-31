# AdminDeploymentPresetSettingPage

- Routes: `/admin/deployments/deployment-presets/new` and `/admin/deployments/deployment-presets/:presetId/edit`, superadmin only.
- Full-page form that creates or edits a deployment revision preset; the form itself is `components/AdminDeploymentPresetSettingPageContent`.
- `new?sourceRevisionId=<revision UUID>` seeds the create form from that revision (`helper/presetFormValues`); `DeploymentDetailPage`'s revision history links here.
- For a model deployment's revision the link adds `sourceModelDeploymentId=<UUID>`; the model values and env vars come from the model revision made into that revision, else none and the page warns.
- `new?runtimeVariantId=<variant UUID>` selects that runtime variant; `AdminRuntimeVariantDetailPage` links here. An id of no variant is ignored.
- Resource slots convert through `react/src/helper/resourceSlotFormValues`; byte slots are entered in GiB.
- An edit sends the runtime variant preset values even when empty, and `null` (unchanged) while their definitions are not read.
- An edit leaves `ingressFrontends` out unless the ingress gateway groups changed; a group that stays keeps its ports.
- An edit keeps a stored value that equals the default or has no definition among those read (100 at most).
- The form types (`AdminDeploymentPresetFormTypes`) are also imported by `DeploymentDetailPage`'s `components/DeploymentAddRevisionModal`, and stay in `react/src/components`.
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
