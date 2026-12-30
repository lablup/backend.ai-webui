# AdminIngressGroupDetailPage

- Route: `/admin/ingress-groups/:ingressGroupId`, superadmin only; opened from `AdminIngressGroupListPage`.
- Shows a group's settings and, in tabs (`?tab=`, ADR 0021), its ingresses (one per Kubernetes cluster) and the addresses (ingress frontends) that use it.
- Edits and deletes the group; registers, edits and deletes its ingresses.
- The server refuses to delete a default group and a group with an address or an ingress; `components/IngressGroupDeleteModal` says which holds, from counts read again when Delete is pressed.
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
