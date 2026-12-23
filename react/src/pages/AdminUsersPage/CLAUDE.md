# AdminUsersPage

- Route: `/admin/users` (menu "Users"; legacy `/credential`), `access: 'admin'`.
- Tabs for user management (`components/AdminUserManagement`) and login sessions (`components/AdminUserLoginSessionList`), with the tab kept in the URL.
- A domain admin creates, edits, activates and deactivates single users of the own domain; every other write is superadmin-only (ADR 0061).
- Deleting or purging users is irreversible and must use `BAIDeleteConfirmModal` with typed confirmation (`.claude/rules/destructive-confirmation.md`).
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
