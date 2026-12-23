# ProjectAdminAuditLogPage

- Route: `/project/:projectName/admin/audit-log` (menu "Audit Log" in the project admin group), project admins of that project, plus superadmin members by URL (`access: 'projectAdmin'`).
- The audit records of the project (`scopedAuditLogs` on the project entity): search, a row detail drawer (`?auditLog=`) and links to sessions, folders and deployments.
- Owns `components/AuditLogList`, shared with `AdminAuditLogPage`.
- No single-record query exists, so the drawer opens only for a row of the loaded page.
