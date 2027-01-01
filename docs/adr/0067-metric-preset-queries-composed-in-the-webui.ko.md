# 0067 — Metric preset queries composed in the WebUI

## Summary

> 낯선 용어는 문서 맨 아래 [용어](#용어)에 모아 두었다.

- 매니저는 [metric preset](#용어)을 PromQL `queryTemplate`이 있는 목록 항목으로 보관한다. 매니저는 더 이상 preset을 실행하지 않는다.
- 화면은 `queryTemplate`을 읽어 `scopedSessionMetric`, `adminSessionMetric`, `scopedAgentMetric`, `adminAgentMetric`으로 실행한다.
- 매니저는 [scope](#용어)의 label matcher를 붙인다. 화면에 필요한 label matcher, 묶기, 기간은 `react/src/helper/metricQuery.ts`만 PromQL에 쓴다.

## Context

- **Removed run API**: v2 매니저는 preset 실행과 미리보기 field를 제거했다. preset의 `queryTemplate`에는 매니저가 채우던 `${{labels}}`, `${{window}}`, `${{group_by}}` placeholder가 더 이상 없다.
- **Concurrency limit**: 매니저는 사용자 한 명이 동시에 실행하는 metric query 수를 제한한다.

## 설계도

```mermaid
flowchart LR
  preset["metric preset"]
  screen["화면"]
  helper["helper/metricQuery.ts"]
  manager["매니저 metric query"]
  store["metric store"]
  preset -- "queryTemplate, targetType, timeWindow, groupLabels" --> screen
  screen -- "queryTemplate과 필요한 label" --> helper
  helper -- "고쳐 쓴 PromQL" --> screen
  screen -- "scope, query, timeRange" --> manager
  manager -- "scope matcher가 붙은 PromQL" --> store
```

## Decision

### 1. 화면은 preset의 template을 실행한다

화면은 preset의 `queryTemplate`을 metric query field의 `query`로 보낸다. preset 미리보기와 auto-scaling rule 미리보기는 template을 고치지 않고 보낸다.

| Preset 또는 화면    | Field                                                                                |
| ------------------- | ------------------------------------------------------------------------------------ |
| Target type `AGENT` | `scopedAgentMetric`, preset 미리보기에서는 `adminAgentMetric`                        |
| 그 밖의 target type | `scopedSessionMetric`, preset 미리보기와 관리자 세션 목록에서는 `adminSessionMetric` |

노드 GPU 사용률 카드는 target type이 없는 preset을 건너뛴다.

### 2. helper 하나가 PromQL을 고쳐 쓴다

`react/src/helper/metricQuery.ts`만 template의 글을 바꾼다.

| Function            | Change                                                                                                                            |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `addLabelMatchers`  | 한 metric의 모든 series selector에 matcher를 더하고, `__name__` selector가 있거나 그 metric의 selector가 없으면 `null`을 돌려준다 |
| `groupByLabels`     | `by` 절을 더하고, label을 남길 수 없으면 `null`을 돌려준다                                                                        |
| `replaceTimeWindow` | range selector에 있는 preset의 `timeWindow`를 바꾼다                                                                              |
| `averageSeries`     | query 전체를 `avg(...)`로 감싸 series를 하나의 평균으로 만든다                                                                    |

화면은 `addLabelMatchers`가 `null`을 돌려주는 template에는 값을 보이지 않는다. metric을 `__name__`으로 쓴 template이 그렇다.

### 3. 묶기는 단일 집계만 다룬다

`groupByLabels`는 expression 하나에 대한 `sum`, `avg`, `min`, `max`, `count` 하나로 된 template을 묶는다. 그 밖의 template에는 `null`을 돌려주고, 화면은 그 template을 묶지 않고 보낸다.

### 4. query 하나가 여러 metric을 읽는다

세션 사용률은 `container_metric_name` 정규식 하나로 목록의 모든 metric을 고른다. 통계 그래프들은 같은 query를 보내고, 그래프마다 label로 자기 series를 고른다.

## 대안과 기각 사유

- **PromQL written in each screen**: 화면이 preset에 의존하지 않는다. 관리자의 preset이 화면에 보이는 값을 더 정하지 못해 기각했다.
- **A PromQL parser dependency**: parser는 어떤 template이든 고쳐 쓸 수 있다. 화면에는 결정 2의 변경만 필요해 기각했다.
- **A run API on the manager again**: WebUI가 PromQL을 고쳐 쓰지 않아도 된다. v2 매니저가 그 API를 제거해 기각했다.

## Consequences

- **Ungrouped templates**: 단일 집계가 아닌 직접 쓴 template은 세션 사용률 badge와 통계 그래프에 값이 보이지 않는다.
- **Allowed labels**: 매니저는 preset의 `filterLabels`와 `groupLabels`를 강제하지 않는다. 노드 GPU 사용률 카드만 `groupLabels`를 따른다.
- **Literal ranges**: `replaceTimeWindow`는 preset의 `timeWindow`와 같은 값을 직접 쓴 범위도 바꾼다.
- **New rewrites**: template에 다른 변경이 필요한 화면은 helper에 함수를 더한다.
- **Record identity**: `MetricPreset`에는 `id`가 없어 Relay가 목록의 preset을 순번으로 구분한다. preset을 고치거나 지우는 component는 창을 열 때의 `entityId`와 값을 보관하고, 나중에 record에서 다시 읽지 않는다.

## 출처

- #11969 (epic), 2026-12-24.
- backend.ai `v2` branch, commit `f87249a153`.

관련: [ADR 0027](0027-dashboard-filter-bar.ko.md).

## 용어

| 용어          | 뜻                                                                                                                |
| ------------- | ----------------------------------------------------------------------------------------------------------------- |
| metric preset | metric preset은 관리자가 PromQL `queryTemplate`, metric 이름, target type과 함께 이름을 붙여 저장한 항목이다.     |
| scope         | scope는 metric query가 읽을 수 있는 세션이나 agent의 범위로, 사용자 한 명, 배포 하나, 자원 그룹 하나 같은 것이다. |
