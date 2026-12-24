# ResourcesPage

- Route: `/admin/agent` (menu "Resources"), superadmin only.
- Admin tabs for agent nodes (`components/AgentList`), resource groups (`components/ResourceGroupList`) and storage proxies (`components/StorageProxyList`).
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
