# 0027 — Dashboard refresh bar and per-card settings

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- 대시보드 page의 [대시보드 바](#용어)는 보드 탭과 자동 새로고침 control 하나만 둔다. 바는 언제 다시 읽을지만 정하고, 무엇을 읽을지는 정하지 않는다.
- 카드가 읽는 범위는 page가 정한다. 일반 사용자 page는 헤더 프로젝트에서 자기 데이터, 프로젝트 관리자 page는 URL 경로의 프로젝트, superadmin page는 현재 도메인 전체다. superadmin도 도메인을 고르지 않는다([ADR 0012](0012-scoped-search-fields-in-place-of-admin-fields.ko.md)). 감사 로그 카드는 예외로, superadmin page에서 cluster의 모든 기록을 읽는다("Cluster audit log"). 노드 GPU 사용률 카드도 예외로, 모든 page에서 cluster의 모든 노드의 GPU 사용률을 읽는다("Cluster node GPU utilization").
- 자원 그룹과 기간은 [카드 설정](#용어)이다. 자원 그룹이나 기간에 따라 값이 달라지는 카드만 설정을 갖는다. 저장되는 기본값은 편집 모드에서 고치고, 보기 모드에서도 카드 머리의 picker로 그 카드의 값을 잠시 바꿀 수 있다. 바에는 일부 카드만 따르는 전역 filter가 없다.
- 대시보드는 헤더의 현재 자원 그룹을 읽지 않는다. 카드의 자원 그룹 선택지는 page의 URL 프로젝트(superadmin page는 현재 도메인)가 쓸 수 있는 자원 그룹이고, 설정이 없거나 더 쓸 수 없는 카드는 그 목록의 이름 순 첫 자원 그룹을 읽는다.
- 자동 새로고침은 page마다 하나다. 바의 refresh control이 간격(기본 1분)마다 tick을 보내고, tick은 화면에 보이는 모든 카드를 함께 다시 읽는다. 카드마다 정한 최소 간격은 없다. control을 누르면 모든 카드를 바로 다시 읽는다. 카드에는 자기 refresh 버튼이 없다.
- 카드가 보여 주는 시간별 개수는 매니저가 계산한 count만 쓴다. 기간 전체의 합계는 그 카드가 읽은 bucket count를 더한 값이다. 한 프로젝트나 한 자원 그룹 단위로만 값을 주는 field는 행으로 나눠 보여 주고, 클라이언트는 프로젝트나 자원 그룹 사이의 값을 더하지 않는다.
- 보는 사람이 읽을 권한이 없는 카드는 숨긴다. 이미 가진 데이터로 알 수 있으면 카탈로그에서 빼고, 아니면 응답의 권한 오류 code로 알아낸다. 권한을 확인하는 요청을 따로 보내지 않는다. 카드 설정이 범위를 좁힌 카드와 사용자 정의 패널은 숨기지 않고 카드 안에 안내를 보인다.

> 노드 GPU 사용률 카드가 preset을 실행하는 방법(`prometheusQueryPresetResult`)은 [ADR 0067](0067-metric-preset-queries-composed-in-the-webui.ko.md)이 대체한다.

## Context

- **Card scope**: #10580 이전의 대시보드 카드는 각자 범위를 정했다. "My Sessions" 카드는 관리자에게 프로젝트 전체 세션을 세었고, 어떤 범위인지 화면에 표시되지 않았다(#9839, #7843).
- **Global filters ignored**: 보드 위에 전역 자원 그룹, 기간, 프로젝트 picker를 두자 카드 대부분이 그중 일부만 따랐다. 세션 수 카드는 기간을 무시했고, 도움말이 그 차이를 설명해야 했다. 2026-10-26 회의에서 전역 picker를 없애고 카드 설정으로 옮기기로 했다.
- **Board model**: [ADR 0026](0026-dashboard-boards-in-manager-app-config.ko.md)가 보드를 `DashboardModel`로 저장한다. 카드 하나는 보드의 `PersistedPanelV2`이다.
- **Denied fields**: 매니저는 읽을 수 없는 V2 field에 HTTP 200과 함께 그 field만 `null`로 주고, `errors[]`에 `path: [<field>]`와 `extensions.code`(admin 전용 field는 `user_auth_forbidden`, RBAC scope 밖은 `permission_access_forbidden`)를 담는다. 같은 요청의 다른 field는 읽힌다(staging, 2026-11-03 프로젝트 관리자 계정으로 확인). `@catch`가 없으면 Relay는 그 field를 그냥 `null`로 읽어 카드가 0이나 빈 목록을 보인다.
- **Manager bug**: 26.10.0a3 매니저는 `DateTimeFilter` 하나에 `after`와 `before`를 함께 주면 `after`를 무시한다.

## 설계도

### 값의 흐름

```mermaid
flowchart LR
  board["열린 보드<br/>vars.refresh, panels[].settings"]
  hook["useDashboardFilters<br/>resolveDashboardScope"]
  bar["DashboardFilterBar<br/>보드 탭, BAIFetchKeyButton"]
  sched["RefreshScheduler<br/>DashboardRefreshProvider"]
  content["DashboardPanelContent<br/>카드 하나"]
  tan["TanStack query"]
  board -- "vars.refresh" --> hook
  hook -- "refresh, setRefresh" --> bar
  bar -- "간격 변경" --> board
  bar -- "간격마다 tick(), 클릭하면 refreshAll()" --> sched
  hook -- "scope, page 프로젝트, 허용 자원 그룹" --> content
  board -- "panel.settings" --> content
  sched -- "보이는 모든 카드의 fetchKey" --> content
  sched -- "refetchQueries(queryKey)" --> tan
```

### refresh tick

```mermaid
sequenceDiagram
  participant C as BAIFetchKeyButton
  participant T as RefreshScheduler
  participant A as 카드 A 화면 안
  participant B as 카드 B 화면 밖
  Note over C: 간격 1m
  C->>T: 1m 지남, onChange isAuto true, tick()
  T->>A: fetchKey 갱신
  T--xB: 화면 밖, 건너뜀
  Note over B: 스크롤로 다시 보임, 읽지 않음
  C->>T: 1m 지남, tick()
  T->>B: fetchKey 갱신
  C->>T: 사용자가 누름, onChange isAuto false, refreshAll()
  T->>A: fetchKey 갱신
  T->>B: fetchKey 갱신
```

## Decision

### 1. 바는 보드 탭과 refresh control만 둔다

- **Bar layout**: `DashboardFilterBar`(`react/src/components/DashboardPanels/DashboardFilterBar.tsx`)는 한 줄에 보드 탭(`projectAdmin`, `admin` page의 `DashboardBoardTabs`)을 왼쪽에, `BAIFetchKeyButton` 하나와 그 바로 뒤의 편집 토글(`DashboardEditToggleButton`, refresh control과 같은 크기의 secondary 버튼)을 오른쪽에 그린다. 편집 진입점은 세 page 모두 이 자리 하나이고, breadcrumb에는 두지 않는다. `project` page는 탭이 없어 refresh control과 편집 토글만 보인다.
- **Refresh control**: `BAIFetchKeyButton`에 `autoUpdateDelay`와 `onChangeAutoUpdateDelay`를 넘겨 간격 dropdown을 연다. 선택지는 끔, 5초, 10초, 15초, 30초, 1분, 5분, 10분(`REFRESH_OPTIONS`, `refreshScheduler.ts`)이고 기본은 1분이다. 고른 간격은 열린 보드의 `vars.refresh`에 저장한다.
- **No pickers**: 바에는 프로젝트, 자원 그룹, 기간 control이 없다. 도메인 control도 없다.
- **No URL state**: 바의 값은 URL query에 쓰지 않는다. 남은 값이 새로고침 간격 하나뿐이라 링크로 나눌 이유가 없다.

### 2. 범위는 page가 정한다

- **Resolver**: `resolveDashboardScope`(`dashboardScope.ts`)가 `{ page, urlProjectId, currentDomain }`으로 `DashboardScope`(`types.ts`)를 정한다.

| kind       | page           | field                                            |
| ---------- | -------------- | ------------------------------------------------ |
| `mine`     | `project`      | `projectId`: URL 경로의 프로젝트                 |
| `projects` | `projectAdmin` | `projectIds`: URL 경로의 프로젝트 하나, `domain` |
| `projects` | `admin`        | `projectIds: 'all'`, `domain`: 현재 도메인       |

- **Page project**: page가 `DashboardPanelBoard`에 `project`(`ProjectContextOrNull`)를 넘긴다. 일반 사용자 page와 프로젝트 관리자 page는 URL 경로의 프로젝트(`useUrlProjectValidity`), superadmin page는 `null`이다. 헤더의 현재 프로젝트는 URL을 effect로 따라가므로 읽지 않는다. 카드와 패널 modal은 `DashboardFilterContext`에서 `useDashboardProject`로 읽고, 사용자 정의 패널 query는 `useDashboardQueryScope`가 주는 프로젝트를, 그것이 `null`이면 현재 도메인을 범위로 쓴다(ADR 0001).
- **Current domain**: `useDashboardFilters`가 `useCurrentDomain()`의 `{ id, name }`을 `domain`으로 넘긴다.
- **Cluster audit log**: superadmin page에서 감사 로그를 읽는 카드와 사용자 정의 패널은 `adminAuditLogsV2`로 cluster의 모든 기록을 읽는다. 사용자가 실행하지 않은 시스템 기록(scheduler, 전역 설정 기록)도 포함한다. page는 이를 빈 scope(`CLUSTER_AUDIT_SCOPE`)로 표시하고, 감사 로그 쿼리마다 같은 alias를 쓰는 `adminAuditLogsV2` 판이 있다. 이 방식이 대체한 도메인 scope(도메인, 그 프로젝트, `triggeredUser`로 넣은 그 사용자)는 페이지당 약 1초가 걸렸고(대체 후 0.2초), superadmin 보드 하나의 감사 로그 집계가 줄을 서서 표 한 페이지가 수십 초씩 걸렸다(sujin, 매니저 26.10.0a9, 2026-11-17: 도메인 scope 44,966건, cluster 전체 64,726건, 도메인 entity만 729건).
- **Cluster node GPU utilization**: 노드 GPU 사용률 카드(`nodeGpuUtilization`, `cards/NodeGpuUtilizationPanel.tsx`)는 일반 사용자, 프로젝트 관리자, superadmin page에서 제공되고, 어느 page에서나 같은 cluster 전체 데이터를 읽는다. 카드는 GPU 사용률을 그리는 Prometheus query preset 중 rank가 가장 낮은 것을 `prometheusQueryPresetResult`로 실행하고, 노드마다 선을 하나씩 그린다. 이런 preset은 모든 Backend.AI agent가 내보내는 agent metric `backendai_device_utilization`에서 `device_metric_name="cuda_util"`을 고르거나, dcgm-exporter metric `DCGM_FI_DEV_GPU_UTIL`을 읽는다. rank가 같으면 agent metric을 쓴다. 선 이름은 agent metric이면 `agent_id`, dcgm-exporter면 `Hostname` label이다. 카드의 프리셋 생성 버튼은 agent metric preset을 미리 채운다. page의 `DashboardScope`는 이 범위를 좁히지 않는다. 최신 매니저는 `prometheusQueryPresetResult`를 superadmin과 monitor 역할 계정에게만 실행하고, 도메인 관리자, 프로젝트 관리자, 일반 사용자는 거절한다(backend.ai #17501, BAI-1744, 2026-12-03). catalog는 `hideAgents`와 Agent Summary 메뉴 설정과 상관없이 superadmin에게만 카드를 제공한다(`requires.role: 'superadmin'`). 매니저가 거절할 카드를 보여 주지도, 매니저가 응답할 카드를 숨기지도 않는다. 이 카드는 monitor 역할을 고려하지 않는다. 인증된 모든 사용자에게 응답하는 이전 매니저에서는 이 catalog 규칙이 유일한 보호 장치다. catalog를 거치지 않는 client는 어떤 계정으로도 모든 노드의 hostname과 GPU 사용률을 읽는다.
- **Board vars**: 보드의 `vars`(`DashboardBoardVars`)는 `{ refresh }` 하나다. `sanitizeBoardVars`는 예전 보드에 남은 `project`, `rg`, `range`를 버리고, `REFRESH_OPTIONS`에 없는 `refresh`를 `1m`으로 바꾼다. 이미 간격을 고른 보드는 그 값을 유지한다.

### 3. 자원 그룹과 기간은 카드 설정이다

- **Declared settings**: `PanelDefinition.settings`가 카드가 읽는 설정(`resourceGroup`, `range`)을 적는다. 값은 보드 패널의 `PersistedPanelV2.settings`(`{ resourceGroups?: string[]; range?: string }`)에 저장한다. 카드는 자원 그룹을 하나만 갖고, `resourceGroups`는 항목 하나인 배열로 저장한다. `sanitizeBoard`는 카드 정의가 적지 않은 설정을 버리고, 예전 보드에 남은 여러 자원 그룹은 첫 번째만 남긴다.
- **Saved default in edit mode**: 편집 모드의 사이드 패널은 보드에 있는 카드 중 설정을 적은 카드에만 설정 버튼과 지금 값을 보여 주고, 버튼은 `PanelSettingsModal`을 연다. 여기서 고른 값이 보드에 저장되는 카드의 기본값이다. 설정을 적지 않은 카드는 control이 없다.
- **Header pickers in view mode**: 설정을 적은 카드는 보기 모드에서도 머리의 제목 옆에 자원 그룹 picker와 기간 picker를 그린다(`PanelSettingsHeaderControls`). 각 picker는 hover하면 무엇을 고르는지(자원 그룹, 기간) tooltip으로 알린다. 머리에서 고른 값은 저장하지 않고 메모리(`panelSettingOverridesAtom`)에만 두어, 자동 새로고침 동안 유지되고 page를 떠나거나 다시 읽으면 저장된 기본값으로 돌아간다. 저장된 값과 다르면 자원 그룹 picker가 강조된다. 머리에는 되돌리기 버튼이 없다. 그 아이콘이 데이터 새로고침처럼 읽혀서, 사용자는 저장된 기본값을 다시 고르거나 page를 떠나거나 다시 읽어 기본값으로 돌아간다.
- **Resource group choices**: `PanelSettingsModal`과 머리의 picker는 자원 그룹 하나를 `BAIScopedResourceGroupSelect`로 고른다. 선택지는 page의 URL 프로젝트(`scope: { project }`)에서, superadmin page에서는 현재 도메인(`scope: { domain }`)에서 읽는다(`resourceGroupScopeOf`, `dashboardScope.ts`). SFTP 전용 자원 그룹은 뺀다. 그 목록은 같은 프로젝트의 storage host(`vfolder.list_hosts(projectId)`, superadmin page는 프로젝트 없이)의 `sftp_scaling_groups`다.
- **Allowed groups**: `DashboardResourceGroupsProvider`(`DashboardResourceGroups.tsx`)가 page마다 한 번 그 범위의 `scopedResourceGroups`(프로젝트 page는 프로젝트 scope만 쓴다, `resourceGroupScopeOf`. scope는 OR로 합쳐지므로 도메인 scope를 더하면 그 프로젝트가 쓸 수 없는 그룹까지 나온다)를 SFTP 전용 그룹을 뺀 채 `NAME` 오름차순으로 100개까지 읽어 `useDashboardResourceGroups()`로 나눈다. 카드, 머리의 picker, 설정 modal이 이 값을 함께 쓰고, 목록을 받기 전에는 board 대신 skeleton을 그린다.
- **Defaults**: 자원 그룹 설정이 비어 있으면 고정 카드는 그 목록의 첫 자원 그룹(`defaultResourceGroupOf`)을, 사용자 정의 패널은 모든 자원 그룹을 읽는다. 저장된 값이나 머리에서 고른 값이 목록에 없으면(프로젝트가 더 쓸 수 없으면) 같은 기본값으로 돌아간다. 목록이 100개에서 잘렸거나 읽기에 실패했으면 저장된 값을 그대로 쓴다. 헤더의 현재 자원 그룹은 읽지 않으므로 헤더에서 자원 그룹을 바꿔도 카드는 바뀌지 않는다. 기간 설정의 기본은 최근 24시간(`DEFAULT_RANGE`, `panelSettings.ts`)이고, 선택지는 최근 1시간, 24시간, 7일과 직접 고른 시작과 끝이다.
- **Fixed window**: 기간은 preset(`now-1h`, `now-24h`, `now-7d`)이거나 `<ISO 일시>/<ISO 일시>`(`windowRange`, `timeRange.ts`)로 저장한 고정 window다. picker(`PanelRangeSelect`, ui-common의 `DateTimeRangeInput`)는 preset과 분 단위로 직접 고르는 시작과 끝을 제공한다. preset은 계속 움직이는 기간으로, 직접 고른 값은 고정 window로 저장한다. picker의 `max`는 지금이고 `maxDuration`은 아래 상한이라 더 긴 window는 확정할 수 없다. 끝은 시작보다 늦어야 하고, 지금보다 늦은 끝은 지금으로 맞추며, 길이는 7일(`MAX_WINDOW_DAYS`)까지다(`checkWindow`). `sanitizePanelSettings`는 preset과 이 조건을 지키는 window만 남기고, 나머지는 버려 기본 기간으로 돌아간다. 보드에 저장하는 값과 머리에서 고른 값(메모리)은 preset과 같은 규칙을 따른다.
- **One cap for every card**: 장기 실행 세션과 My Activity를 포함한 모든 카드는 고정 window를 7일(`MAX_WINDOW_DAYS`)까지로 줄인다. 구간마다 count alias로 직접 세는 카드는 그렇지 않으면 긴 query를 보내고, 상한 하나로 모든 picker가 같아진다. `checkWindow`, `sanitizePanelSettings`, `PanelRangeSelect`가 이 값을 쓰고, 더 긴 저장값(예전 90일 상한으로 저장한 값 포함)은 기본 기간으로 돌아간다. 카탈로그 항목의 `maxRangeDays`로 한 카드의 상한을 더 낮출 수 있다. 장기 실행 세션은 기간의 시작만 읽으므로 `0`으로 두어, picker가 preset만 제공하고 고정 window를 저장하지 않는다.
- **Period in the header**: 카드의 기간은 헤더 picker에만 보인다. preset이면 그 이름, 고정 window면 시작과 끝이다. 본문에는 기간 줄을 따로 쓰지 않는다. 차트 tooltip은 각 bucket과 delta가 비교하는 window의 구간을 쓴다(`formatBucketSpan`).
- **Superadmin resource group**: `/admin/dashboard` route는 헤더 프로젝트 selector를 그리지 않는다. superadmin page의 목록은 현재 도메인의 자원 그룹이고, 설정이 빈 카드는 그중 이름 순 첫 자원 그룹을 읽는다.
- **Card state**: `DashboardPanelContent`가 머리에서 고른 값, 없으면 저장된 설정을 풀어 `vars`(`DashboardVars`)로 넘긴다. `range`, 카드의 마지막 refresh 시각으로 고정한 `timeRange`, `resourceGroup`(목록에 있는 설정, 아니면 기본 자원 그룹), `currentProjectId`(page의 프로젝트)이다.
- **Single resource group cards**: 자원 그룹 하나만 받는 field를 읽는 카드는 `cardResourceGroup(settings.resourceGroups, allowed)`가 정한 자원 그룹 하나만 읽는다. 자원 그룹마다 요청을 나누지 않는다.
- **Group slots**: 일반 사용자 page의 "My Total Resource Usage" 카드는 cpu, mem과 카드 자원 그룹의 `ResourceGroup.resourceInfo.capacity`에서 0보다 큰 slot만 막대로 그린다(`offeredSlotsOf`, `memberCardData.ts`). `myUserResourceAllocationV2`는 자원 그룹과 무관하게 매니저가 아는 slot을 모두 주기 때문이다. `resourceInfo`가 `null`이면 거르지 않는다. 세션 page의 자원 카드(`ConfigurableResourceCard.tsx`)는 대시보드와 같은 두 보기(My Total Resource Usage, Total Resources in Resource Group)를 같은 머리와 본문(`MyResourcesInResourceGroup`)으로 보여 주고, 자원 그룹 picker만 다르다. 그 picker는 헤더의 현재 자원 그룹을 읽고 바꾼다. slot은 대시보드 카드와 같은 방식으로, 그룹의 `resourceInfo.capacity`에 `offeredSlotsOf`를 적용해 거른다.
- **Member allocation**: 이 카드는 일반 프로젝트 멤버가 읽을 수 있는 field만 읽는다. 사용량은 `myUserResourceAllocationV2.user.used`이고, 한도는 사용량에 `myUserResourceAllocationV2.user.assignable`, `projectResourceAllocationV2(projectId).project.assignable`, 카드 자원 그룹의 `resourceInfo.free` 중 가장 작은 값을 더한 값이다. `effectiveResourceAllocationV2`는 일반 멤버에게 `permission_access_forbidden`(프로젝트의 session READ 없음)이라 쓰지 않는다(staging, 2026-11-03 `frontend-session-guest` 계정으로 확인). 도메인 한도는 멤버가 읽을 field가 없어 빠진다. 프로젝트 한도와 자원 그룹 여유분이 거부되면 그 한도만 빼고, 카드를 숨기는 것은 주 field인 `myUserResourceAllocationV2`의 거부뿐이다.
- **Custom panels**: data source가 자원 그룹으로 좁힐 수 있으면(`ResourceConfig.supportsResourceGroup`) 사용자 정의 패널도 자원 그룹 설정을 갖는다. 세션은 minilang filter에 `scaling_group == ...`를 붙이고, 배포는 `resourceGroup: { in }`을 쓴다. 폴더 패널은 설정이 없다. 기간 안에서 세는 사용자 정의 차트 패널은 기간 설정도 갖는다. 시간 차트(선, 영역, 세로 막대)는 언제나, 묶음 차트(도넛, 파이, 막대, 레이더)는 기본 시간 범위가 "기간 없음 (모든 항목)"이 아닐 때 갖는다. 보드 패널의 설정 종류는 `panelDefinitionOf(definition, panel)`(`panelSettings.ts`)이 정하고, 이런 차트에는 preset의 `settings`에 `range`를 더한다. 보드 패널의 `settings`를 읽는 곳은 모두 이 함수를 거친다. 기간은 위 카드 규칙(저장된 기본값, 머리글 선택기, 7일 상한, 헤더에만 보이는 기간)을 그대로 따른다. 이런 차트 아래의 테이블도 같은 기간으로 좁힌다.

### 4. 기간은 두 bound의 AND로 거른다

- **Window**: `rangeToDateTimeFilter(range, now)`는 기간을 `{ after, before }` window로 만든다. `before`는 포함하지 않는다. 카드는 `now`로 자기 마지막 refresh 시각을 넘기므로 refresh 사이에는 query 변수가 바뀌지 않는다.
- **ANDed bounds**: window는 `DateTimeFilter` 하나로 넘기지 않고 `withinWindow(field, window)`가 만드는 `AND: [{ field: { after } }, { field: { before } }]`로 넘긴다. bucket도 같다.

### 5. refresh는 page마다 하나다

- **Scheduler**: `DashboardRefreshProvider`가 page마다 `RefreshScheduler`(`refreshScheduler.ts`)를 하나 만든다. scheduler는 timer를 갖지 않는다.
- **Ticks**: `BAIFetchKeyButton`이 간격마다 `onChange(key, { isAuto: true })`를 부르면 바가 `tick()`을, 사용자가 누르면(`isAuto: false`) `refreshAll()`을 부른다. 버튼은 숨겨진 탭에서 간격을 멈춘다.
- **Subscribers**: 카드는 `useDashboardFetchKey('panel:<id>')`, 카드가 아직 읽는 page query는 `useDashboardFetchKey('page-query')`, TanStack query는 `useDashboardRefreshQuery(queryKey)`로 scheduler에 등록한다.
- **One cadence**: `tick()`은 화면에 보이는 모든 구독자를 다시 읽는다. 카드 정의에는 refresh 간격이 없어 대시보드 전체가 함께 다시 읽힌다. `refreshAll()`은 화면 밖 구독자까지 모든 구독자를 바로 다시 읽는다.
- **Off-screen cards**: `useBoardItemVisibility`가 화면 밖 카드를 scheduler에 알리면 `tick()`은 그 카드를 건너뛴다. 다시 보이는 카드는 바로가 아니라 다음 tick에 다시 읽으므로, 스크롤만으로는 요청이 나가지 않는다.
- **No card buttons**: 카드와 사용자 정의 패널의 머리에는 refresh 버튼이 없다(`PanelFrame`). 대시보드 밖에서도 쓰는 카드 component는 `hideRefreshButton`으로 버튼을 숨긴다.
- **No suspense flash**: `useDashboardFetchKey`는 fetch key를 `useTransition`의 transition 안에서 바꾸고, 카드와 page는 그 key로 query를 다시 읽는다. 새 query가 suspend하는 동안 화면은 이전 값을 그대로 보여 준다.
- **In-flight refresh**: transition이 끝나지 않은 구독자는 `isPending`이고 scheduler에 `setPending`으로 알린다. 바의 refresh 버튼은 구독자 하나라도 진행 중이면 loading을 보이며 다음 간격을 시작하지 않고, `tick()`은 진행 중인 구독자를 건너뛴다.
- **Observed as mounted**: `useBoardItemVisibility`는 `MutationObserver`로 board에 새로 붙는 `[data-board-item-id]` 요소를 그때그때 관찰한다. board는 폭을 잰 뒤에야 item을 그리므로 첫 render에서 한 번 찾는 것으로는 부족하다.

### 6. 시간별 개수는 매니저가 세고, 합계는 그 개수를 더한다

- **Count aliases**: 상태별 개수 같은 값을 그리는 카드는 한 요청 안에서 filter를 달리한 connection의 `count`를 [count alias](#용어)로 읽는다.
- **Buckets**: 시간별 개수를 그리는 카드는 `planBuckets(range, now)`(`timeRange.ts`)가 만든 8개 이하의 연속 구간마다 count alias 하나를 읽는다. 상대 기간은 단위 경계(1시간은 10분, 24시간은 4시간, 7일은 하루)에 맞춘 구간에 `now`에 맞춰 잘린 첫 구간이 하나 더 붙는다. 그래서 1시간과 24시간은 7개, 7일은 하루씩 8개이고, `now`가 경계와 정확히 맞을 때만 하나 적다. 사용자 지정 기간은 같은 길이로 나눈다.
- **Totals from buckets**: 기간 전체의 합계(감사 로그의 성공 수와 실패 수 같은 값)는 같은 카드가 읽은 bucket count를 더한다. bucket이 window를 빈틈과 겹침 없이 나누므로 합은 window의 count와 같고, 합계용 alias를 따로 읽지 않는다.
- **Usage buckets**: 사용량 추이 카드는 매니저의 `usageBuckets`가 준 구간을 그대로 그린다.
- **Rows, not sums**: 프로젝트 하나나 자원 그룹 하나 단위로만 값을 주는 field를 읽는 카드는 프로젝트나 자원 그룹마다 한 행을 그린다. 클라이언트는 프로젝트나 자원 그룹마다 받은 응답의 값을 더하지 않는다.

### 7. 역할이 달라도 카드는 하나다

- **One UI, scope as input**: 여러 page에 있는 카드(일반 사용자, 프로젝트 관리자, superadmin)는 한 component다. 배치, 통계 표기, 차트, 표, 설정, 빈 상태가 같고, page가 정한 `DashboardScope`만 다르다. 일반 사용자는 자기 데이터를, 프로젝트 관리자는 URL 경로의 프로젝트를, superadmin은 현재 도메인과 superadmin 전용 데이터를 읽는다. 카드는 scope를 입력으로 받아 그에 맞는 field를 고르고, 역할마다 다른 component를 만들지 않는다.

### 8. 읽을 수 없는 카드는 숨긴다

- **Catalog first**: 역할로 알 수 있는 카드는 카탈로그가 뺀다(`catalogFor`). `requires.role: 'projectAdmin'`은 superadmin, 도메인 관리자, page 프로젝트의 RBAC 관리자(`useIsCurrentProjectAdmin`, route guard와 같은 값)를 받는다. `PanelCatalogContext.isProjectAdmin`으로 넘긴다.
- **Runtime detection**: 카드 query의 root field는 모두 `@catch(to: RESULT)`를 단다. `packages/backend.ai-ui/src/helper/permissionDenied.ts`의 `isPermissionDenied(errors)`가 `extensions.code`가 `permission_access_forbidden`, `user_auth_forbidden`처럼 `_forbidden`으로 끝나는지 본다. 요청 전체가 실패해 `RelayEnvironment`가 던진 객체는 `thrownPermissionDeniedCode(error)`가 `error_code`가 `_forbidden`으로 끝나거나 `statusCode`가 403일 때 거부로 본다. 401은 세션이 끊긴 것이라 거부로 보지 않는다.
- **Primary and secondary**: 카드의 주 데이터 field는 `readPrimary`로 읽는다. 거부면 `PermissionDeniedError`를 던지고, 다른 오류는 예전처럼 `null`이다. 보조 field(추가 count, 이전 기간 count, bucket)는 `readSecondary`로 읽고, 거부된 값과 그 값으로 만든 합계, 증감, 도넛 합계는 0 대신 "-"로 그린다.
- **Hide through the board**: 카드 안의 `PanelPermissionBoundary`가 거부를 잡아 effect에서 `DeniedPanelsContext`로 알린다. `useDeniedPanels`(`DashboardPanelBoard`)가 거부된 panel id를 page의 scope key(`dashboardScopeKey`: page와 프로젝트, superadmin page는 도메인)별로 들고, `useDashboardBoard`는 그 panel을 board item에서 빼 board가 빈칸 없이 다시 흐른다. 저장된 보드와 `activeKeys`에는 남고, `applyLayout`은 그리지 않는 panel의 자리를 지킨다. 편집 모드의 사이드 패널은 그 카드에 "볼 권한이 없습니다"를 적는다.
- **Reset**: scope가 바뀌면 거부 목록은 비고, 사용자가 refresh control을 누르면(`refreshAll`) 비운다. 그 사이에 받은 권한은 다음 수동 refresh에서 보인다. 자동 tick은 목록을 비우지 않는다. 같은 scope의 같은 panel은 `useBAILogger`로 한 번만 기록한다.
- **Notice instead of hiding**: 카드 설정이나 머리 picker가 범위를 좁힌 카드(자원 그룹, 기간 등)는 숨기지 않고 본문에 "이 자원 그룹에 대한 권한이 없습니다" 같은 안내를 그린다. 머리의 picker는 남아 사용자가 다른 값을 고를 수 있다. 사용자 정의 패널(`kind: 'preset'`)도 숨기지 않고 안내를 그린다.

## 대안과 기각 사유

- **Global filter bar**: 보드 위에 프로젝트, 자원 그룹, 기간 picker를 두고 모든 카드가 따르게 한다. 보드의 범위가 한 줄에 보인다. 기각한다. 지금 상태를 보여 주는 카드는 기간을, 자원 그룹과 무관한 카드는 자원 그룹을 따를 수 없어 바의 값 일부를 조용히 무시하고, 사용자는 어느 카드가 어느 값을 따르는지 알 수 없다.
- **Per-card refresh**: 카드마다 refresh 버튼을 둔다. 카드 하나만 다시 읽을 수 있다. 기각한다. 같은 화면에 refresh control이 여러 개면 무엇이 무엇을 다시 읽는지 모호하고, 페이지의 refresh와 겹친다.
- **Per-card minimum**: 카드 정의마다 최소 refresh 간격(`refresh.min`)을 두고 tick은 그 간격이 지난 카드만 다시 읽는다. 느리게 바뀌는 데이터를 덜 요청한다. 기각한다(2026-10-29). 같은 화면의 카드가 서로 다른 시각의 값을 보여 주고, 바의 간격이 어느 카드를 다시 읽는지 사용자가 알 수 없다.
- **Header resource group default**: 설정이 빈 카드가 헤더의 현재 자원 그룹을 읽는다. 다른 page와 같은 그룹을 보여 준다. 기각한다. 헤더의 자원 그룹은 헤더의 현재 프로젝트를 따르는데, 프로젝트 관리자 page의 URL 프로젝트와 다를 수 있어 그 프로젝트가 쓸 수 없는 그룹을 읽고, 헤더를 바꿀 때마다 카드가 조용히 바뀐다.
- **Effective allocation for members**: "My Total Resource Usage"가 `effectiveResourceAllocationV2` 하나로 모든 한도의 최솟값을 읽는다. 도메인 한도까지 들어간다. 기각한다. 일반 멤버는 자기 프로젝트에서도 이 field를 읽지 못해 카드가 숨거나 비고, 대시보드의 주 사용자에게 카드가 사라진다.
- **Edit-mode-only settings**: 카드 설정 control을 편집 모드에만 둔다. 보기 모드의 카드가 단순해진다. 기각한다. 다른 자원 그룹이나 기간을 잠깐 보려면 편집 모드에 들어가 보드의 저장값을 바꿔야 하고, 보기 모드에서는 카드가 어느 자원 그룹과 기간을 읽는지 보이지 않는다.
- **Domain audit scope**: superadmin 감사 로그 카드가 현재 도메인, 그 프로젝트, 그 사용자로 `scopedAuditLogsV2`를 읽는다. 2026-11-06부터 적용했다가 대체한다(2026-11-17). superadmin에게 필요한 시스템 기록을 감추고, 읽을 때마다 도메인의 프로젝트와 사용자 id를 보내 superadmin 보드를 느리게 만든다. 도메인 entity scope만 쓰는 방식은 도메인 자체에 대한 기록만 읽어(44,966건 중 729건) 대안이 되지 않는다.
- **Domain entity scope alone**: 감사 로그 카드가 현재 도메인 하나만 scope로 읽는다. 기각한다. 그 scope에는 도메인의 세션, 폴더, 배포 기록이 빠져 카드가 실제 활동 대부분을 보여 주지 못한다.
- **Superadmin-only node GPU card**: 노드 GPU 사용률 카드를 다른 노드 카드처럼 superadmin page에만 둔다. 기각한다(2026-12-04). superadmin도 프로젝트 page와 프로젝트 관리자 page를 열고, 거기에 카드를 추가할 수 있다.
- **Agent Summary menu key**: 노드 GPU 사용률 카드를 `requires.menuKey: 'agent-summary'`로 거른다. 기각한다. menu key는 모든 역할에게서 카드를 빼므로 superadmin page에서도 카드가 사라진다.
- **Domain picker**: superadmin 바에 도메인 multi-select를 둔다. 기각한다. [ADR 0012](0012-scoped-search-fields-in-place-of-admin-fields.ko.md)가 모든 역할의 읽기를 현재 도메인의 `scoped*` field로 정했다.
- **Scheduler timer**: scheduler가 자기 timer로 tick하고 버튼은 간격만 고른다. 기각한다. `BAIFetchKeyButton`은 간격을 고르면 자기 timer를 돌리므로 timer가 둘이 되고, 버튼의 countdown과 실제 refresh가 어긋난다.
- **Permission pre-check**: 카드를 그리기 전에 `myAtomicBulkScopePermissions` 같은 요청으로 카드마다 권한을 묻는다. 거부된 카드가 잠깐도 그려지지 않는다. 기각한다. 카드마다 요청이 늘고, 카드가 읽는 field와 권한 entity를 짝지은 표를 클라이언트가 따로 관리해야 한다. 응답의 오류 code가 같은 사실을 추가 요청 없이 알려 준다.
- **Show zero or an error state**: 거부된 카드를 그대로 두고 0이나 "unexpected error"를 보인다. 기각한다. 0은 사실과 다른 값이고, 오류 상태는 사용자가 고칠 수 없는 일을 고장처럼 보이게 한다.
- **Client-side sums**: 프로젝트마다 받은 값을 브라우저에서 더한다. 기각한다. 권한 때문에 빠진 프로젝트를 클라이언트가 알 수 없어 합계가 틀리고, 요청 수가 프로젝트 수만큼 늘어난다.

## Consequences

- **Visible card scope**: 설정을 적은 카드는 보기 모드에서도 머리의 picker에 지금 읽는 자원 그룹과 기간을 보여 준다. 편집 모드의 사이드 패널은 저장된 기본값을 보여 준다.
- **Superadmin audit log range**: superadmin 감사 로그 카드는 사용자가 실행하지 않은 시스템 기록을 보여 주고, 다중 도메인 cluster에서는 다른 도메인의 기록도 보여 준다. 이웃 카드는 현재 도메인만 센다.
- **Node data outside the superadmin page**: 카드는 어느 대시보드에서나 superadmin만 본다. 일반 사용자, 프로젝트 관리자, 도메인 관리자에게는 `hideAgents`가 꺼져 있어도 제공하지 않는다. 최신 매니저가 그들의 결과 쿼리를 거절하기 때문이다.
- **No shareable filter links**: 링크는 page와 프로젝트만 나른다. 카드 설정은 보드에 저장되므로 같은 계정은 어느 기기에서나 같은 값을 본다.
- **Unmigrated cards**: 이 결정이 들어간 시점의 기존 카드는 `scope`와 `vars`를 읽지 않고 page query와 헤더 값을 쓴다. 고정 카드 중 설정을 적은 카드도 아직 없다.
- **No domain limit for members**: "My Total Resource Usage"의 한도에는 도메인 한도가 빠진다. 도메인 한도가 사용자, 프로젝트 한도나 자원 그룹 여유분보다 작으면 실제로 할당할 수 있는 양보다 큰 한도를 보인다.
- **Hidden card flash**: 거부는 응답을 받은 뒤에야 알 수 있어 숨길 카드도 첫 load 동안 skeleton으로 보이다 사라진다. 수동 refresh 뒤에도 같다.
- **Cards blocked on aggregation**: 매니저가 group-by나 시계열 값을 주지 않는 카드는 만들지 않고 backend 요청으로 남는다.

## 출처

- #10422 (epic), #10582, #9839, #7843, 2026-10-26 회의, 2026-10-29 결정(카드 하나의 refresh 주기, 기본 1분, 카드마다 자원 그룹 하나), 2026-10-30 결정(보기 모드의 카드 머리 picker), 2026-11-03 결정(읽을 수 없는 카드 숨김, 설정이 좁힌 카드와 사용자 정의 패널은 안내, 대시보드 자원 그룹은 헤더와 독립이고 기본은 URL 프로젝트의 첫 자원 그룹, "My Total Resource Usage"는 자원 그룹이 제공하는 slot만), 2026-11-06 결정(superadmin 감사 로그는 현재 도메인만 읽음), 2026-11-17 결정(superadmin 감사 로그는 cluster의 모든 기록을 읽음), 2026-12-04 결정(노드 GPU 사용률 카드는 모든 page에 두고, superadmin이 아닌 사용자에게는 Agent Summary 메뉴를 쓸 수 있을 때만 제공, #11667), 2026-12-09 결정(매니저의 BAI-1744에 맞춰 카드는 superadmin에게만 제공).
- #10422의 role-based dashboard 제안(기간과 갱신, 저장과 마이그레이션).
- 관련: [ADR 0012](0012-scoped-search-fields-in-place-of-admin-fields.ko.md), [ADR 0026](0026-dashboard-boards-in-manager-app-config.ko.md).

## 용어

| 용어        | 뜻                                                                                                                                                |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 대시보드 바 | 대시보드 보드 위의 한 줄이다. 보드 탭과 자동 새로고침 control을 담고 `DashboardFilterBar`가 그린다.                                               |
| 카드 설정   | 카드 하나가 보드에 저장하는 자원 그룹과 기간 값이다. `PersistedPanelV2.settings`이며, 카드 정의가 `settings`로 적은 것만 갖는다.                  |
| 보드        | 카드 배치와 설정을 담아 저장한 대시보드 한 장이다. `DashboardModel`이며 [ADR 0026](0026-dashboard-boards-in-manager-app-config.ko.md)가 정의한다. |
| fetch key   | Relay `useLazyLoadQuery`의 `fetchKey` 옵션에 넘기는 문자열이다. 값이 바뀌면 query가 서버에서 다시 읽힌다.                                         |
| count alias | 같은 connection field를 한 GraphQL 요청 안에서 filter만 달리해 여러 번 부르고, 각 결과의 `count`만 이름을 붙여 읽는 방식이다.                     |
