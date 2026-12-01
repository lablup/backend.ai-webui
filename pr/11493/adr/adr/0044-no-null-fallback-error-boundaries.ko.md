# 0044 — No null-fallback error boundaries

## Summary

- error boundary는 잡은 error에 대해 아무것도 render하지 않는 일이 없다. 예외는 boundary의 `onError`가 error를 다른 곳에 보이게 알리거나, 감싼 component가 자기 content를 render하지 않고 error를 log로 남기는 경우뿐이다. 새 code는 `ErrorBoundaryWithNullFallback`을 쓰지 않고, `null` fallback은 이 두 경우에만 `react-error-boundary`의 `ErrorBoundary`에 `onError`를 붙여 쓴다.
- component가 예상할 수 있는 error(validation 실패, 설명할 수 있는 4xx, 기능이 없는 manager version, 없거나 빈 data, 알리도록 만든 permission 거부)는 그 component가 처리하고, 그 경우에 맞는 보이는 상태를 render한다. 즉 message, 이유를 단 비활성 control, 또는 명시적인 "사용할 수 없음" 값이다.
- 그 밖의 error는 실제 fallback을 보여 주는 가장 가까운 boundary(`BAIErrorBoundary`, `BAIBoardItemErrorBoundary`, 또는 message와 다시 시도할 방법을 둔 section boundary)로 전파된다.
- boundary는 의미 있는 fallback과 복구 방법을 줄 수 있는 곳에 둔다. 즉 page, 또는 card, drawer, modal body, table cell처럼 따로 실패할 수 있는 독립된 section이다. component가 data를 가져온다는 이유만으로 boundary를 두지 않는다.
- filtering boundary는 한 error class만 잡고 나머지는 다시 throw할 수 있다(`StorageHostFetchErrorBoundary`, `PanelPermissionBoundary`).
- 이 규칙은 `.github/instructions/react.instructions.md`에 쓴다. 기존 null fallback call site는 다른 이유로 그 파일을 고칠 때 바꾼다.

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

## Context

- **The boundaries in the tree**: `BAIErrorBoundary`(`react/src/components/BAIErrorBoundary.tsx`)는 `useBAILogger`로 error를 log로 남기고, active-boundary atom에 자신을 세고, reload 버튼이 있는 전체 fallback을 render한다. `BAIBoardItemErrorBoundary`(BUI)는 board card의 title을 error icon과 함께 render한다. `StorageHostFetchErrorBoundary`와 `PanelPermissionBoundary`는 한 error class에 대해서만 fallback을 render하고 나머지는 다시 throw한다. `ErrorBoundaryWithNullFallback`(`react/src/components/ErrorBoundaryWithNullFallback.tsx`)은 `null`을 render하고, 호출하는 쪽이 `onError`를 넘기지 않으면 아무것도 log로 남기지 않는다.
- **The failure**: null fallback은 error를 "없음"으로 바꾼다. 사용자는 "이 값이 없다"와 "이 값을 불러오지 못했다"를 구분할 수 없다. 사용자가 가진 mount permission이 없는 것처럼 보이고, 실패한 toolbar 버튼은 지원하지 않는 기능처럼 보이고, drawer의 설정 panel은 그냥 보이지 않는다. 어떤 log도 남지 않으므로 아무도 그 일이 일어난 것을 알지 못한다.
- **How it spread**: `AGENTS.md`, `CLAUDE.md`, `.github/instructions/react.instructions.md`가 `ErrorBoundaryWithNullFallback`을 미리 정의된 boundary 둘 중 하나로 "silent"라는 설명과 함께 적어 두었고, 그래서 data를 가져오는 component를 이것으로 감싸는 것이 기본처럼 되었다. `react/src`의 call site 45곳이 이것을 쓰며(`routes.tsx`에 11곳, `MainLayout.tsx`에 11곳), `DeploymentRevisionHistoryTab.tsx` 말고는 `onError`를 넘기는 곳이 없다.
- **Why a decision is needed**: 팀은 permission 조회 실패가 값을 숨기지 말고 error boundary로 전파되어야 하며, 어떤 action을 막을지는 action마다 정한다고 결정했다. 같은 이유가 모든 null fallback에 적용되고, review가 가리킬 수 있는 규칙이 문서로 없었다.

## 설계도

```mermaid
flowchart TB
  e["component가 error를 throw하거나 받는다"] --> q{"component가 이 error를 예상할 수 있는가?"}
  q -- "예" --> h["component가 처리하고 보이는 상태를 render한다"]
  q -- "아니오" --> p["error가 전파된다"]
  p --> b{"가장 가까운 boundary"}
  b -- "section boundary" --> s["message와 다시 시도가 있는 section fallback"]
  b -- "page boundary" --> g["BAIErrorBoundary fallback"]
  b -- "filtering boundary, 다른 error class" --> p
```

