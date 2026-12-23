# 0063 — A session page with its own address next to the session drawer

## Summary

- A session has two views: the drawer (`SessionDetailDrawer`) is the summary, and the session page is where a user finds the cause of a problem.
- The page is one component, `SessionDetailPage`, under the session list of each of the three consoles.
- The selected tab is in the URL as `?tab=`.

## Context

- **Drawer only**: A session could be opened only as `?sessionDetail=` over a list, so a quick check and a cause analysis shared one narrow panel.
- **Three consoles**: The user, project admin and admin consoles each have a session list.

## Diagram

```mermaid
flowchart LR
  user["/project/:projectName/session/:sessionId"]
  projectAdmin["/project/:projectName/admin/session/:sessionId"]
  admin["/admin/session/:sessionId"]
  page["SessionDetailPage"]
  user --> page
  projectAdmin --> page
  admin --> page
```

## Decision

### 1. One page for three consoles

The page is a `:sessionId` child of each session list route and keeps that route's `menuKey` and access. It takes the project context from the URL space as ADR 0001 describes: `null` under `/admin`, else the current project. A session of another project shows the same warning as the drawer.

### 2. Header and tabs

The header holds the name, status, owner (only when it is not the viewer), start time, elapsed time, logs and terminate. The content is in tabs under it, named by `?tab=`, and an unknown value reads as the first tab. The page sets `hideBreadcrumb` and draws its own breadcrumb, which ends with the session name.

### 3. Inaccessible session

A refused, missing or non-UUID id shows a notice inside the page. A `_forbidden` or `_not-found` error code, or a null session, is expected and handled in the page (ADR 0049); any other error reaches the error boundary.

### 4. The drawer stays

The drawer and `?sessionDetail=` behave as before. The two views share components and each declares its own fragments.

## Rejected alternatives

- **Page only**: One view to maintain. It is rejected because opening a row to check a status would leave the list.
- **Drawer only, made wider**: No new route. It is rejected because history tables and usage graphs need the full width and a view that can be shared by address.
- **One top-level route `/session/:sessionId`**: One entry in the route tree. It is rejected because the console, the menu selection and the project context come from the URL space.

## Consequences

- **More tabs**: A later record of a session is one more `?tab=` value of this page.

## Sources

- #11969 (epic), 2026-12-24.

Related: [ADR 0001](0001-explicit-project-prop-contract.md), [ADR 0049](0049-error-boundary-fallback-policy.md).
