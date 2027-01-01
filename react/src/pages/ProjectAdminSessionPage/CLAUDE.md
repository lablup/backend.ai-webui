# ProjectAdminSessionPage

- Route: `/project/:projectName/admin/session` (menu "Sessions" in the project admin group), project admins of that project, plus superadmin members by URL (`access: 'projectAdmin'`).
- A project admin's view of every member's sessions in the project, with the terminate flow of `components/ComputeSessionNodeItems/TerminateSessionModal`. Any session that has not ended can be terminated; one whose termination is already requested can only be force-terminated.
- Type tabs match `ComputeSessionListPage` (kept in the `type` URL key); counts are the project's unfinished sessions. Unlike there, a tab keeps the status switch, search filter and sort.
- The owner column follows the name on this page only.
- A row of the session table opens the drawer (`?sessionDetail=`) by click or keyboard (`helper/rowOpenProps`); the name links to the session page of the console.
- A row selection survives paging and sorting only; a type tab, the status switch, a filter or label change and a project change clear it, so a hidden session is not terminated.