## Decision

### 1. 경계는 아무것도 render하지 않는 일이 없다

- **Banned shapes in new code**: 5절의 두 경우 밖에서는 `<ErrorBoundaryWithNullFallback>`, `<ErrorBoundary fallback={null}>`, `fallbackRender={() => null}`, 빈 fragment나 빈 container를 render하는 fallback을 쓰지 않는다.
- **Placeholders are not fallbacks either**: content가 data 없이 render할 때와 같은 것을 render하는 fallback(`-` cell, 값 없는 statistics)도 똑같이 실패를 숨긴다. cell fallback은 값을 불러오지 못했다는 것을 알린다. 예를 들어 tooltip이 달린 error icon이다.

### 2. component는 예상할 수 있는 error를 처리한다

- **Where**: 그 경우를 아는 component가, error가 boundary에 닿기 전에 처리한다. 흔한 경우는 validation 실패, component가 설명할 수 있는 HTTP 4xx, 그 field가 없는 manager version(query 전에 version gate로 확인한다, ADR 0010), 없거나 빈 data, component가 알리도록 만든 permission 거부다.
- **How**: component가 조건을 확인하거나, handler나 query 결과에서 error를 잡아 보이는 상태를 render한다. 즉 message, 이유를 단 비활성 control, 또는 "사용할 수 없음" 값이다. boundary가 결과를 숨기게 하려고 throw하지 않는다.
- **Permissions**: permission 조회 실패는 전파된다. component는 값을 보여 줄 query가 실패했다는 이유로 그 값을 없는 것처럼 render하지 않는다. permission을 모르는 동안 어떤 action을 막을지는 action마다 정한다.

### 3. 그 밖의 error는 실제 fallback이 있는 경계로 전파된다

- **The fallback**: page의 `BAIErrorBoundary`, 또는 그 section이 실패했다고 알리고 복구 방법을 주는 section boundary다. 복구 방법은 section의 fetch key에 묶은 `resetKeys`, `resetErrorBoundary`를 부르는 다시 시도 버튼, 또는 reload다.
- **Logging**: `BAIErrorBoundary`가 아닌 boundary는 `onError`에서 `useBAILogger`로 error를 log로 남긴다.

### 4. 경계의 위치

- **Page**: 모든 route는 이미 `BAIErrorBoundary` 아래에서 render된다. page fallback이 맞는 결과라면 component에 따로 boundary가 필요 없다.
- **Independent section**: card, drawer, modal body, tab panel, board item, table cell은 그것 없이도 page의 나머지를 쓸 수 있을 때 자기 boundary를 둔다. boundary는 section의 바깥 가장자리, title이 보이도록 유지하는 frame 안쪽에 둔다(`Suspense`처럼 `BAICard` 안쪽).
- **Not by data fetching alone**: component가 query를 실행한다는 이유만으로 boundary를 두지 않는다. 한 section 안에 boundary를 겹쳐 두는 것은 각각이 자기 fallback을 보여 줄 수 있을 때만이다.
- **Filtering boundaries**: 한 error class를 처리하는 boundary는 그 class에 대해 fallback을 render하고 다른 error는 모두 다시 throw한다(`if (!(error instanceof StorageHostFetchError)) throw error;`).

### 5. `null` fallback을 허용하는 두 경우

- **The error is shown elsewhere**: boundary의 `onError`가 error를 boundary 밖에서 보이는 상태로 바꾼다. 예를 들어 toast와 닫힌 modal(`FolderExplorerOpener.tsx`), 또는 state machine의 error step(`EduAppLauncher.tsx`)이다. error를 숨기는 것이 아니라 다른 곳에서 알리므로 fallback은 아무것도 render하지 않는다.
- **The component renders nothing of its own**: app shell에 mount되는 effect 전용 component나 opener component(`RoutingEventHandler`, `RouteDocumentTitle`, `ProductAnalyticsGate`)는 대신할 content가 없고, 그 실패가 shell을 unmount해서는 안 된다. 이런 component는 boundary가 error를 log로 남길 때만(`useBAILogger`를 쓰는 `onError`) fallback이 `null`인 boundary 아래에 둘 수 있다.
- **The shape**: `react-error-boundary`의 `<ErrorBoundary fallbackRender={() => null} onError={…}>`에, 알리거나 log를 남기는 `onError`를 붙인다. 두 경우 모두 `ErrorBoundaryWithNullFallback`을 쓰지 않는다. 이름과 선택 사항인 `onError`가 조용히 숨기는 사용을 부르기 때문이다.
- **Never content**: banner, alert, 버튼, 값, form field, panel은 사용자가 의지하는 content이므로 두 경우 어느 쪽에도 해당하지 않는다.

### 6. 범위와 적용

