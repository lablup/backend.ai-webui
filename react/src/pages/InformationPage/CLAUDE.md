# InformationPage

- Route: `/admin/information` (menu "Information"), superadmin only.
- Read-only system information: manager and API versions (hidden when the server reports none) and security checks.
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
