/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  SessionMetricGraphQuery,
  SessionMetricGraphQuery$data,
} from '../../../__generated__/SessionMetricGraphQuery.graphql';
import {
  convertToBinaryUnit,
  convertToDecimalUnit,
  toFixedFloorWithoutTrailingZeros,
} from '../../../helper';
import { useResourceSlotsDetails } from '../../../hooks/backendai';
import './SessionMetricGraph.css';
import { ChartTooltipContent } from '@lablup/ui-common';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIBoardItemTitle,
  BAIFlex,
  BAISkeleton,
  cssLengthToPx,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import {
  find,
  includes,
  isEmpty,
  keys,
  some,
  split,
  startCase,
  startsWith,
  toLower,
  toNumber,
  zip,
} from 'lodash-es';
import { Suspense, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';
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

type MetricData = NonNullable<
  NonNullable<SessionMetricGraphQuery$data['current_metric']>['metrics']
>;

interface PrometheusMetricGraphProps {
  queryProps: {
    startDate: string;
    endDate: string;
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
    const parts = split(metricName, '_');
    const devicePrefix =
      parts.length > 1 ? parts.slice(0, -1).join('-') : parts[0];
    return (
      find(
        keys(mergedResourceSlots),
        (slotKey) =>
          startsWith(slotKey, devicePrefix + '.') || slotKey === devicePrefix,
      ) ?? ''
    );
  }, [mergedResourceSlots, metricName]);
  const deviceDescription = mergedResourceSlots[resourceSlotKey]?.description;

  const getMetricTitle = () => {
    const [, ...rest] = split(metricName, '_');
    const restLabel = startCase(rest.join(' '));

    // TODO: Modify to use display name when display name is added to device metadata.
    // Currently, cuda and rocm have the same human_readable_name in device_metadata.
    if (deviceDescription) {
      return `${deviceDescription} ${restLabel}`;
    } else if (includes(metricName.toLowerCase(), 'io')) {
      return `${startCase(metricName.replaceAll('io', 'IO').replaceAll('_', ' '))}`;
    } else {
      return `${startCase(metricName.replaceAll('_', ' '))}`;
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

const SessionMetricGraphBody: React.FC<PrometheusMetricGraphProps> = ({
  queryProps: { startDate, endDate, metricName, userId, dayDiff },
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();

  const { capacity_metric, current_metric } =
    useLazyLoadQuery<SessionMetricGraphQuery>(
      graphql`
        query SessionMetricGraphQuery(
          $user_id: UUID!
          $capacityProps: UserUtilizationMetricQueryInput!
          $currentProps: UserUtilizationMetricQueryInput!
        ) {
          capacity_metric: user_utilization_metric(
            user_id: $user_id
            props: $capacityProps
          ) {
            user_id
            metrics {
              metric_name
              value_type
              values {
                timestamp
                value
              }
              max_value
              avg_value
            }
          }
          current_metric: user_utilization_metric(
            user_id: $user_id
            props: $currentProps
          ) {
            user_id
            metrics {
              metric_name
              value_type
              values {
                timestamp
                value
              }
              max_value
              avg_value
            }
          }
        }
      `,
      {
        user_id: userId,
        capacityProps: {
          metric_name: metricName,
          start: startDate,
          end: endDate,
          step: dayDiff < 7 ? '5m' : dayDiff < 30 ? '1h' : '1d',
          value_type: 'capacity',
        },
        currentProps: {
          metric_name: metricName,
          start: startDate,
          end: endDate,
          step: dayDiff < 7 ? '5m' : dayDiff < 30 ? '1h' : '1d',
          value_type: 'current',
        },
      },
      {
        fetchPolicy: 'store-and-network',
        fetchKey,
      },
    );

  const convertMetricFunction: Record<
    string,
    (value: string) => number | string
  > = {
    cpu_util: (value: string) => toNumber(value) / 10,
  };

  const metricData = getMetricData(
    capacity_metric?.metrics ?? [],
    current_metric?.metrics ?? [],
    startDate,
    endDate,
    dayDiff < 7 ? '5m' : dayDiff < 30 ? '1h' : '1d',
    convertMetricFunction[metricName] ?? undefined,
  );
  const metricUnit = convertMetricUnit(undefined, metricName).numberUnit;

  return (
    <>
      {isEmpty(capacity_metric?.metrics) && isEmpty(current_metric?.metrics) ? (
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
              <YAxis domain={[0, 'dataMax']} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatValue={(value) => `${value}${metricUnit}`}
                  />
                }
              />
              <Legend />
              <ReferenceLine
                y={
                  convertMetricUnit(
                    current_metric?.metrics?.[0]?.avg_value,
                    current_metric?.metrics?.[0]?.metric_name,
                  ).number
                }
                label="Avg Used"
                stroke={'#f5222d'}
                strokeWidth={0.6}
                strokeDasharray="6 6"
              />
              <Line
                type="monotone"
                dataKey="capacity"
                stroke={token('--color-success')}
                dot={{ r: 0 }}
                strokeWidth={2}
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

const getMetricData = (
  capacityMetric: MetricData,
  currentMetric: MetricData,
  start: string,
  end: string,
  step: string,
  convertValueFunction?: (value: string) => number | string,
) => {
  // orders by capacity, current
  const transformedData = zip(
    capacityMetric[0]?.values ||
      Array(currentMetric[0]?.values?.length).fill(0),
    currentMetric[0]?.values,
  ).map(([capacity, current]) => {
    return {
      timestamp: current?.timestamp,
      capacity: convertValueFunction
        ? convertValueFunction(capacity?.value)
        : capacity?.value,
      used: convertValueFunction
        ? convertValueFunction(current?.value)
        : current?.value,
    };
  });

  const timeUnits = { s: 1, m: 60, h: 3600, d: 86400 };
  const stepUnit = step.slice(-1) as keyof typeof timeUnits;
  const stepValue = parseInt(step.slice(0, -1), 10);
  const stepSeconds = stepValue * timeUnits[stepUnit];

  const filledData = [];
  for (let i = Number(start); i < Number(end); i += stepSeconds) {
    const timestamp = i;
    const existData = find(
      transformedData,
      (data) => data.timestamp === timestamp,
    );
    filledData.push({
      timestamp: dayjs(timestamp * 1000).format('lll'),
      capacity: convertMetricUnit(
        existData?.capacity,
        currentMetric[0]?.metric_name,
      ).number,
      used: convertMetricUnit(existData?.used, currentMetric[0]?.metric_name)
        .number,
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

  if (includes(metricName.toLowerCase(), 'util')) {
    number = Number(toFixedFloorWithoutTrailingZeros(value ?? 0, 1));
    numberUnit = '%';
  } else if (includes(metricName.toLowerCase(), 'used')) {
    number = Number((Number(value) / 1000).toFixed(1));
    numberUnit = 's';
  } else {
    const decimalUnitMetrics = ['io', 'net'];
    const isDecimalUnitMetric = some(decimalUnitMetrics, (unit) =>
      includes(toLower(metricName), unit),
    );
    number = toNumber(
      isDecimalUnitMetric
        ? convertToDecimalUnit(value ?? '0', 'g')?.numberFixed
        : convertToBinaryUnit(value ?? '0', 'g')?.numberFixed,
    );
    numberUnit = isDecimalUnitMetric ? 'GB' : 'GiB';
  }

  if (includes(toLower(metricName), 'net')) {
    numberUnit = 'GB/s';
  }
  number = value ? number : undefined;

  return {
    number,
    numberUnit,
  };
};
