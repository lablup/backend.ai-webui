# AdminRuntimeVariantDetailPage

- Route: `/admin/deployments/runtime-variants/:runtimeVariantId`, superadmin only; opened from the runtime variants tab of `AdminDeploymentPage`.
- Shows the variant's execution definition (read only), its runtime parameters and its deployment presets.
- "Create Preset with This Runtime" opens `AdminDeploymentPresetSettingPage` at `new?runtimeVariantId=<variant UUID>`.
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
