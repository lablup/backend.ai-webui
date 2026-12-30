# AdminIngressGatewayGroupDetailPage

- Route: `/admin/ingress-gateway-groups/:ingressGatewayGroupId`, superadmin only; opened from `AdminIngressGatewayGroupListPage`.
- Shows a group's settings and, in tabs (`?tab=`, ADR 0021), its ingress gateways (one per Kubernetes cluster), the domains and projects allowed to use it (`?target=domain|project`) and the addresses (ingress frontends) that use it.
- Edits and deletes the group; registers, edits and deletes its ingress gateways; allows and disallows domains and projects.
- A project can use the group only while its domain is allowed too.
- The server refuses to delete a default group and a group with an address or an ingress gateway; `components/IngressGatewayGroupDeleteModal` says which holds, from counts read again when Delete is pressed.
- `AppAddressDetailPage` and `DeploymentDetailPage` also use `helper/frontendStateColors`.
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
