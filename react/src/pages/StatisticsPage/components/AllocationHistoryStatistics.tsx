/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { UserStatsData, UserStatsDataKey } from '../../../hooks';
import { useThemeMode } from '../../../hooks/useThemeMode';
import useUserUsageStats from '../../../hooks/useUserUsageStats';
import { Period } from './AllocationHistory';
import './AllocationHistoryStatistics.css';
import { ChartTooltipContent } from '@lablup/ui-common';
import { Heading } from '@lablup/ui-common/Heading';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAICard,
  BAIFlex,
  BAIQuestionIconWithTooltip,
  SizeUnit,
  convertToBinaryUnit,
  convertToDecimalUnit,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from 'recharts';

type ByteUnit = 'B' | 'KiB' | 'MiB' | 'GiB' | 'TiB' | 'PiB' | 'EiB';
type DecimalUnit = 'B' | 'KB' | 'MB' | 'GB' | 'TB' | 'PB' | 'EB';

const DAY_LENGTH = 4 * 24;
const WEEK_LENGTH = DAY_LENGTH * 7;

interface GraphCardProps {
  title: string;
  tooltipText?: string;
  children: React.ReactNode;
}
// Inner card: `padding={4}` and a level-5 heading (16px) so it sits below the outer card titles.
export const GraphCard = ({ title, tooltipText, children }: GraphCardProps) => (
  <BAICard
    padding={4}
    width="100%"
    title={
      <BAIFlex gap={'xxs'} align="center">
        <Heading level={5}>{title}</Heading>
        {tooltipText ? (
          <BAIQuestionIconWithTooltip title={tooltipText} />
        ) : null}
      </BAIFlex>
    }
  >
    {children}
  </BAICard>
);

interface UsageBarChartProps {
  data: UserStatsData[];
  dataKey: UserStatsDataKey;
  period: Period;
  targetUnit: SizeUnit | 'count';
  displayUnit: ByteUnit | DecimalUnit | 'count';
  unitType: 'byte' | 'decimal' | 'count';
  height?: number;
}

const UsageBarChart: React.FC<UsageBarChartProps> = ({
  data,
  dataKey,
  period,
  targetUnit,
  displayUnit,
  unitType,
  height = 200,
}) => {
  'use memo';
  const { token } = useTheme();
  const { isDarkMode } = useThemeMode();
  const { i18n } = useTranslation();

  const formatValue = (value: number) => {
    if (unitType === 'count') {
      return value;
    }
    if (unitType === 'byte') {
      return convertToBinaryUnit(value, targetUnit as SizeUnit)?.number ?? 0;
    }
    if (unitType === 'decimal') {
      return convertToDecimalUnit(value, targetUnit as SizeUnit)?.number ?? 0;
    }
    return value;
  };

  const windowLength = period === '1D' ? DAY_LENGTH : WEEK_LENGTH;
  // 1D: tick every 3 hours (12 * 15min) labeled as "HH:mm".
  // 1W: tick every 24 hours (96 * 15min) labeled with the localized month and day.
  const tickStep = period === '1D' ? 12 : 96;

  const chartData = data
    .filter((_, i) => data.length - windowLength <= i)
    .map((d, i) => {
      const m = dayjs(d.date * 1000);
      // dayjs `MMM DD` drops the Korean day suffix ("12월 14"); Intl adds it.
      // i18n.language re-renders on a language change; the global dayjs.locale()
      // is not React state and still read "en" here.
      const monthDay = m.toDate().toLocaleDateString(i18n.language, {
        month: 'short',
        day: 'numeric',
      });
      return {
        index: i,
        axisLabel: period === '1D' ? m.format('HH:mm') : monthDay,
        tooltipLabel: `${monthDay} ${m.format('HH:mm')}`,
        value: formatValue(d[dataKey].value),
      };
    });

  const tickValues = chartData
    .filter((d) => d.index % tickStep === 0)
    .map((d) => d.index);

  return (
    <ResponsiveContainer
      width="100%"
      height={height}
      className="allocation-history-graph-card"
    >
      <BarChart
        data={chartData}
        margin={{ top: 24, right: 16, bottom: 8, left: 8 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={token('--color-border')} />
        <XAxis
          dataKey="index"
          type="number"
          domain={['dataMin', 'dataMax']}
          ticks={tickValues}
          interval={0}
          tickFormatter={(i: number) => chartData[i]?.axisLabel ?? ''}
        />
        <YAxis
          label={{
            value: displayUnit,
            position: 'top',
            offset: 12,
            fill: token('--color-text-description'),
          }}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              formatLabel={(i) => chartData[Number(i)]?.tooltipLabel ?? ''}
            />
          }
          cursor={{
            fill: isDarkMode
              ? token('--color-fill-secondary')
              : token('--color-fill-tertiary'),
          }}
        />
        <Bar
          dataKey="value"
          name={displayUnit}
          fill={token('--color-accent')}
          isAnimationActive
          animationDuration={400}
          animationEasing="ease-out"
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

interface AllocationHistoryStatisticsProps {
  period: Period;
  fetchKey?: string;
}

const AllocationHistoryStatistics: React.FC<
  AllocationHistoryStatisticsProps
> = ({ period, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const { data } = useUserUsageStats({
    fetchKey,
  });

  return (
    <BAIFlex direction="column" align="start" gap="md">
      <GraphCard title="Sessions" tooltipText={t('statistics.SessionsDesc')}>
        <UsageBarChart
          data={data}
          dataKey="num_sessions"
          period={period}
          targetUnit="count"
          displayUnit="count"
          unitType="count"
        />
      </GraphCard>
      <GraphCard title="CPU" tooltipText={t('statistics.CPUDesc')}>
        <UsageBarChart
          data={data}
          dataKey="cpu_allocated"
          period={period}
          targetUnit="count"
          displayUnit="count"
          unitType="count"
        />
      </GraphCard>
      <GraphCard title="Memory" tooltipText={t('statistics.MemoryDesc')}>
        <UsageBarChart
          data={data}
          dataKey="mem_allocated"
          period={period}
          targetUnit="g"
          displayUnit="GiB"
          unitType="byte"
        />
      </GraphCard>
      <GraphCard title="GPU" tooltipText={t('statistics.GPUDesc')}>
        <UsageBarChart
          data={data}
          dataKey="gpu_allocated"
          period={period}
          targetUnit="count"
          displayUnit="count"
          unitType="count"
        />
      </GraphCard>
    </BAIFlex>
  );
};

export default AllocationHistoryStatistics;
