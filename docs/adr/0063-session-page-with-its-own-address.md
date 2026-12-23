# 0063 — A session page with its own address next to the session drawer

> [ADR 0070](0070-session-drawer-as-a-summary-opened-from-list-rows.md) replaces **Behaviour** in decision section 4: a list row opens the drawer, a session name opens the page, and the drawer is a summary without tables. `?sessionDetail=` still opens the drawer.

## Summary

- A session has two views: the drawer (`SessionDetailDrawer`) is the summary, and the session page is where a user finds the cause of a problem.
- The page is one component, `SessionDetailPage`, under the session list of each of the three consoles.
- The selected tab is in the URL as `?tab=`.

## Context

- **Drawer only**: A user could open a session only as `?sessionDetail=` over a list, so a quick check and a cause analysis shared one narrow panel.
- **Three consoles**: The user, project admin and admin consoles each have a session list.

## Diagram

```mermaid
flowchart LR
  user["/project/:projectName/session/:sessionId"]
  projectAdmin["/project/:projectName/admin/session/:sessionId"]
  admin["/admin/session/:sessionId"]
  page["SessionDetailPage"]
  user -->|"sessionId, current project"| page
  projectAdmin -->|"sessionId, current project"| page
  admin -->|"sessionId, project = null"| page
```

## Decision

### 1. One page for three consoles

- **Route**: The page is a `:sessionId` child of each session list route and keeps that route's `menuKey` and access.
- **Project context**: The page takes it from the URL space as ADR 0001 describes: `null` under `/admin`, else the current project.
- **Other project**: The page shows the same warning as the drawer for a session of another project.

### 2. Header and tabs

- **Header**: The page shows the name, status, start time, elapsed time, logs and terminate.
- **Owner**: The header names the owner unless the viewer owns the session, and shows `-` when the server returns no owner.
- **Tab state**: The page keeps the tab in `?tab=` with a module-level `tabParser` and `useTabQuerySnapshot` (ADR 0021). An unknown value reads as the first tab, and going back returns to the previous tab.
- **Breadcrumb**: The route sets `hideBreadcrumb`, and the page draws a breadcrumb that ends with the session name.

### 3. Inaccessible session

- **Notice**: The page shows a notice for a refused, missing or non-UUID id.
- **Expected errors**: The page handles a `_forbidden` or `_not-found` error code and a null session itself (ADR 0049). It throws any other error of the `session` field to the error boundary.

### 4. The drawer stays

- **Behaviour**: The drawer and `?sessionDetail=` work as before.
- **Shared parts**: The two views share components, and each declares its own fragments.

## Rejected alternatives

- **Page only**: One view to maintain. It is rejected because opening a row to check a status would leave the list.
- **Drawer only, made wider**: No new route. It is rejected because history tables and usage graphs need the full width and a view that can be shared by address.
- **One top-level route `/session/:sessionId`**: One entry in the route tree. It is rejected because the console, the menu selection and the project context come from the URL space.

## Consequences

- **Entry points**: The session name in the lists and in the start notification, and a button in the drawer, link to the page.
- **More tabs**: A later record of a session is one more `?tab=` value of this page.

## Sources

- #11969 (epic), 2026-12-24.

Related: [ADR 0001](0001-explicit-project-prop-contract.md), [ADR 0021](0021-per-tab-url-state-for-multi-tab-pages.md), [ADR 0049](0049-error-boundary-fallback-policy.md).
