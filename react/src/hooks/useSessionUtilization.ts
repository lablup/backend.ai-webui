/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useSessionUtilizationAdminQuery } from '../__generated__/useSessionUtilizationAdminQuery.graphql';
import type { useSessionUtilizationPresetQuery } from '../__generated__/useSessionUtilizationPresetQuery.graphql';
import type { useSessionUtilizationScopedQuery } from '../__generated__/useSessionUtilizationScopedQuery.graphql';
import { addLabelMatchers, groupByLabels } from '../helper/metricQuery';
import { useInterval } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { createContext, useEffect, useState } from 'react';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

const NO_UTILIZATION: SessionUtilization = {};
const UTILIZATION_REFRESH_MS = 30_000;
const SESSION_LABEL = 'backendai_session_id';
const METRIC_LABEL = 'container_metric_name';
const CONTAINER_METRIC = 'backendai_container_utilization';

/**
 * The preset's query for every metric of the list at once, one series per kernel: a user runs
 * a few metric queries at a time.
 */
export const toSessionUtilizationQuery = (
  queryTemplate: string,
  metricNames: ReadonlyArray<string>,
): string | null => {
  const filtered = addLabelMatchers(queryTemplate, CONTAINER_METRIC, [
    {
      key: METRIC_LABEL,
      value: metricNames.map(_.escapeRegExp).join('|'),
      isRegex: true,
    },
    { key: 'value_type', value: 'pct' },
  ]);
  if (filtered === null) return null;
  return (
    groupByLabels(filtered, [
      SESSION_LABEL,
      'backendai_kernel_id',
      'value_type',
      METRIC_LABEL,
    ]) ?? filtered
  );
};

/** Utilization percent by session id, then by `container_metric_name`. */
export type SessionUtilization = Record<string, Record<string, number>>;

/** The sessions read: a user's, a project's, a domain's, an agent's, one session, or every session (admin list). */
export type SessionUtilizationScope =
  | { userId: string }
  | { projectId: string }
  | { domainId: string }
  | { agentId: string }
  | { sessionId: string }
  | null;

export const SessionUtilizationContext = createContext<SessionUtilization>({});

/** `container_metric_name` of the utilization gauge of a slot (`cuda.device` reads `cuda_util`). */
export const getUtilizationMetricName = (slotName: string) => {
  if (slotName === 'cpu') return 'cpu_util';
  if (slotName === 'mem') return 'mem';
  return `${slotName.split('.')[0]}_util`;
};

type SeriesList = ReadonlyArray<{
  readonly metric: ReadonlyArray<{
    readonly key: string;
    readonly value: string;
  }>;
  readonly values: ReadonlyArray<{ readonly value: string }>;
}>;

const CPU_METRIC_NAME = 'cpu_util';

/**
 * The CPU percent of a session out of its slots. `cpu_util` counts one core as
 * 100, so a session of 4 cores that are all busy reads 400: divide the sum of
 * the kernels by the CPU slots of the session and cap at 100.
 */
export const toCpuUtilizationPercent = (
  coreSum: number,
  cpuSlots: number,
): number => (cpuSlots > 0 ? Math.min(coreSum / cpuSlots, 100) : 0);

/**
 * Latest value of every series per session: the mean over the kernels, except
 * `cpu_util` (see `toCpuUtilizationPercent`), whose value is the sum over the
 * kernels in units of one core.
 */
export const toSessionPercents = (
  series: SeriesList,
  metricName: string = '',
) =>
  _.mapValues(
    _.groupBy(
      series.filter((item) => item.metric.some((l) => l.key === SESSION_LABEL)),
      (item) => item.metric.find((l) => l.key === SESSION_LABEL)?.value,
    ),
    (items) => {
      const values = items
        .map((item) => parseFloat(_.last(item.values)?.value ?? ''))
        .filter((value) => !_.isNaN(value));
      if (values.length === 0) return undefined;
      return metricName === CPU_METRIC_NAME ? _.sum(values) : _.mean(values);
    },
  );

/**
 * One request for the whole list, every 30 s: the query of the container
 * utilization preset runs in the scope of the list and answers every session
 * of the scope. A failed request leaves the map empty, so the badges show no
 * value. The preset is looked up once per list.
 */
