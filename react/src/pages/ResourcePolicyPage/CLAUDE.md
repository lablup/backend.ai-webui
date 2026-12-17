# ResourcePolicyPage

- Route: `/admin/resource-policy` (menu "Resource Policies"), `access: 'admin'`.
- Two tabs: resource policies (`ResourcePolicy`, shared by users, projects and domains) and storage policies (`StoragePolicy`). Each tab has a list (`*PolicyV2`) and a setting modal (`*PolicyV2SettingModal`) in `components/`.
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
