# SessionDetailPage

- Serves three routes: `/project/:projectName/session/:sessionId`, `/project/:projectName/admin/session/:sessionId` and `/admin/session/:sessionId`, each with the access of its session list.
- One compute session: status header with logs and terminate, then the tabs named in `?tab=` (execution info, kernels, scheduling history, linked items, audit log) (ADR 0063). Each tab reads its own data when it is opened.
- Because it serves several URL spaces it is a page-level reader of the ambient project (ADR 0001); on `/admin` it passes `null`.
- The overview tab starts with the usage trend of the last hour (of the hour before the end, once ended), read with `scopedSessionMetric` and the preset of `useSessionUtilization`. When it cannot be read, the card gives the reason and the allocated resources. A metric store that is not set up and one that does not answer (with a retry) are told apart (`react/src/components/MetricStoreErrorBanner`).
- A refused, missing or non-UUID session is a notice inside the page. The session parts it shares with `SessionDetailDrawer` stay in `react/src/components/ComputeSessionNodeItems`.
- The drawer is the summary: actions and a link to this page, the owner (not mine), elapsed time, then current usage, or why an unstarted session waits, then the session fields. It has no kernel or audit log table. The session name in the lists and in the start notification leads here.
- Terminate stays available until a session ends; for sessions whose termination is already requested the modal opens with force fixed on.
