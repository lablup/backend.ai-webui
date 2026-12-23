# 0070 — Session drawer as a summary opened from list rows

## Summary

- A session list row opens the session drawer (`SessionDetailDrawer`), and the session name is a link to the session page.
- The drawer is a summary; histories and tables are on the tabs of `SessionDetailPage`.
- This document replaces only **Behaviour** in decision section 4 of [ADR 0063](0063-session-page-with-its-own-address.md).

## Context

- **Earlier rule**: ADR 0063 gives a session a page next to the drawer and keeps the drawer working as before: a click on the name opened it, and it held the kernel and audit log tables.

## Diagram

```mermaid
flowchart LR
  lists["session lists and pending queue<br/>of the three consoles"]
  notice["start notification"]
  others["dashboard panels<br/>and other screens"]
  owners["agent detail, deployment replicas,<br/>session monitor"]
  drawer["SessionDetailDrawer"]
  page["SessionDetailPage"]
  lists -->|"row: ?sessionDetail="| drawer
  lists -->|"name link: :sessionId"| page
  notice -->|"name link: :sessionId"| page
  others -->|"?sessionDetail="| drawer
  owners -->|"sessionId from own state"| drawer
  drawer -->|"button: :sessionId"| page
```

## Decision

### 1. The drawer is a summary

- **Content**: The drawer shows the name and status, a button to the session page, the session actions, the owner, the elapsed time, the utilization or the reason for waiting, and the session fields.
- **Page only**: The kernel, audit log, and scheduling history tables are tabs of `SessionDetailPage`. The drawer keeps the button that opens the scheduling history modal.

### 2. A row and a name open different views

- **Lists**: In the session lists and the pending queue of the three consoles, a row opens the drawer by click or keyboard (`getRowOpenProps`).
- **Name**: The name is a link with the address of the session page in the current console, as is the name in the start notification.

### 3. The other ways to the drawer stay

- **Address**: `?sessionDetail=` opens the drawer, also from the dashboard panels and the other screens that set it.
- **Own state**: The agent detail (`AgentSessions`), the deployment replicas (`DeploymentReplicasCard`), and the session monitor (`SessionMonitorDetailDrawer`) open `SessionDetailDrawer` with their own state.

## Rejected alternatives

- **Name opens the drawer**: Users keep their habit. It is rejected because the page then has no link in the lists and cannot be opened in a new tab from them.
- **Tables in the drawer too**: A cause analysis needs no page change. It is rejected because the same tables would live in two views, one of them narrow.

## Consequences

- **Changed click**: A click on a session name leaves the list.
- **New lists**: A new session list gives its rows `getRowOpenProps` and its names a link to the page.

## Sources

- #11969 (epic), 2026-12-24.

Related: [ADR 0063](0063-session-page-with-its-own-address.md).