- **Where it is written**: `react/**`와 `packages/backend.ai-ui/src/**`에 적용되는 `.github/instructions/react.instructions.md`의 "Error boundaries" 절과 그곳의 review checklist 항목, 그리고 `AGENTS.md`와 `CLAUDE.md`의 한 줄에 쓴다. 그 파일들의 "미리 정의된 error boundary" 한 줄 안내는 더 이상 `ErrorBoundaryWithNullFallback`을 적지 않는다.
- **No sweep**: 기존 call site는 다른 이유로 그 파일을 고칠 때 바꾼다. 이 규칙을 강제하는 ESLint rule은 없고, review가 확인한다.

## 대안과 기각 사유

- **Keep `ErrorBoundaryWithNullFallback` as a default for optional UI**: 고장 난 widget이 page를 내리지 않게 해 준다. 그러나 사용자가 실패와 없음을 구분할 수 없고, 보이는 fallback이 있는 section boundary로도 page는 유지되므로 기각한다.
- **A boundary around every data-fetching component**: 모든 실패를 그 자리에서 막는다. 그러나 그런 boundary 대부분은 줄 수 있는 의미 있는 fallback이나 복구 방법이 없고, page boundary가 이미 그것들을 받으므로 기각한다.
- **Delete `ErrorBoundaryWithNullFallback` now**: 새 사용을 바로 끝낸다. 그러나 call site 45곳마다 따로 판단(2절, 3절 또는 5절)이 필요하므로 이번 변경에서는 기각한다. 마지막 call site가 바뀔 때 component도 지운다.
- **An ESLint rule**: lint rule이 `fallback={null}`과 component import를 거부할 수 있다. 그러나 5절이 log를 남기는 null fallback을 허용하고, 문법만 보는 rule은 false positive 없이 그것을 구분할 수 없으므로 지금은 기각한다.

## Consequences

- 실패가 실패로 보인다. 사용자는 값이 빠진 화면 대신 message나 page fallback을 보고, error는 log에 남는다.
- component가 예상할 수 있는 경우를 명시적으로 맡으므로, 경우마다 code가 조금 늘어난다(version 확인, empty state, 비활성 control의 이유).
- 독립된 section이 여럿인 page는 어느 section에 자기 boundary를 둘지 정해야 하며, review가 그 위치를 4절에 비추어 확인한다.
- 각 null fallback call site를 다시 볼 때까지 tree에는 두 방식이 섞여 있다. 이 결정 시점의 call site는 다음과 같다.
  - `ErrorBoundaryWithNullFallback`: `routes.tsx`(11), `MainLayout/MainLayout.tsx`(11), `DiagnosticsPage.tsx`(4), `StorageHostDetailDrawerContent.tsx`(3), `FolderExplorerHeaderV2.tsx`(2), `FolderExplorerModalV2.tsx`(2), `SessionMonitorButton.tsx`(2), `SessionActionButtons.tsx`, `ModelCardDrawer.tsx`, `SessionMonitorPopoverContent.tsx`, `UserDropdownMenu.tsx`, `VFolderNodeDescriptionV2.tsx`, `DashboardPage.tsx`, `AutoScalingRuleEditorModal.tsx`, `DeploymentRevisionCard.tsx`, `DeploymentRevisionHistoryTab.tsx`, `TensorParallelFgpuWarning.tsx`.
  - null fallback이고 보이는 알림이 없는 `react-error-boundary`: `MemoryInUseNote.tsx`, `SessionLauncherPage.tsx`(2).
  - placeholder fallback(1절): `BAIEntityLabelTargetCell.tsx`(`-`).

## 출처

- GitHub issue #11492, 2026-12-01 결정. 그 issue에 기록된 permission 조회 실패에 대한 팀 결정.
- boundary 동작은 `react/src/components/BAIErrorBoundary.tsx`, `ErrorBoundaryWithNullFallback.tsx`, `StorageHostFetchErrorBoundary.tsx`, `DashboardPanels/panelPermission.tsx`, `packages/backend.ai-ui/src/components/BAIBoardItemErrorBoundary.tsx`에서 읽었다.
- 관련: ADR 0010(component 단위 manager version gate).

## 용어

| 용어               | 뜻                                                                                                                         |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| null fallback      | 아무것도 render하지 않아 잡은 error가 화면에 아무 흔적도 남기지 않는 error boundary fallback이다                           |
| section boundary   | page의 독립된 한 부분(card, drawer, modal body, cell)을 감싸고, fallback이 그 부분만 대신하는 error boundary다             |
| filtering boundary | 한 error class에 대해 fallback을 render하고 다른 error는 모두 위의 boundary로 다시 throw하는 error boundary다              |
| foreseeable error  | component를 만든 사람이 일어날 수 있다고 알고 사용자에게 설명할 수 있는 error다. 예를 들어 validation 실패나 없는 기능이다 |
