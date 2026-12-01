# 0045 — Error boundary fallback policy

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- An [error boundary](#glossary) in `react/` or `packages/backend.ai-ui/` never renders `null` as its fallback. A boundary that renders nothing hides a failure from the user, and a value that failed to load looks like a value that does not exist.
- A component handles an error it expects, such as a validation failure, a 4xx it can explain, a feature the manager does not support, or absent data, with a visible state of its own.
- An unexpected error propagates to the nearest boundary around a [region](#glossary), which shows a message and a way to recover.
- A [headless helper](#glossary) is wrapped in `HeadlessErrorBoundary`. That boundary renders nothing in place, but it logs the error and shows an error notification.
- ESLint rejects a `null` fallback as an error, and `ErrorBoundaryWithNullFallback` is deleted.

## Context

- **The deleted component**: `ErrorBoundaryWithNullFallback` was a `react-error-boundary` `ErrorBoundary` whose `fallbackRender` returned `null`. PR #4430 (FR-1578, 2025-10-22) introduced it to keep the app shell alive when a headless helper or an optional banner in `routes.tsx` and `MainLayout` threw.
- **How it spread**: The component then wrapped data-showing pieces too: a folder's mount permission, the folder explorer's file browser and SFTP buttons, a drawer's tab panels, diagnostics sections, a modal body. When one of those queries failed, the piece disappeared without a trace. A shared user whose mount permission failed to load saw no permission row, and an admin saw an empty storage host tab.
- **BAIErrorBoundary**: `react/src/components/BAIErrorBoundary.tsx` renders an `EmptyState` with the error title and a button that reloads the page, and logs through `useBAILogger`. It also raises the count in `useActiveErrorBoundaryControl`, so `WebUILink` uses a full page load until that boundary resets.
- **Shell boundaries**: The `/` route in `routes.tsx` wraps the whole shell in a `BAIErrorBoundary`. Inside it, `MainLayout` wraps the header, the alerts, and the content in a second one, and the routed page in a third.
- **Permission queries**: A failed permission query must reach a boundary instead of making a value or an action look absent. The component that owns an action decides which actions a missing permission blocks.

## Diagram

```mermaid
flowchart TB
  subgraph shell["App shell: routes.tsx and MainLayout"]
    rootBoundary["BAIErrorBoundary around the / route"]
    layoutBoundary["BAIErrorBoundary around header, alerts, and content"]
    pageBoundary["BAIErrorBoundary around the Outlet"]
    shellHelper["Headless helper<br/>RoutingEventHandler, PluginLoader, banners"]
  end
  subgraph page["Routed page"]
    region["Region boundary<br/>BAIErrorBoundary or ErrorState fallback"]
    inline["Inline piece: field, button, line"]
    expected["Component with an expected error"]
    pageHelper["Headless helper<br/>opener, tour, notifier"]
  end
  headless["HeadlessErrorBoundary"]
  user["User"]
  inline -- "thrown error" --> region
  region -- "thrown error when the page has no region boundary" --> pageBoundary
  pageBoundary -- "error message and reload button" --> user
  region -- "error message and retry or reload" --> user
  expected -- "alert, disabled control, or message" --> user
  shellHelper -- "thrown error" --> headless
  pageHelper -- "thrown error" --> headless
  headless -- "error notification" --> user
  layoutBoundary -- "thrown error from the layout itself" --> rootBoundary
```

## Decision

### 1. No boundary renders null

- **Banned forms**: ESLint rejects `fallback={null}` on an element whose name ends in `ErrorBoundary`, and a `fallbackRender` or `FallbackComponent` function whose expression body is `null` or whose block body returns `null` directly.
- **Lint rule**: `nullFallbackErrorBoundaryRestrictions` in `packages/eslint-config-bai/react.js` holds the three `no-restricted-syntax` selectors. `react/eslint.config.js` spreads it into its `error` list, and `packages/backend.ai-ui/eslint.config.js` receives it through `baseRestrictedSyntax`.
- **Single exception**: `react/src/components/HeadlessErrorBoundary.tsx` is the only file allowed to render `null`, behind one `eslint-disable-next-line` that names this ADR. No call site disables the rule.

### 2. A region gets a visible fallback

- **Default boundary**: A region that should fail on its own is wrapped in `BAIErrorBoundary`. Existing `key`, `resetKeys`, and `onError` props stay on the boundary.
- **Compact fallback**: When the `EmptyState` of `BAIErrorBoundary` is too large for the region, such as a modal header or a popover, a `react-error-boundary` `ErrorBoundary` renders `ErrorState` from `@lablup/ui-common/components/ErrorState` in `fallbackRender`. Its title is `errorBoundary.Title`, its message is the error's message or `error.UnexpectedError`, and its primary action is `button.Retry`, which calls `resetErrorBoundary`. This fallback does not raise the active error boundary count.
- **Placement**: A region gets its own boundary only when it can fail without taking its neighbours down. Not every data-fetching component needs one. An error thrown in a region without its own boundary reaches the page boundary in `MainLayout`.

### 3. An inline piece propagates

- **No boundary**: An inline piece, such as one field, one button, one link, or one summary line inside a working view, has no boundary of its own. An error it throws reaches the region around it.
- **Expected failure**: When an inline piece has a failure it can explain, such as a manager that does not support a field, the component handles it and renders a visible state, for example a disabled control with a tooltip or a short message.

### 4. A headless helper uses HeadlessErrorBoundary

- **Members**: Headless helpers include event handlers, document-title setters, openers that mount a modal from the URL or from a button, plugin loaders, notifiers, tours, and optional banner strips whose absence leaves the page usable. They sit in the shell and on pages alike.
- **Behaviour**: `HeadlessErrorBoundary` renders nothing in place, logs the error through `useBAILogger` with the component stack, shows `message.error(t('error.UnexpectedError'))` through the app-shim, and then calls the caller's `onError`.
- **Props**: `HeadlessErrorBoundary` takes `children`, `onError`, and `resetKeys`.
- **Openers**: An opener resets its boundary when the value that opens it changes, through `resetKeys` or a `key` on that value, and closes itself in `onError`, so the next open retries. `FolderExplorerOpener`, `SessionActionButtons`, and `UserDropdownMenu` use `resetKeys`; `DeploymentRevisionHistoryTab` uses `key`.
- **Separate boundaries**: Each helper keeps its own boundary, so one failing helper never unmounts another. `FileUploadManager` must not share a boundary with a sibling, because unmounting it drops in-flight uploads.
- **backend.ai-ui**: `packages/backend.ai-ui/` has no headless boundary. A BUI component shows its own fallback for a region or lets the error reach the host's boundary.

### 5. Code shapes

```tsx
// Banned: the failure disappears.
<ErrorBoundary fallback={null}>
  <MountPermission vfolderId={id} />
</ErrorBoundary>

// Inline piece: no boundary; the enclosing region shows the failure.
<MountPermission vfolderId={id} />

// Expected failure: the component renders it.
if (!isSupported) {
  return <Text type="supporting">{t('error.APINotSupported')}</Text>;
}

// Region: a visible fallback.
<BAIErrorBoundary>
  <Suspense fallback={<BAISkeleton />}>
    <ProjectFolderPermissionPanel storageVolumeFrgmt={storageVolume} />
  </Suspense>
</BAIErrorBoundary>

// Headless helper: logged and notified, nothing in place.
<HeadlessErrorBoundary>
  <RoutingEventHandler />
</HeadlessErrorBoundary>
```

### 6. Sites replaced

| Site                                                                                                                                                                                                                                                                                             | Decision                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `routes.tsx`: `RoutingEventHandler`, `RouteDocumentTitle`, `WebMCPGlobalTools`, `DevReviewRouteLabel`, `ProductAnalyticsGate`, `AutoDiagnosticsEffect`, `FolderExplorerOpener`, `FolderInvitationResponseModalOpener`, `FileUploadManager`, `UserSettingsModalOpener`                            | `HeadlessErrorBoundary`                                                                                                           |
| `routes.tsx`: the second `LoginView`                                                                                                                                                                                                                                                             | no boundary; the `/` route's `BAIErrorBoundary`                                                                                   |
| `MainLayout`: `AnnouncementBanner`, `NetworkStatusBanner`, `SessionMonitorWatcher`, the five alerts, the breadcrumb gate, `PluginLoader`, `WebUIAssistant`                                                                                                                                       | `HeadlessErrorBoundary`                                                                                                           |
| `FolderExplorerOpener`, `SessionActionButtons` (app launcher), `UserDropdownMenu` (modals and tour), `DeploymentRevisionHistoryTab` (revision compare), `DashboardPage` (`FolderInvitationNotifier`), `SessionLauncherPage` (validation tour)                                                    | `HeadlessErrorBoundary`                                                                                                           |
| `FolderExplorerModalV2` header, `SessionMonitorButton` popover                                                                                                                                                                                                                                   | `ErrorState` fallback                                                                                                             |
| `DeploymentRevisionCard` history tab, `StorageHostDetailDrawerContent` tabs, `AutoScalingRuleEditorModal` body, `DiagnosticsPage` sections, `SessionLauncherPage` environment step                                                                                                               | `BAIErrorBoundary`                                                                                                                |
| `FolderExplorerHeaderV2` buttons, `FolderExplorerModalV2` ownership banner, `ModelCardDrawer` folder link, `VFolderNodeDescriptionV2` mount permission, `SessionMonitorPopoverContent` resource usage, `SessionMonitorButton` allocation summary, `MemoryInUseNote`, `TensorParallelFgpuWarning` | no boundary; propagates                                                                                                           |
| `EduAppLauncher` session lookup                                                                                                                                                                                                                                                                  | handled in the component: `onError` moves to the error stage, which shows the error banner; the fallback is a skeleton until then |

## Rejected alternatives

- **Null boundary for headless helpers only**: An allow-list of call sites would keep the shell alive with no new component. It is rejected because nothing would log the error and the user would not learn that a feature stopped.
- **Propagation from headless helpers**: Removing their boundaries would make every failure visible. It is rejected because a failing event handler or banner would replace the whole app with an error page.
- **A boundary around every data-fetching component**: Each piece would fail on its own. It is rejected because one network failure would fill the screen with small error blocks, each with its own retry.
- **`eslint-disable` on the existing call sites**: Grandfathering the current sites would make the change smaller. It is rejected because those sites are the ones that hid values from users.

## Consequences

- **Larger failure area for inline pieces**: An inline piece that fails now takes its region with it, so a region that holds a fragile inline piece shows its fallback more often than before.
- **Notifications from helpers**: A failing headless helper shows an error notification each time its boundary catches an error.
- **Navigation after a region error**: While a `BAIErrorBoundary` is in its error state, `WebUILink` uses a full page load.

## Sources

- #11492 — document the error boundary guidelines and avoid null-fallback error boundaries.
- PR #4430 (FR-1578, 2025-10-22) — introduced `ErrorBoundaryWithNullFallback`.
- #10647 — the folder's mount permission row in the explorer, which reads the mount policies inside the row.
- Decided on 2026-12-01.

Related: [ADR 0039](0039-posthog-analytics-behind-the-domain-app-config.md) mounts its gate inside `HeadlessErrorBoundary`.

## Glossary

| Term            | Meaning                                                                                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| error boundary  | A React component that catches an error thrown while rendering its children and renders a fallback instead; this repository uses `react-error-boundary`'s `ErrorBoundary`.                  |
| headless helper | A component mounted for its side effect or for an overlay it opens, which renders no region of its own where it is mounted.                                                                 |
| region          | A part of the screen a user reads as one unit and can do without for a moment, such as a page, a card, a tab panel, a drawer panel, a modal body, a popover body, or a diagnostics section. |
