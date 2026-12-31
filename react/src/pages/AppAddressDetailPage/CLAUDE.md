# AppAddressDetailPage

- `DeploymentDetailPage` also uses `helper/address` and `helper/ports`; `AppAddressListPage` uses the token dialogs of `components/`.
- Route: `/project/:projectName/app-addresses/:addressId`, any project member; the breadcrumb is the page's own and leads to `AppAddressListPage`, whose menu item stays selected.
- Shows one address (ingress frontend): an overview, the access tokens of its ingress (`?tab=access-tokens`) and its ingress gateway group (`?tab=ingress-gateway`, ADR 0021).
- The server reads the frontend with the READ of its target. A missing or refused one shows "not found" (`ingress-frontend_read_bad-request` unless a superadmin asks); other errors propagate.
- A group that cannot be read leaves the name, purpose and network the frontend carries.
- The title, state and tabs draw from the frontend alone. Each tab and `AppAddressActions` reads the rest itself, so only the tab body shows a skeleton and no button shows before the permission is known.
- The page reads the frontend again while its state is `PENDING` or `RELEASING`, with `fetchQuery` so a failed read keeps the screen. It is not a `Node`, so `useStatusPolling` (ADR 0055) does not apply.
- Edit (name and port, only changed values) and release show only for a deployment's address, to a caller holding `UPDATE` on its ingress (`myHeldPermissions`), not on the deployment; both are off while releasing or while a readable deployment stops.
- Share shows only for a deployment's address, to a caller holding `CREATE` of `entity_share` on the ingress; no address state turns it off.
- A share is of the ingress, so of all its addresses, not of the deployment: `UPDATE` and `READ` (default) or `READ`, never an empty list, which is every permission.
- The recipient is a user (an address without an account too) or an accessible project, not the caller or the app's project. Inviting a listed recipient again changes its permissions.
- The dialog lists pending (cancel) and accepted (revoke) shares, newest first, up to 100 with a notice past that; a failed list stays inside the dialog.
- The token tab reads `ingress(id: ingressId)`, so a deployment's and a session's address behave alike; issue and delete show only with `UPDATE` on the ingress, and a token with no expiry cannot be deleted.
- A token is shared (`createIngressAccessToken`) or personal (`createMyIngressAccessToken`, records the caller). The tab lists one kind (`?tokenUse=`, default `shared`, filter `hasUser`); the issue dialog starts at it and the list moves to the kind issued.
- Only the personal list has a user column: the email for the viewer, else the ID, with no per-row user query.
- A token text is answered once. It is blanked in the Relay store, and its dialog is the page's own, so a new or failed read of the address does not close it.
- A refused read of the ingress is shown inside the token tab; other errors reach the tab's error boundary.
- After a release from this page, the page goes to the deployment, or to the project's `app-addresses` list when the deployment cannot be read, once the address is gone. A failed read after a change is retried.
