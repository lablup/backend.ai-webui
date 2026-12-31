/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { UserSessionsMetricsQuery as UserSessionsMetricsQueryType } from '../../../__generated__/UserSessionsMetricsQuery.graphql';
import AutoUpdateFetchKeyButton, {
  LONG_AUTO_UPDATE_DELAY_OPTIONS,
} from '../../../components/AutoUpdateFetchKeyButton';
import { useCurrentUserInfo } from '../../../hooks/backendai';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import SessionMetricGraph from './SessionMetricGraph';
import { Banner } from '@lablup/ui-common/Banner';
import type { ISODateString } from '@lablup/ui-common/Calendar';
import type { DateRange } from '@lablup/ui-common/DateRangeInput';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import {
  useUpdatableState,
  BAIBoard,
  type BAIBoardItem,
  BAIFlex,
  filterOutEmpty,
  BAIDateRangeInput,
  newLineToBrElement,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { parseAsString, useQueryState } from 'nuqs';
import {
  useDeferredValue,
  useMemo,
  useState,
  useSyncExternalStore,
  useTransition,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  usePreloadedQuery,
  type PreloadedQuery,
  type UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

export const UserSessionsMetricsQuery = graphql`
  query UserSessionsMetricsQuery {
    container_utilization_metric_metadata {
      metric_names
    }
  }
`;

const WIDE_VIEWPORT_QUERY = '(min-width: 2161px)';

const subscribeToWideViewport = (onChange: () => void) => {
  const mediaQuery = window.matchMedia(WIDE_VIEWPORT_QUERY);
  mediaQuery.addEventListener('change', onChange);
  return () => mediaQuery.removeEventListener('change', onChange);
};

const getIsWideViewport = () => window.matchMedia(WIDE_VIEWPORT_QUERY).matches;

interface UserSessionsMetricsProps {
  queryRef: PreloadedQuery<UserSessionsMetricsQueryType>;
  onReload: (
    variables: UserSessionsMetricsQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
}

const UserSessionsMetrics: React.FC<UserSessionsMetricsProps> = ({
  queryRef,
  onReload,
}) => {
  // Reads the current time during render, which the compiler would cache.
  'use no memo';
  const { t } = useTranslation();

  const [usageFetchKey, updateUsageFetchKey] = useUpdatableState('first');
  const [isPendingUsageTransition, startUsageTransition] = useTransition();
  const [startDate, setStartDate] = useQueryState(
    'startDate',
    parseAsString.withDefault(dayjs().format('YYYY-MM-DD 00:00:00')),
  );
  const [endDate, setEndDate] = useQueryState(
    'endDate',
    parseAsString.withDefault(dayjs().format('YYYY-MM-DD 23:59:59')),
  );
  const [userInfo] = useCurrentUserInfo();
  const userId = userInfo?.uuid ?? '';
  const dayDiff = dayjs(endDate).diff(dayjs(startDate), 'day');

  const { container_utilization_metric_metadata } =
    usePreloadedQuery<UserSessionsMetricsQueryType>(
      UserSessionsMetricsQuery,
      useDeferredValue(queryRef),
    );

  // eslint-disable-next-line bai/no-manual-memoization -- dependency of defaultBoardItems, which must keep its identity
  const sortedMetricMetadata = useMemo(() => {
    const metrics = container_utilization_metric_metadata?.metric_names || [];

    const { cpuUtil, memory, acceleratorGroups, rest } = _.reduce(
      metrics,
      (acc, metric) => {
        if (!metric || metric === 'cpu_used' || metric === 'io_scratch_size')
          return acc;

        if (metric === 'cpu_util') {
          acc.cpuUtil.push(metric);
        } else if (metric === 'mem') {
          acc.memory.push(metric);
        } else if (
          (metric.endsWith('_util') || metric.endsWith('_mem')) &&
          !_.startsWith(metric, 'cpu') &&
          !_.startsWith(metric, 'mem')
        ) {
          const prefix = _.split(metric, '_').slice(0, -1).join('_');
          if (!acc.acceleratorGroups[prefix]) {
            acc.acceleratorGroups[prefix] = [];
          }
          acc.acceleratorGroups[prefix].push(metric);
        } else {
          acc.rest.push(metric);
        }
        return acc;
      },
      {
        cpuUtil: [] as string[],
        memory: [] as string[],
        acceleratorGroups: {} as Record<string, string[]>,
        rest: [] as string[],
      },
    );
    const sortedAccelMetrics = _.flatMap(_.values(acceleratorGroups), (group) =>
      _.sortBy(group, (metric) => (metric.endsWith('_util') ? 0 : 1)),
    );
    const sortedRest = _.sortBy(rest, (metric) =>
      metric.startsWith('net') ? 0 : 1,
    );

    return [...cpuUtil, ...memory, ...sortedAccelMetrics, ...sortedRest];
  }, [container_utilization_metric_metadata?.metric_names]);

  // Not Astryx `useMediaQuery`: it reports `false` on the first render (ADR 0020 R3).
  const isWideViewport = useSyncExternalStore(
    subscribeToWideViewport,
    getIsWideViewport,
  );

  const [localStorageBoardItems, setLocalStorageBoardItems] =
    useBAISettingUserState('session_metrics_board_items');

  // eslint-disable-next-line bai/no-manual-memoization -- dependency of defaultBoardItems, which must keep its identity
  const tooltip: Record<string, React.ReactNode> = useMemo(
    () => ({
      cpu_util: newLineToBrElement(t('statistics.description.CPUUtilization')),
      net_rx: newLineToBrElement(t('statistics.description.NetworkRx')),
      net_tx: newLineToBrElement(t('statistics.description.NetworkTx')),
    }),
    [t],
  );

  // eslint-disable-next-line bai/no-manual-memoization -- identity drives the render-phase board reset below; a new array each render loops
  const defaultBoardItems = useMemo(
    (): Array<BAIBoardItem> =>
      _.map(sortedMetricMetadata, (metric) => ({
        id: metric,
        rowSpan: 3,
        columnSpan: isWideViewport ? 3 : 2,
        data: {
          content: (
            <SessionMetricGraph
              key={metric}
              queryProps={{
                startDate: dayjs(startDate).unix().toString(),
                endDate: dayjs(endDate).unix().toString(),
                metricName: metric,
                userId,
                dayDiff: dayDiff,
              }}
              fetchKey={usageFetchKey}
              tooltip={tooltip[metric] || undefined}
            />
          ),
        },
      })),
    [
      sortedMetricMetadata,
      startDate,
      endDate,
      usageFetchKey,
      dayDiff,
      isWideViewport,
      userId,
      tooltip,
    ],
  );

  const [boardItems, setBoardItems] = useState<Array<BAIBoardItem>>([]);
  const [prevDefaultBoardItems, setPrevDefaultBoardItems] =
    useState<Array<BAIBoardItem>>();
  // The stored layout is applied only when the content changes: saving a move or
  // a resize must not replace the items the user just arranged.
  if (prevDefaultBoardItems !== defaultBoardItems) {
    setPrevDefaultBoardItems(defaultBoardItems);
    setBoardItems(
      localStorageBoardItems
        ? filterOutEmpty(
            _.map(localStorageBoardItems, (item) => {
              const defaultItem = _.find(defaultBoardItems, { id: item.id });
              return defaultItem ? { ...item, data: defaultItem.data } : null;
            }),
          )
        : defaultBoardItems,
    );
  }

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <BAIFlex align="stretch" justify="between">
        {/* MAPPING §3.13: antd `DatePicker.RangePicker` -> `DateRangeInput`,
            which speaks ISO DATE strings (`{start, end}`), not dayjs. The
            dayjs boundary is the `toDayRange` bridge below.
            PILOT-DECISION: `showTime={{format:'HH:mm'}}` is dropped —
            Astryx has `DateTimeInput` but no date-TIME range input, and this
            filter's presets were already whole-day/relative spans. A picked
            range now covers whole days (00:00:00 -> 23:59:59), which is what
            the URL defaults already were. `maxDate={dayjs()}` -> `max`;
            `allowClear={false}` -> `hasClear={false}`; the six antd presets
            keep their labels, expressed as day-granular ranges. */}
        <BAIDateRangeInput
          aria-label={t('statistics.SelectPeriod')}
          hasClear={false}
          max={dayjs().format('YYYY-MM-DD') as ISODateString}
          value={{
            start: dayjs(startDate).format('YYYY-MM-DD') as ISODateString,
            end: dayjs(endDate).format('YYYY-MM-DD') as ISODateString,
          }}
          onChange={(range: DateRange | null) => {
            if (!range) return;
            startUsageTransition(() => {
              setStartDate(dayjs(range.start).format('YYYY-MM-DD 00:00:00'));
              setEndDate(dayjs(range.end).format('YYYY-MM-DD 23:59:59'));
            });
          }}
          presets={[
            {
              label: t('statistics.timeRange.Today'),
              getRange: () => ({
                start: dayjs().format('YYYY-MM-DD') as ISODateString,
                end: dayjs().format('YYYY-MM-DD') as ISODateString,
              }),
            },
            {
              label: t('statistics.timeRange.LastDay'),
              getRange: () => ({
                start: dayjs()
                  .subtract(1, 'day')
                  .format('YYYY-MM-DD') as ISODateString,
                end: dayjs().format('YYYY-MM-DD') as ISODateString,
              }),
            },
            {
              label: t('statistics.timeRange.Last7Days'),
              getRange: () => ({
                start: dayjs()
                  .subtract(7, 'days')
                  .format('YYYY-MM-DD') as ISODateString,
                end: dayjs().format('YYYY-MM-DD') as ISODateString,
              }),
            },
          ]}
        />
        <AutoUpdateFetchKeyButton
          settingId="user-sessions-metrics"
          autoUpdateDelayOptions={LONG_AUTO_UPDATE_DELAY_OPTIONS}
          loading={isPendingUsageTransition}
          value={usageFetchKey}
          onChange={() => {
            onReload({}, { fetchPolicy: 'store-and-network' });
            startUsageTransition(() => {
              updateUsageFetchKey();
            });
          }}
        />
      </BAIFlex>
      {dayDiff > 30 && (
        // antd `Alert` -> `Banner` (MAPPING §4). No `type` was passed, so the
        // untyped antd default (`info`) becomes an explicit `status="info"`;
        // `showIcon` is dropped (Banner always shows its status icon).
        <Banner
          role="status"
          status="info"
          title={t('statistics.prometheus.DataMissingInLowUsageDesc')}
        />
      )}
      {_.isEmpty(sortedMetricMetadata) ? (
        // antd `Empty` -> `EmptyState`: `description` becomes the required
        // `title`; `PRESENTED_IMAGE_SIMPLE` has no counterpart and is dropped.
        <EmptyState title={t('statistics.prometheus.NoMetricsToDisplay')} />
      ) : (
        <BAIBoard
          movable
          resizable
          bordered
          items={boardItems}
          onItemsChange={(event) => {
            // FIXME: This is a workaround for the issue where the board items are not updated correctly when resizing.
            // ----- It should be fixed in the BAIBoard component. -----
            let changedItems = [...event.detail.items];
            if (event.detail.resizedItem) {
              const resizedItemId = event.detail.resizedItem.id;
              changedItems = changedItems.map((item) => {
                if (item.id === resizedItemId) {
                  const originalItem = defaultBoardItems.find(
                    (orig) => orig.id === item.id,
                  );
                  if (originalItem) {
                    return {
                      ...item,
                      data: {
                        ...originalItem.data,
                        content: (
                          <SessionMetricGraph
                            key={`${item.id}-${Date.now()}`}
                            queryProps={{
                              startDate: dayjs(startDate).unix().toString(),
                              endDate: dayjs(endDate).unix().toString(),
                              metricName: item.id,
                              userId,
                              dayDiff: dayDiff,
                            }}
                            fetchKey={usageFetchKey}
                            tooltip={tooltip[item.id] || undefined}
                          />
                        ),
                      },
                    };
                  }
                }
                return item;
              });
            }
            // ---------------------------------------------------------

            setBoardItems(changedItems);
            setLocalStorageBoardItems(
              _.map(changedItems, (item) => _.omit(item, 'data')),
            );
          }}
        />
      )}
    </BAIFlex>
  );
};

export default UserSessionsMetrics;
