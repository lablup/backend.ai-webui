# AdminIngressGroupDetailPage

- Route: `/admin/ingress-groups/:ingressGroupId`, superadmin only; opened from `AdminIngressGroupListPage`.
- In the server API a group is `IngressGatewayGroup` and an ingress is `IngressGateway`; screen text, URL and file names keep the old words.
- Shows a group's settings and, in tabs (`?tab=`, ADR 0021), its ingresses (one per Kubernetes cluster), the domains and projects allowed to use it (`?target=domain|project`) and the addresses (ingress frontends) that use it.
- Edits and deletes the group; registers, edits and deletes its ingresses; allows and disallows domains and projects.
- A project can use the group only while its domain is allowed too.
- The server refuses to delete a default group and a group with an address or an ingress; `components/IngressGroupDeleteModal` says which holds, from counts read again when Delete is pressed.
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
