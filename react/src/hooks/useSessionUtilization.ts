/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useSessionUtilizationAdminQuery } from '../__generated__/useSessionUtilizationAdminQuery.graphql';
import type { useSessionUtilizationPresetQuery } from '../__generated__/useSessionUtilizationPresetQuery.graphql';
import type { useSessionUtilizationScopedQuery } from '../__generated__/useSessionUtilizationScopedQuery.graphql';
import { useInterval } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { createContext, useEffect, useState } from 'react';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

const NO_UTILIZATION: SessionUtilization = {};
const UTILIZATION_REFRESH_MS = 30_000;
const SESSION_LABEL = 'backendai_session_id';

/** Utilization percent by session id, then by `container_metric_name`. */
export type SessionUtilization = Record<string, Record<string, number>>;

/** The sessions the list shows: a user, a project, or every session (admin list). */
export type SessionUtilizationScope =
  { userId: string } | { projectId: string } | { domainId: string } | null;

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

/** Latest value of every series, averaged over the kernels of a session. */
const toSessionPercents = (series: SeriesList) =>
  _.mapValues(
    _.groupBy(
      series.filter((item) => item.metric.some((l) => l.key === SESSION_LABEL)),
      (item) => item.metric.find((l) => l.key === SESSION_LABEL)?.value,
    ),
    (items) => {
      const values = items
        .map((item) => parseFloat(_.last(item.values)?.value ?? ''))
        .filter((value) => !_.isNaN(value));
      return values.length > 0 ? _.mean(values) : undefined;
    },
  );

/**
 * One request per metric for the whole list, every 30 s: the container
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
  const [presetId, setPresetId] = useState<string | null>(null);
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
    if (!isActive || presetId) return;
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
              entityId
            }
          }
        }
      `,
      {},
    )
      .toPromise()
      .then((data) => {
        const id = data?.publicMetricPresets.items[0]?.entityId;
        if (!cancelled && id) setPresetId(id);
      })
      .catch(() => {
        if (!cancelled) setUtilization({});
      });
    return () => {
      cancelled = true;
    };
  }, [environment, isActive, presetId]);

  useEffect(() => {
    if (!isActive || !presetId) return;
    let cancelled = false;
    const parsedScope = JSON.parse(scopeKey) as SessionUtilizationScope;
    Promise.all(
      metricKey.split(',').map(async (metricName) => {
        const input = {
          filterLabels: [
            { key: 'container_metric_name', value: metricName },
            { key: 'value_type', value: 'pct' },
          ],
          groupLabels: [SESSION_LABEL, 'backendai_kernel_id', 'value_type'],
        };
        const series: SeriesList = parsedScope
          ? ((
              await fetchQuery<useSessionUtilizationScopedQuery>(
                environment,
                graphql`
                  query useSessionUtilizationScopedQuery(
                    $id: UUID!
                    $scope: MetricPresetScope!
                    $input: ExecuteMetricPresetInput
                  ) {
                    scopedMetricPresetResult(
                      id: $id
                      scope: $scope
                      input: $input
                    ) {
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
                { id: presetId, scope: parsedScope, input },
                { fetchPolicy: 'network-only' },
              ).toPromise()
            )?.scopedMetricPresetResult.result ?? [])
          : ((
              await fetchQuery<useSessionUtilizationAdminQuery>(
                environment,
                graphql`
                  query useSessionUtilizationAdminQuery(
                    $id: UUID!
                    $input: ExecuteMetricPresetInput
                  ) {
                    adminMetricPresetResult(id: $id, input: $input) {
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
                { id: presetId, input },
                { fetchPolicy: 'network-only' },
              ).toPromise()
            )?.adminMetricPresetResult.result ?? []);
        return [metricName, toSessionPercents(series)] as const;
      }),
    )
      .then((entries) => {
        if (cancelled) return;
        const next: SessionUtilization = {};
        entries.forEach(([metricName, bySession]) => {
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
  }, [environment, presetId, scopeKey, metricKey, isActive, tick]);

  // Nothing is shown once no running session needs a value.
  return isActive ? utilization : NO_UTILIZATION;
};
