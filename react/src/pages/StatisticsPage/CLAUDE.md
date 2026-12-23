# StatisticsPage

- Route: `/project/:projectName/statistics` (menu "Statistics"), any logged-in project member.
- Tabs for resource allocation history (`components/AllocationHistory`) and per-user session metrics (`components/UserSessionsMetrics`).
- The session metric graphs share one `scopedSessionMetric` query. When the metric store is absent or does not answer, each graph keeps its title and shows a notice.
