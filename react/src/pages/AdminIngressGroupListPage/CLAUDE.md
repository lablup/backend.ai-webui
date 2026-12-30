# AdminIngressGroupListPage

- Route: `/admin/ingress-groups`, superadmin only.
- Lists ingress groups and creates one. A group without a domain or an ingress is marked.
- `components/IngressGroupSettingModal` creates and edits a group; `AdminIngressGroupDetailPage` also uses it.
- `helper/ingressGroupRules` mirrors the input rules of the server's `internal/domain/ingressgroup/rules.go`.
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
