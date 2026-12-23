# SessionDetailPage

- Serves three routes: `/project/:projectName/session/:sessionId`, `/project/:projectName/admin/session/:sessionId` and `/admin/session/:sessionId`, each with the access of its session list.
- One compute session: status header with logs and terminate, then the tabs named in `?tab=` (execution info, kernels) (ADR 0063).
- Because it serves several URL spaces it is a page-level reader of the ambient project (ADR 0001); on `/admin` it passes `null`.
- A refused, missing or non-UUID session is a notice inside the page. The session parts it shares with `SessionDetailDrawer` stay in `react/src/components/ComputeSessionNodeItems`.
