# 0045 — Error boundary fallback policy

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- `react/`와 `packages/backend.ai-ui/`의 [error boundary](#용어)는 fallback으로 `null`을 render하지 않는다. 아무것도 render하지 않는 boundary는 사용자에게 실패를 숨기고, 불러오지 못한 값은 존재하지 않는 값처럼 보인다.
- component는 자신이 예상하는 error, 예를 들어 validation 실패, 설명할 수 있는 4xx, manager가 지원하지 않는 기능, 없는 데이터를 자신의 visible state로 처리한다.
- 예상하지 못한 error는 가장 가까운 [region](#용어)의 boundary까지 propagate되고, 그 boundary가 메시지와 복구 방법을 보여 준다.
- [headless helper](#용어)는 `HeadlessErrorBoundary`로 감싼다. 이 boundary는 그 자리에 아무것도 render하지 않지만, error를 log에 남기고 error notification을 띄운다.
- ESLint는 `null` fallback을 error로 거부하고, `ErrorBoundaryWithNullFallback`은 삭제한다.

## Context

- **The deleted component**: `ErrorBoundaryWithNullFallback`은 `fallbackRender`가 `null`을 반환하는 `react-error-boundary`의 `ErrorBoundary`였다. PR #4430(FR-1578, 2025-10-22)이 `routes.tsx`와 `MainLayout`의 headless helper나 선택적 banner가 throw해도 app shell이 살아 있도록 이 component를 도입했다.
- **How it spread**: 이후 이 component가 데이터를 보여 주는 부분까지 감쌌다. 폴더의 mount permission, folder explorer의 file browser·SFTP button, drawer의 tab panel, diagnostics section, modal body가 그 예다. 그 query 중 하나가 실패하면 해당 부분이 흔적 없이 사라졌다. mount permission을 불러오지 못한 공유 사용자는 permission 행을 보지 못했고, admin은 빈 storage host tab을 보았다.
- **BAIErrorBoundary**: `react/src/components/BAIErrorBoundary.tsx`는 error 제목과 page를 새로 고치는 button이 있는 `EmptyState`를 render하고, `useBAILogger`로 log를 남긴다. 또한 `useActiveErrorBoundaryControl`의 count를 올리므로, 그 boundary가 reset될 때까지 `WebUILink`는 full page load를 사용한다.
- **Shell boundaries**: `routes.tsx`의 `/` route는 shell 전체를 `BAIErrorBoundary`로 감싼다. 그 안에서 `MainLayout`은 header, alert, content를 두 번째 boundary로, routed page를 세 번째 boundary로 감싼다.
- **Permission queries**: 실패한 permission query는 값이나 action이 없는 것처럼 보이게 만드는 대신 boundary까지 도달해야 한다. 어떤 action을 막을지는 그 action을 가진 component가 정한다.

## 설계도

```mermaid
flowchart TB
  subgraph shell["App shell: routes.tsx와 MainLayout"]
    rootBoundary["/ route를 감싼 BAIErrorBoundary"]
    layoutBoundary["header, alert, content를 감싼 BAIErrorBoundary"]
    pageBoundary["Outlet을 감싼 BAIErrorBoundary"]
    shellHelper["Headless helper<br/>RoutingEventHandler, PluginLoader, banner"]
  end
  subgraph page["Routed page"]
    region["Region boundary<br/>BAIErrorBoundary 또는 ErrorState fallback"]
    inline["Inline piece: field, button, 한 줄"]
    expected["예상한 error가 있는 component"]
    pageHelper["Headless helper<br/>opener, tour, notifier"]
  end
  headless["HeadlessErrorBoundary"]
  user["사용자"]
  inline -- "throw된 error" --> region
  region -- "page에 region boundary가 없을 때 throw된 error" --> pageBoundary
  pageBoundary -- "error 메시지와 새로 고침 button" --> user
  region -- "error 메시지와 retry 또는 새로 고침" --> user
  expected -- "alert, 비활성 control, 또는 메시지" --> user
  shellHelper -- "throw된 error" --> headless
  pageHelper -- "throw된 error" --> headless
  headless -- "error notification" --> user
  layoutBoundary -- "layout 자체에서 throw된 error" --> rootBoundary
```

## Decision

### 1. 어떤 boundary도 null을 render하지 않는다

- **Banned forms**: ESLint는 이름이 `ErrorBoundary`로 끝나는 element의 `fallback={null}`, 그리고 expression body가 `null`이거나 block body가 바로 `null`을 return하는 `fallbackRender`·`FallbackComponent` 함수를 거부한다.
- **Lint rule**: `packages/eslint-config-bai/react.js`의 `nullFallbackErrorBoundaryRestrictions`가 세 개의 `no-restricted-syntax` selector를 가진다. `react/eslint.config.js`는 이를 자신의 `error` 목록에 펼치고, `packages/backend.ai-ui/eslint.config.js`는 `baseRestrictedSyntax`를 통해 받는다.
- **Single exception**: `react/src/components/HeadlessErrorBoundary.tsx`만 `null`을 render할 수 있고, 이 ADR을 가리키는 `eslint-disable-next-line` 하나를 둔다. 어떤 call site도 이 rule을 끄지 않는다.

### 2. region은 visible fallback을 가진다

- **Default boundary**: 스스로 실패해도 되는 region은 `BAIErrorBoundary`로 감싼다. 기존의 `key`, `resetKeys`, `onError` prop은 boundary에 그대로 둔다.
- **Compact fallback**: modal header나 popover처럼 `BAIErrorBoundary`의 `EmptyState`가 region에 비해 너무 클 때는 `react-error-boundary`의 `ErrorBoundary`가 `fallbackRender`에서 `@lablup/ui-common/components/ErrorState`의 `ErrorState`를 render한다. 제목은 `errorBoundary.Title`, 메시지는 error의 message 또는 `error.UnexpectedError`, primary action은 `resetErrorBoundary`를 호출하는 `button.Retry`이다. 이 fallback은 active error boundary count를 올리지 않는다.
- **Placement**: region은 이웃을 함께 무너뜨리지 않고 실패할 수 있을 때만 자신의 boundary를 가진다. data를 가져오는 component마다 boundary가 필요한 것은 아니다. 자신의 boundary가 없는 region에서 throw된 error는 `MainLayout`의 page boundary에 도달한다.

### 3. inline piece는 propagate한다

- **No boundary**: 작동 중인 화면 안의 field 하나, button 하나, link 하나, 요약 한 줄 같은 inline piece는 자신의 boundary를 갖지 않는다. inline piece가 throw한 error는 그것을 감싼 region에 도달한다.
- **Expected failure**: manager가 field를 지원하지 않는 경우처럼 inline piece가 설명할 수 있는 실패가 있으면, component가 이를 처리해 tooltip이 있는 비활성 control이나 짧은 메시지 같은 visible state를 render한다.

### 4. headless helper는 HeadlessErrorBoundary를 사용한다

- **Members**: headless helper에는 event handler, document title setter, URL이나 button에서 modal을 mount하는 opener, plugin loader, notifier, tour, 없어도 page를 쓸 수 있는 선택적 banner strip이 있다. 이들은 shell에도 page에도 있다.
- **Behaviour**: `HeadlessErrorBoundary`는 그 자리에 아무것도 render하지 않고, component stack과 함께 `useBAILogger`로 error를 log에 남기고, app-shim을 통해 `message.error(t('error.UnexpectedError'))`를 띄운 뒤, 호출한 쪽의 `onError`를 호출한다.
- **Props**: `HeadlessErrorBoundary`는 `children`, `onError`, `resetKeys`를 받는다.
- **Openers**: opener는 자신을 여는 값이 바뀔 때 `resetKeys` 또는 그 값에 건 `key`로 boundary를 reset하고, `onError`에서 스스로 닫는다. 그래서 다음 open이 다시 시도한다. `FolderExplorerOpener`, `SessionActionButtons`, `UserDropdownMenu`는 `resetKeys`를, `DeploymentRevisionHistoryTab`은 `key`를 사용한다.
- **Separate boundaries**: helper마다 자신의 boundary를 유지하므로, 실패한 helper 하나가 다른 helper를 unmount하지 않는다. `FileUploadManager`는 unmount되면 진행 중인 upload를 잃으므로 sibling과 boundary를 공유하지 않는다.
- **backend.ai-ui**: `packages/backend.ai-ui/`에는 headless boundary가 없다. BUI component는 region의 fallback을 직접 보여 주거나 error를 host의 boundary까지 보낸다.

### 5. 코드 형태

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

### 6. 교체한 위치

| 위치                                                                                                                                                                                                                                                                                            | 결정                                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `routes.tsx`: `RoutingEventHandler`, `RouteDocumentTitle`, `WebMCPGlobalTools`, `DevReviewRouteLabel`, `ProductAnalyticsGate`, `AutoDiagnosticsEffect`, `FolderExplorerOpener`, `FolderInvitationResponseModalOpener`, `FileUploadManager`, `UserSettingsModalOpener`                           | `HeadlessErrorBoundary`                                                                                                        |
| `routes.tsx`: 두 번째 `LoginView`                                                                                                                                                                                                                                                               | boundary 없음; `/` route의 `BAIErrorBoundary`                                                                                  |
| `MainLayout`: `AnnouncementBanner`, `NetworkStatusBanner`, `SessionMonitorWatcher`, alert 다섯 개, breadcrumb gate, `PluginLoader`, `WebUIAssistant`                                                                                                                                            | `HeadlessErrorBoundary`                                                                                                        |
| `FolderExplorerOpener`, `SessionActionButtons`(app launcher), `UserDropdownMenu`(modal과 tour), `DeploymentRevisionHistoryTab`(revision compare), `DashboardPage`(`FolderInvitationNotifier`), `SessionLauncherPage`(validation tour)                                                           | `HeadlessErrorBoundary`                                                                                                        |
| `FolderExplorerModalV2` header, `SessionMonitorButton` popover                                                                                                                                                                                                                                  | `ErrorState` fallback                                                                                                          |
| `DeploymentRevisionCard` history tab, `StorageHostDetailDrawerContent` tab, `AutoScalingRuleEditorModal` body, `DiagnosticsPage` section, `SessionLauncherPage` environment step                                                                                                                | `BAIErrorBoundary`                                                                                                             |
| `FolderExplorerHeaderV2` button, `FolderExplorerModalV2` ownership banner, `ModelCardDrawer` folder link, `VFolderNodeDescriptionV2` mount permission, `SessionMonitorPopoverContent` resource usage, `SessionMonitorButton` allocation summary, `MemoryInUseNote`, `TensorParallelFgpuWarning` | boundary 없음; propagate                                                                                                       |
| `EduAppLauncher` session 조회                                                                                                                                                                                                                                                                   | component 안에서 처리: `onError`가 error stage로 옮기고 그 stage가 error banner를 보여 준다. 그 전까지 fallback은 skeleton이다 |

## 대안과 기각 사유

- **Null boundary for headless helpers only**: call site allow-list를 두면 새 component 없이 shell을 살려 둘 수 있다. 그러나 아무도 error를 log에 남기지 않고 사용자도 기능이 멈춘 것을 알 수 없으므로 기각한다.
- **Propagation from headless helpers**: boundary를 없애면 모든 실패가 보인다. 그러나 실패한 event handler나 banner 하나가 app 전체를 error page로 바꾸므로 기각한다.
- **A boundary around every data-fetching component**: 각 부분이 따로 실패할 수 있다. 그러나 network 실패 하나가 화면을 작은 error block으로 채우고, block마다 retry가 따로 생기므로 기각한다.
- **`eslint-disable` on the existing call sites**: 기존 위치를 예외로 두면 변경이 작아진다. 그러나 그 위치들이 바로 사용자에게 값을 숨긴 곳이므로 기각한다.

## Consequences

- **Larger failure area for inline pieces**: 실패한 inline piece가 이제 자신의 region을 함께 fallback으로 바꾸므로, 불안정한 inline piece를 가진 region은 전보다 자주 fallback을 보여 준다.
- **Notifications from helpers**: 실패한 headless helper는 boundary가 error를 잡을 때마다 error notification을 띄운다.
- **Navigation after a region error**: `BAIErrorBoundary`가 error 상태인 동안 `WebUILink`는 full page load를 사용한다.

## 출처

- #11492 — error boundary 지침을 문서로 남기고 null-fallback error boundary를 피한다.
- PR #4430(FR-1578, 2025-10-22) — `ErrorBoundaryWithNullFallback`을 도입했다.
- #10647 — explorer에서 폴더의 mount permission 행이 행 안에서 mount policy를 읽는다.
- 2026-12-01에 결정했다.

관련: [ADR 0039](0039-posthog-analytics-behind-the-domain-app-config.ko.md)는 gate를 `HeadlessErrorBoundary` 안에 mount한다.

## 용어

| 용어            | 뜻                                                                                                                                                        |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| error boundary  | children을 render하다 throw된 error를 잡아 대신 fallback을 render하는 React component다. 이 저장소는 `react-error-boundary`의 `ErrorBoundary`를 사용한다. |
| headless helper | side effect나 자신이 여는 overlay 때문에 mount되며, mount된 자리에 자신의 region을 render하지 않는 component다.                                           |
| region          | page, card, tab panel, drawer panel, modal body, popover body, diagnostics section처럼 사용자가 한 단위로 읽고 잠시 없어도 되는 화면의 한 부분이다.       |
