# AppAddressListPage

- Route: `/project/:projectName/app-addresses` (menu "App addresses", key `app-addresses`), any project member; a row opens `AppAddressDetailPage`.
- Lists the addresses (`Project.ingressFrontends`) of the sessions and deployments of the project that the viewer may read.
- The kind (`entityType`) and the name search (`subdomain`, not the URL) are the URL `filter`; only those two conditions are read from it. A project switch goes to the first page.
- The list sorts by the address or the state, newest first by default.
- An address carries only the ID of its target. One query names the targets of the page without suspending the table; a target that cannot be read shows its ID.
- Both kinds are searched in the project and among the viewer's own: a member without the project-wide read gets an empty page or a refusal from the first.
- While any address of the project is `PENDING` or `RELEASING`, the page reads again.
