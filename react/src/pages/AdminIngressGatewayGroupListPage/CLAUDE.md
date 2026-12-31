# AdminIngressGatewayGroupListPage

- Route: `/admin/ingress-gateway-groups`, superadmin only.
- Lists ingress gateway groups and creates one. A group without a domain or an ingress gateway is marked.
- `components/IngressGatewayGroupSettingModal` creates and edits a group; `AdminIngressGatewayGroupDetailPage` also uses it.
- `helper/ingressGatewayGroupRules` mirrors the input rules of the server's `internal/domain/ingressgatewaygroup/rules.go`.
- `AppAddressDetailPage`, `DeploymentDetailPage` and `DeploymentListPage` also use `helper/ingressGatewayGroupRules` (`formatPorts`).
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
