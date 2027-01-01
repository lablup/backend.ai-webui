# 0067 — Metric preset queries composed in the WebUI

## Summary

> Unfamiliar terms are collected in the [Glossary](#glossary) at the end.

- The manager keeps a [metric preset](#glossary) as a catalog entry with a PromQL `queryTemplate`. It no longer runs a preset.
- A screen reads `queryTemplate` and runs it with `scopedSessionMetric`, `adminSessionMetric`, `scopedAgentMetric`, or `adminAgentMetric`.
- The manager adds the label matchers of the [scope](#glossary). Only `react/src/helper/metricQuery.ts` writes the label matchers, the grouping, and the time window a screen needs into the PromQL.

## Context

- **Removed run API**: The v2 manager removed the preset run and preview fields. A preset's `queryTemplate` no longer has `${{labels}}`, `${{window}}`, or `${{group_by}}` placeholders for the manager to fill.
- **Concurrency limit**: The manager limits how many metric queries one user runs at the same time.

## Diagram

```mermaid
flowchart LR
  preset["metric preset"]
  screen["screen"]
  helper["helper/metricQuery.ts"]
  manager["manager metric query"]
  store["metric store"]
  preset -- "queryTemplate, targetType, timeWindow, groupLabels" --> screen
  screen -- "queryTemplate and needed labels" --> helper
  helper -- "rewritten PromQL" --> screen
  screen -- "scope, query, timeRange" --> manager
  manager -- "PromQL with scope matchers" --> store
```

## Decision

### 1. Screens run the preset's template

A screen sends the preset's `queryTemplate` as the `query` of a metric query field. The preview of a preset and of an auto-scaling rule sends it unchanged.

| Preset or screen      | Field                                                                                              |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| Target type `AGENT`   | `scopedAgentMetric`, or `adminAgentMetric` in the preset preview                                   |
| Any other target type | `scopedSessionMetric`, or `adminSessionMetric` in the preset preview and in the admin session list |

The node GPU utilization card skips a preset with no target type.

### 2. One helper rewrites PromQL

Only `react/src/helper/metricQuery.ts` changes the text of a template.

| Function            | Change                                                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `addLabelMatchers`  | adds matchers to every series selector of one metric, or returns `null` for a `__name__` selector or none of the metric |
| `groupByLabels`     | adds a `by` clause, or returns `null` when the labels cannot be kept                                                    |
| `replaceTimeWindow` | replaces the preset's `timeWindow` in range selectors                                                                   |
| `averageSeries`     | wraps the whole query in `avg(...)`, which averages its series into one                                                 |

A screen shows no value for a template `addLabelMatchers` returns `null` for, such as one that names the metric by `__name__`.

### 3. Grouping covers a single aggregation

`groupByLabels` groups a template that is one `sum`, `avg`, `min`, `max`, or `count` over an expression. It returns `null` for any other template, and the screen then sends that template ungrouped.

### 4. One query reads many metrics

Session utilization selects every metric of the list with one `container_metric_name` regular expression. The statistics graphs send one identical query and each graph takes its own series by label.

## Rejected alternatives

- **PromQL written in each screen**: A screen would not depend on a preset. It is rejected because an administrator's preset would no longer decide what the screen shows.
- **A PromQL parser dependency**: A parser would rewrite any template. It is rejected because the screens need only the changes of decision 2.
- **A run API on the manager again**: The WebUI would not rewrite PromQL. It is rejected because the v2 manager removed that API.

## Consequences

- **Ungrouped templates**: A custom template that is not a single aggregation shows no value in the session utilization badges and the statistics graphs.
- **Allowed labels**: The manager does not enforce a preset's `filterLabels` and `groupLabels`. Only the node GPU utilization card follows `groupLabels`.
- **Literal ranges**: `replaceTimeWindow` also replaces a range written by hand that equals the preset's `timeWindow`.
- **New rewrites**: A screen that needs another change to a template adds a function to the helper.
- **Record identity**: `MetricPreset` has no `id`, so Relay keys a preset in a list by its position. A component that edits or deletes a preset keeps the `entityId` and the values it opened with instead of reading them from the record later.

## Sources

- #11969 (epic), 2026-12-24.
- backend.ai `v2` branch, commit `f87249a153`.

Related: [ADR 0027](0027-dashboard-filter-bar.md).

## Glossary

| Term          | Meaning                                                                                                                       |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| metric preset | A metric preset is a named entry that an administrator saves with a PromQL `queryTemplate`, a metric name, and a target type. |
| scope         | A scope is the set of sessions or agents a metric query may read, such as one user, one deployment, or one resource group.    |
