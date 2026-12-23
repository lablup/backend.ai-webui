/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionMetricGraphQuery } from '../../../__generated__/SessionMetricGraphQuery.graphql';
import { convertToBinaryUnit, convertToDecimalUnit } from '../../../helper';
import { getErrorCode } from '../../../helper/forbiddenError';
import {
  addLabelMatchers,
  groupByLabels,
  isMetricStoreError,
} from '../../../helper/metricQuery';
import { useResourceSlotsDetails } from '../../../hooks/backendai';
import { useSuspenseTanQuery } from '../../../hooks/reactQueryAlias';
import './SessionMetricGraph.css';
import { ChartTooltipContent } from '@lablup/ui-common';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIBoardItemTitle,
  BAIFlex,
  BAISkeleton,
  cssLengthToPx,
  formatNumber,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Suspense, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface PrometheusMetricGraphProps {
  queryProps: {
    startDate: string;
    endDate: string;
    /** The query of the container utilization preset. */
    queryTemplate: string;
    metricName: string;
    userId: string;
    dayDiff: number;
  };
  fetchKey: string;
  tooltip?: string | React.ReactNode;
}

// The title renders in the board header beside the drag handle, as on the
// dashboard cards. Only the body suspends, keeping the title up during a fetch.
const SessionMetricGraph: React.FC<PrometheusMetricGraphProps> = (props) => {
  'use memo';
  const {
    queryProps: { metricName },
    tooltip,
  } = props;
  const { mergedResourceSlots } = useResourceSlotsDetails();

  const resourceSlotKey = useMemo(() => {
    const parts = _.split(metricName, '_');
    const devicePrefix =
      parts.length > 1 ? parts.slice(0, -1).join('-') : parts[0];
    return (
      _.find(
        _.keys(mergedResourceSlots),
        (slotKey) =>
          _.startsWith(slotKey, devicePrefix + '.') || slotKey === devicePrefix,
      ) ?? ''
    );
  }, [mergedResourceSlots, metricName]);
  const deviceDescription = mergedResourceSlots[resourceSlotKey]?.description;

  const getMetricTitle = () => {
    const [, ...rest] = _.split(metricName, '_');
    const restLabel = _.startCase(rest.join(' '));

    // TODO: Modify to use display name when display name is added to device metadata.
    // Currently, cuda and rocm have the same human_readable_name in device_metadata.
    if (deviceDescription) {
      return `${deviceDescription} ${restLabel}`;
    } else if (_.includes(metricName.toLowerCase(), 'io')) {
      return `${_.startCase(metricName.replaceAll('io', 'IO').replaceAll('_', ' '))}`;
    } else {
      return `${_.startCase(metricName.replaceAll('_', ' '))}`;
    }
  };

  return (
    <BAIFlex
      direction="column"
      align="stretch"
      style={{ height: '100%', overflow: 'hidden' }}
    >
      <BAIBoardItemTitle title={getMetricTitle()} tooltip={tooltip} />
      <BAIFlex
        direction="column"
        align="stretch"
        style={{ flex: 1, minHeight: 0 }}
      >
        <Suspense fallback={<BAISkeleton />}>
          <SessionMetricGraphBody {...props} />
        </Suspense>
      </BAIFlex>
    </BAIFlex>
  );
};

const stepOf = (dayDiff: number) =>
  dayDiff < 7 ? '5m' : dayDiff < 30 ? '1h' : '1d';

