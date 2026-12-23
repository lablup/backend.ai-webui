# ProjectPage

- Route: `/admin/project` (menu "Projects"), superadmin only.
- Admin list of projects with create / edit, activation status, project-admin settings (`components/ProjectAdminSettingModal`) and members of an active project, added and removed here (`components/ProjectMembersModal`).
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
- `AdminUsersPage` and `EnvironmentPage` share `hooks/useLastPageFallback`.
