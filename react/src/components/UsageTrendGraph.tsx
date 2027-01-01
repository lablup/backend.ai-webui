/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import './UsageTrendGraph.css';
import { ChartTooltipContent } from '@lablup/ui-common';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIFlex, BAIText } from 'backend.ai-ui';
import dayjs from 'dayjs';
import React from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface UsageTrendGraphProps {
  title: string;
  points: ReadonlyArray<{ timestamp: number; value: number }>;
  /** Unix seconds of the read's range. */
  range: { start: number; end: number };
  yDomain: [number, number | 'auto'];
  formatValue: (value: number) => string;
}

/** One usage value over time, under its title. */
const UsageTrendGraph: React.FC<UsageTrendGraphProps> = ({
  title,
  points,
  range,
  yDomain,
  formatValue,
}) => {
  'use memo';
  const { token } = useTheme();

  return (
    <BAIFlex direction="column" align="stretch" gap="xs">
      <BAIText strong>{title}</BAIText>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart
          data={points}
          className="usage-trend-chart"
          margin={{ top: 5, right: 16, bottom: 5, left: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            type="number"
            dataKey="timestamp"
            domain={[range.start, range.end]}
            tickFormatter={(value) => dayjs.unix(value).format('HH:mm')}
          />
          <YAxis width={48} domain={yDomain} tickFormatter={formatValue} />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatLabel={(value) => dayjs.unix(Number(value)).format('lll')}
                formatValue={(value) => formatValue(Number(value))}
              />
            }
          />
          <Line
            type="monotone"
            name={title}
            dataKey="value"
            stroke={token('--color-accent')}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </BAIFlex>
  );
};

export default UsageTrendGraph;