const SessionMetricGraphBody: React.FC<PrometheusMetricGraphProps> = ({
  queryProps: {
    startDate,
    endDate,
    queryTemplate,
    metricName,
    userId,
    dayDiff,
  },
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const step = stepOf(dayDiff);

  const environment = useRelayEnvironment();

  // Every graph asks the same query, which is sent once.
  const query = toContainerMetricsQuery(queryTemplate);
  // Not `useLazyLoadQuery`: the field is non-null, so a metric store error
  // answers with no data at all, which Relay throws and `@catch` cannot take.
  const { data: metric } = useSuspenseTanQuery({
    queryKey: [
      'SessionMetricGraph',
      userId,
      query,
      startDate,
      endDate,
      step,
      fetchKey,
    ],
    queryFn: async () => {
      if (query === null) return { isStoreError: false, series: [] };
      try {
        const data = await fetchQuery<SessionMetricGraphQuery>(
          environment,
          graphql`
            query SessionMetricGraphQuery(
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
                    timestamp
                    value
                  }
                }
              }
            }
          `,
          {
            scope: { userId },
            input: {
              query,
              timeRange: {
                start: dayjs.unix(Number(startDate)).toISOString(),
                end: dayjs.unix(Number(endDate)).toISOString(),
                step,
              },
            },
          },
          { fetchPolicy: 'network-only' },
        ).toPromise();
        return {
          isStoreError: false,
          series: data?.scopedSessionMetric.result ?? [],
        };
      } catch (error) {
        if (!isMetricStoreError(getErrorCode(error))) throw error;
        return { isStoreError: true, series: [] };
      }
    },
  });

  const convertMetricFunction: Record<
    string,
    (value: string) => number | string
  > = {
    cpu_util: (value: string) => _.toNumber(value) / 10,
  };

  const values =
    metric.series.find((series) =>
      series.metric.some(
        (label) => label.key === METRIC_LABEL && label.value === metricName,
      ),
    )?.values ?? [];
  const metricData = getMetricData(
    values,
    startDate,
    endDate,
    step,
    metricName,
    convertMetricFunction[metricName] ?? undefined,
  );
  // The server returns the series only; the average is taken here.
  const usedNumbers = _.filter(
    metricData.map((point) => point.used),
    (value): value is number => value !== undefined,
  );
  const avgUsed = usedNumbers.length > 0 ? _.mean(usedNumbers) : undefined;
  const metricUnit = convertMetricUnit(undefined, metricName).numberUnit;

  if (metric.isStoreError) {
    return <EmptyState isCompact title={t('general.MetricStoreUnavailable')} />;
  }

  return (
    <>
      {_.isEmpty(values) ? (
        <EmptyState isCompact title={t('autoScalingRule.NoDataAvailable')} />
      ) : (
        // Fills the body below the title; the right margin keeps the last tick label inside the SVG.
        <BAIFlex
          direction="column"
          align="stretch"
          style={{ flex: 1, minHeight: 0 }}
        >
          <ResponsiveContainer>
            <LineChart
              data={metricData}
              className="session-metric-graph-recharts"
              // recharts' default 5px on the other sides; a partial margin zeroes them.
              margin={{
                top: 5,
                bottom: 5,
                left: 5,
                right: cssLengthToPx(token('--spacing-8')),
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="timestamp"
                minTickGap={cssLengthToPx(token('--spacing-5'))}
              />
              <YAxis
                domain={[0, 'dataMax']}
                tickFormatter={(value) => formatNumber(value)}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatValue={(value) =>
                      `${formatNumber(Number(value))}${metricUnit}`
                    }
                  />
                }
              />
              <Legend />
              <ReferenceLine
                y={avgUsed}
                label="Avg Used"
                stroke={'#f5222d'}
                strokeWidth={0.6}
                strokeDasharray="6 6"
              />
              <Line
                type="monotone"
                dataKey="used"
                stroke={token('--color-error')}
                strokeWidth={2}
                dot={{ r: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </BAIFlex>
      )}
    </>
  );
};

export default SessionMetricGraph;

const METRIC_LABEL = 'container_metric_name';

/**
 * The preset's query as one series per metric; `current` is the raw value the `cpu_util`
 * `/ 10` conversion above expects.
 */
export const toContainerMetricsQuery = (
  queryTemplate: string,
): string | null => {
  const filtered = addLabelMatchers(
    queryTemplate,
    'backendai_container_utilization',
    [{ key: 'value_type', value: 'current' }],
  );
  if (filtered === null) return null;
  return groupByLabels(filtered, [METRIC_LABEL]) ?? filtered;
};

const getMetricData = (
  values: ReadonlyArray<{ readonly timestamp: number; readonly value: string }>,
  start: string,
  end: string,
  step: string,
  metricName: string,
  convertValueFunction?: (value: string) => number | string,
) => {
  const timeUnits = { s: 1, m: 60, h: 3600, d: 86400 };
  const stepUnit = step.slice(-1) as keyof typeof timeUnits;
  const stepValue = parseInt(step.slice(0, -1), 10);
  const stepSeconds = stepValue * timeUnits[stepUnit];
  const byTimestamp = _.keyBy(values, (value) => value.timestamp);

  const filledData = [];
  for (let i = Number(start); i < Number(end); i += stepSeconds) {
    const existData = byTimestamp[i];
    const raw = existData
      ? convertValueFunction
        ? convertValueFunction(existData.value)
        : existData.value
      : undefined;
    filledData.push({
      timestamp: dayjs(i * 1000).format('lll'),
      used: convertMetricUnit(raw as string | undefined, metricName).number,
    });
  }

  return filledData;
};

const convertMetricUnit = (
  value: string | undefined | null,
  metricName: string | undefined | null,
) => {
  let number: number | undefined = undefined;
  let numberUnit: string | undefined = undefined;

  if (!metricName)
    return {
      number,
      numberUnit,
    };

  if (_.includes(metricName.toLowerCase(), 'util')) {
    number = Number(value ?? 0);
    numberUnit = '%';
  } else if (_.includes(metricName.toLowerCase(), 'used')) {
    number = Number(value) / 1000;
    numberUnit = 's';
  } else {
    const decimalUnitMetrics = ['io', 'net'];
    const isDecimalUnitMetric = _.some(decimalUnitMetrics, (unit) =>
      _.includes(_.toLower(metricName), unit),
    );
    number = _.toNumber(
      isDecimalUnitMetric
        ? convertToDecimalUnit(value ?? '0', 'g')?.number
        : convertToBinaryUnit(value ?? '0', 'g')?.number,
    );
    numberUnit = isDecimalUnitMetric ? 'GB' : 'GiB';
  }

  if (_.includes(_.toLower(metricName), 'net')) {
    numberUnit = 'GB/s';
  }
  number = value ? number : undefined;

  return {
    number,
    numberUnit,
  };
};