export const useSessionUtilization = (
  scope: SessionUtilizationScope,
  metricNames: ReadonlyArray<string>,
  enabled: boolean,
): SessionUtilization => {
  const environment = useRelayEnvironment();
  const [queryTemplate, setQueryTemplate] = useState<string | null>(null);
  const [utilization, setUtilization] = useState<SessionUtilization>({});
  const [tick, setTick] = useState(0);
  const metricKey = _.uniq(metricNames).sort().join(',');
  const scopeKey = JSON.stringify(scope);
  const isActive = enabled && metricKey !== '';

  useInterval(
    () => setTick((value) => value + 1),
    isActive ? UTILIZATION_REFRESH_MS : null,
  );

  useEffect(() => {
    if (!isActive || queryTemplate) return;
    let cancelled = false;
    fetchQuery<useSessionUtilizationPresetQuery>(
      environment,
      graphql`
        query useSessionUtilizationPresetQuery {
          publicMetricPresets(
            filter: {
              metricName: { equals: "backendai_container_utilization" }
              name: { iContains: "Instant Value (sum)" }
            }
            orderBy: [{ rank: ASC }]
            limit: 1
          ) {
            items {
              queryTemplate
            }
          }
        }
      `,
      {},
    )
      .toPromise()
      .then((data) => {
        const template = data?.publicMetricPresets.items[0]?.queryTemplate;
        if (!cancelled && template) setQueryTemplate(template);
      })
      .catch(() => {
        if (!cancelled) setUtilization({});
      });
    return () => {
      cancelled = true;
    };
  }, [environment, isActive, queryTemplate, tick]);

  useEffect(() => {
    if (!isActive || !queryTemplate) return;
    let cancelled = false;
    const parsedScope = JSON.parse(scopeKey) as SessionUtilizationScope;
    const metrics = metricKey.split(',');
    const query = toSessionUtilizationQuery(queryTemplate, metrics);
    // A template the label filters cannot be written into shows no value.
    if (query === null) return;
    const input = { query };
    const request: Promise<SeriesList> = parsedScope
      ? fetchQuery<useSessionUtilizationScopedQuery>(
          environment,
          graphql`
            query useSessionUtilizationScopedQuery(
              $scope: SessionMetricScope!
              $input: SessionMetricQueryInput!
            ) {
              scopedSessionMetric(scope: $scope, input: $input) {
                result {
                  metric {
                    key
                    value
                  }
                  values {
                    value
                  }
                }
              }
            }
          `,
          { scope: parsedScope, input },
          { fetchPolicy: 'network-only' },
        )
          .toPromise()
          .then((data) => data?.scopedSessionMetric.result ?? [])
      : fetchQuery<useSessionUtilizationAdminQuery>(
          environment,
          graphql`
            query useSessionUtilizationAdminQuery(
              $input: SessionMetricQueryInput!
            ) {
              adminSessionMetric(input: $input) {
                result {
                  metric {
                    key
                    value
                  }
                  values {
                    value
                  }
                }
              }
            }
          `,
          { input },
          { fetchPolicy: 'network-only' },
        )
          .toPromise()
          .then((data) => data?.adminSessionMetric.result ?? []);
    request
      .then((series) => {
        if (cancelled) return;
        const next: SessionUtilization = {};
        metrics.forEach((metricName) => {
          const bySession = toSessionPercents(
            series.filter((item) =>
              item.metric.some(
                (l) => l.key === METRIC_LABEL && l.value === metricName,
              ),
            ),
            metricName,
          );
          _.forEach(bySession, (percent, sessionId) => {
            if (percent === undefined) return;
            next[sessionId] = { ...next[sessionId], [metricName]: percent };
          });
        });
        setUtilization(next);
      })
      .catch(() => {
        if (!cancelled) setUtilization({});
      });
    return () => {
      cancelled = true;
    };
  }, [environment, queryTemplate, scopeKey, metricKey, isActive, tick]);

  // Nothing is shown once no running session needs a value.
  return isActive ? utilization : NO_UTILIZATION;
};
