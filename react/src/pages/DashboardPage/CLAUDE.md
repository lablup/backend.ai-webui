# DashboardPage

- Route: `/project/:projectName/dashboard` (menu "Dashboard"), any logged-in project member; preloaded by `react/src/preload.ts`.
- User dashboard board whose panels can be edited, added and rearranged (edit mode toggle in `components/DashboardEditToggleButton`).
- Owns the board UI in `components/DashboardPanels/` (board, tabs, filter bar, edit sider, panel modals) and `components/DashboardEditToggleButton`; `AdminDashboardPage` imports them from here.
- The rest of the panel framework stays in `react/src/components/DashboardPanels/`, because shared code imports it: the WebUI assistant, the session monitor, `helper/userSettingsAppConfig.ts`, and tests of those modules.
- Shares `AgentStats` and `TotalResourceWithinResourceGroup` with `AdminDashboardPage`; `TotalResourceWithinResourceGroup` is also rendered by `ComputeSessionListPage`'s `components/ConfigurableResourceCard`.
