# ResourcesPage

- Route: `/admin/agent` (menu "Resources"), superadmin only.
- Admin tabs for agent nodes (`AgentList`), resource groups (`components/ResourceGroupList`) and storage proxies (`components/StorageProxyList`). `AgentList` is imported by other components and stays in `react/src/components`.
- The resource group drawer picks a resource group's scheduling profile and shows its values; they are changed on the profile's page (`SchedulingProfileDetailPage`). Session profile values are edited here.
- Project-agnostic admin page (ADR 0001): `react/eslint.config.js` bans reading the ambient current project anywhere in this folder.
