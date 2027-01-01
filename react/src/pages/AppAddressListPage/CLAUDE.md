# AppAddressListPage

- Route: `/project/:projectName/app-addresses` (menu "App addresses", key `app-addresses`), any project member; an address opens `AppAddressDetailPage`.
- Three tabs (`?tab=`, ADR 0021): addresses (default), access tokens and apps shared with you (`shared`). Only the active one is mounted.
- A project switch takes every tab, the hidden ones too, back to their first page (`pageScope` of `useTabQuerySnapshot`).

## App invitations

- Above the card, a notice while app shares (`targetEntityType` `ingress`) wait for an answer: the viewer's own on the personal project, else the URL project's. Its button sets `?invitation=app`.
- The modal is the folder invitations' (`FolderInvitationResponseModal`, `useVFolderInvitations`), mounted by the root opener, which takes the URL's project for `app`. Each kind is read and kept apart.
- A failed read shows no notice and the page stays; a modal that has read nothing says so, not that none wait. A failed read again keeps the invitations read before. The notice reads a project once on the first visit and again on a return.
- `targetName` is shown as given (a deployment name may hold `:`); a share with none reads as deleted. An empty permission list is every permission; without `UPDATE` the app cannot be opened.

## Addresses tab

- Lists the addresses (`Project.ingressFrontends`) of the sessions and deployments of the project whose ingress the viewer may read.
- The kind (`entityType`) and the name search (`subdomain`, not the URL) are the URL `filter`; only those two conditions are read from it. The project is the URL's (`useUrlProjectValidity`); a switch draws no row of the project left.
- The list sorts by the address or the state, newest first by default.
- A URL that is still the previous address names its group under it; the other columns are the new one's. The group's address list does the same.
- An address carries only the ID of its target. The names of a page's targets are read without suspending the table; a target that cannot be read shows its ID.
- Both kinds are searched among the viewer's own and in the project. A refused search answers `data: null` (ADR 0033), so the own searches and each project search are requests of their own.
- Names already read stay while another read runs or fails, within one project.
- A failed first read of the list shows an error; a failed read again keeps the addresses and reads again.
- While any address of the project is `PENDING` or `RELEASING`, the page reads again.

## Access tokens tab

- "Create access token" (card header, this tab only) opens the detail page's issue dialog with an app field. The apps are `Project.ingresses` page by page (also those with no address), with no search as the server cannot search them by name; one without `UPDATE` is disabled with the reason.
- A switch of the project or of the tab closes the issue dialog. The token text dialog is the page's own and stays until the reader closes it.
- After an issue the list reads the first page of the kind issued.
- Lists `Project.ingressAccessTokens`, one kind at a time (`?tokenUse=`, default `shared`, filter `hasUser`), sorted by expiry or creation, newest first by default.
- The app and its addresses are the token's `ingress`; the first address not `RELEASING` is linked, the rest counted. Target names are read by `hooks/useAppTargetNames`, as on the addresses tab, 100 or fewer to a request.
- Delete shows only for apps the caller holds `UPDATE` on (`myHeldPermissions`, one item per app of the page); a token with no expiry cannot be deleted.
- A failed first read of the tokens or the permissions shows an error; a failed read again keeps the table and reads again. The permissions are read by `hooks/useAppUpdatePermissions`: an earlier answer stands only when it covers every app on screen. The app field asks only the apps it has not read yet; a dialog opened again reads anew.

## Shared with you tab

- Lists the accepted app shares: the viewer's own (`myEntityShares`) on the personal project, else those of the URL project (`scopedEntityShares`). A shared app is in no `Project.ingresses` or `Project.ingressFrontends`, so only this tab finds it.
- Another project needs `READ` of `entity_share` there (`myHeldPermissions`); without it a notice stands in and nothing is listed.
- Every address of an app (`targetEntity.frontends`) is listed with its state; its URL opens in a new window. Each also links to its page (`AppAddressDetailPage`) in the URL project: the server reads an address with the READ of its ingress.
- In an act-as tab an address whose open group is not public is text with the reason, not a link (`helper/actAsAppSignIn`).
- An app that cannot be read (`targetEntity` null), one with no address and one with no `targetName` (deleted) each say so. The permissions read as in the invitation modal.
- Newest share first; there is no date column, as a share carries no accept time (`updatedAt` also moves on a new invitation).
- An invitation accepted (`acceptedAppShareCountAtom`) reads the list again, and its notification links here.
- A failed first read shows an error; a failed read again keeps the list and reads again.
