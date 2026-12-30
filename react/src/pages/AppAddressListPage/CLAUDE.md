# AppAddressListPage

- Route: `/project/:projectName/app-addresses` (menu "App addresses", key `app-addresses`), any project member; a row opens `AppAddressDetailPage`.
- Lists the addresses (`Project.ingressFrontends`) of the sessions and deployments of the project that the viewer may read.
- The kind (`entityType`) and the name search (`subdomain`, not the URL) are the URL `filter`; only those two conditions are read from it. The project is the URL's (`useUrlProjectValidity`); a switch draws no row of the project left and goes to the first page.
- The list sorts by the address or the state, newest first by default.
- An address carries only the ID of its target. The names of a page's targets are read without suspending the table; a target that cannot be read shows its ID.
- Both kinds are searched among the viewer's own and in the project. A refused search answers `data: null` (ADR 0033), so the own searches and each project search are requests of their own.
- Names already read stay while another read runs or fails, within one project.
- A failed first read of the list shows an error; a failed read again keeps the addresses and reads again.
- While any address of the project is `PENDING` or `RELEASING`, the page reads again.
