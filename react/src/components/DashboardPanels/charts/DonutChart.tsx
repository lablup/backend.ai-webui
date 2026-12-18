/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DonutRow } from '../memberCards/memberCardData';
import { ChartTooltipSurface } from '@lablup/ui-common';
import { HStack } from '@lablup/ui-common/HStack';
import { Text } from '@lablup/ui-common/Text';
import { VStack } from '@lablup/ui-common/VStack';
import {
  RadialChart,
  RadialSlice,
  RadialTooltip,
  useChartColors,
} from '@lablup/ui-common/lab';
import { borderVars, colorVars } from '@lablup/ui-common/theme/tokens.stylex';
import useResizeObserver from '@react-hook/resize-observer';
import * as stylex from '@stylexjs/stylex';
import _ from 'lodash';
import { Circle } from 'lucide-react';
import React, { useRef, useState } from 'react';

// The smallest ring whose hole still reads as a donut with its total in it.
const RING_MIN = 120;
const RING_MAX = 220;
// RadialChart keeps 40px around the ring for slice labels, which this chart turns off.
const CHART_LABEL_ROOM = 40;
// Room the tooltip's hover ring and highlight still draw into.
const RING_HALO = 16;
// The legend's width before it is first measured.
const LEGEND_WIDTH_GUESS = 224;
// The `lg` gap between the ring and the legend.
const LEGEND_GAP = 24;
// Legend line heights, divider included.
const ROW_HEIGHT = 37;
const COMPACT_ROW_HEIGHT = 29;
// The hole's share of the ring's radius, for the filled and the empty ring alike.
const DONUT_INNER_RADIUS = 0.6;
// The centre total's `xl` digit advance and the margin it keeps from the ring.
const CENTRE_CHAR_WIDTH = 13;
const CENTRE_PADDING = 16;

// Layout; the ring's sizes are measured, so they enter as dynamic styles.
const layout = stylex.create({
  root: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minHeight: 0,
    minWidth: 0,
    overflow: 'hidden',
  },
  ringBox: (size: number) => ({
    flexShrink: 0,
    width: size,
    height: size,
    position: 'relative',
  }),
  chartBox: (width: number, margin: number) => ({
    flexShrink: 0,
    width,
    margin,
    position: 'relative',
  }),
  // The legend moves under the ring when the box is narrow.
  column: { flexDirection: 'column' },
  overlay: { position: 'absolute', inset: 0 },
  passThrough: { pointerEvents: 'none' },
  legend: { maxWidth: '100%', maxHeight: '100%', overflowY: 'auto' },
  legendOneColumn: { flexShrink: 0 },
  legendTwoColumns: {
    flexGrow: 0,
    flexShrink: 1,
    flexBasis: 'auto',
    minWidth: 0,
  },
  columnOne: { width: 'max-content', maxWidth: '100%' },
  columnTwo: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 },
  legendLine: (height: number) => ({
    height,
    borderBottomWidth: borderVars['--border-width'],
    borderBottomStyle: 'solid',
    borderBottomColor: colorVars['--color-border'],
  }),
  nameCell: { flexGrow: 1, minWidth: 0 },
  noShrink: { flexShrink: 0 },
});

const styles = stylex.create({
  name: { flex: 1, minWidth: 0 },
  // Long names truncate rather than widen the legend.
  nameText: { maxWidth: 200 },
  // A clickable row names its action by looking like a link.
  linkName: {
    color: 'var(--color-text-accent)',
    textDecoration: { default: 'none', ':hover': 'underline' },
  },
  number: { minWidth: '2.5em', textAlign: 'end' },
  percent: { minWidth: '3.5em', textAlign: 'end' },
  rowButton: {
    display: 'block',
    width: '100%',
    padding: 0,
    border: 'none',
    font: 'inherit',
    color: 'inherit',
    textAlign: 'start',
    cursor: 'pointer',
    backgroundColor: {
      default: 'transparent',
      ':hover': colorVars['--color-overlay-hover'],
    },
    outline: {
      default: 'none',
      ':focus-visible': `2px solid ${colorVars['--color-accent']}`,
    },
    outlineOffset: -2,
  },
});

/** One legend line: name, count and share, divided from the next like table rows. */
const LegendLine: React.FC<{
  height: number;
  isCompact?: boolean;
  children: React.ReactNode;
}> = ({ height, isCompact, children }) => {
  'use memo';
  return (
    <HStack
      align="center"
      gap={isCompact ? 2 : 5}
      wrap="nowrap"
      xstyle={layout.legendLine(height)}
    >
      {children}
    </HStack>
  );
};

interface LegendRow extends Record<string, unknown> {
  key: string;
  label: string;
  value: number;
  percent: number;
  color: string;
}

type LegendDensity = {
  rowHeight: number;
  hasHeader: boolean;
  columns: 1 | 2;
};

// Tried in order; the first that fits the height wins.
const LEGEND_DENSITIES: ReadonlyArray<LegendDensity> = [
  { rowHeight: ROW_HEIGHT, hasHeader: true, columns: 1 },
  { rowHeight: COMPACT_ROW_HEIGHT, hasHeader: true, columns: 1 },
  { rowHeight: COMPACT_ROW_HEIGHT, hasHeader: false, columns: 1 },
  { rowHeight: COMPACT_ROW_HEIGHT, hasHeader: false, columns: 2 },
];

// A two-column legend needs this much width to keep every name readable; narrower, it stays one scrolling column.
const TWO_COLUMN_MIN_WIDTH = 480;

const legendHeight = (density: LegendDensity, rowCount: number) =>
  (Math.ceil(rowCount / density.columns) + (density.hasHeader ? 1 : 0)) *
  density.rowHeight;

export interface DonutChartProps {
  rows: ReadonlyArray<DonutRow>;
  /** The chart's accessible name. */
  label: string;
  /** Legend column headers, also used in the slice tooltip. */
  columnLabels: { name: string; value: string; percent: string };
  /** The empty ring's accessible name, when every value is 0. */
  emptyText: string;
  /** The ring's centre; omitted, the rows' sum ({@link donutTotal}). */
  total?: number | string | null;
  /** Makes each legend row a button that reports its row's key. */
  onRowClick?: (key: string) => void;
  /** Draws a full pie: no hole, so no total in the centre. */
  isPie?: boolean;
}

/** The rows' sum, "-" when a row's count was denied; an explicit `total` wins. */
export const donutTotal = (
  rows: ReadonlyArray<DonutRow>,
  total?: number | string | null,
): number | string | null =>
  total !== undefined
    ? total
    : rows.some((row) => row.isUnknown)
      ? '-'
      : _.sumBy(rows, 'value');

/**
 * A donut of manager-counted values with a compact name / value / share
 * legend. It never outgrows its box: the legend fits first (tighter rows,
 * then no header row, then two columns), the ring takes the room left and is
 * dropped when that is under `RING_MIN` or its hole cannot hold the total. The legend moves under the ring when the box is narrow.
 */
const DonutChart: React.FC<DonutChartProps> = ({
  rows,
  label,
  columnLabels,
  emptyText,
  total,
  onRowClick,
  isPie = false,
}) => {
  'use memo';
  const innerRadius = isPie ? 0 : DONUT_INNER_RADIUS;
  const rootRef = useRef<HTMLElement>(null);
  const legendRef = useRef<HTMLElement>(null);
  const ringRef = useRef<HTMLElement>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [legendWidth, setLegendWidth] = useState(LEGEND_WIDTH_GUESS);
  useResizeObserver(rootRef, ({ contentRect }) => {
    setBox({ width: contentRect.width, height: contentRect.height });
  });
  // Only an unsqueezed legend reports its natural width: narrower than the room beside the ring.
  useResizeObserver(legendRef, ({ contentRect }) => {
    const root = rootRef.current;
    if (!root) return;
    const isRow = getComputedStyle(root).flexDirection === 'row';
    const ringWidth =
      isRow && ringRef.current ? ringRef.current.offsetWidth : 0;
    const room = root.clientWidth - (ringWidth ? ringWidth + LEGEND_GAP : 0);
    if (contentRect.width < room - 1) {
      setLegendWidth(Math.ceil(contentRect.width));
    } else if (ringWidth) {
      // Squeezed beside the ring: it needs more than the room, so the ring gives way.
      setLegendWidth((width) => Math.max(width, Math.ceil(room) + 1));
    }
  });

  const chartColors = useChartColors();
  const colors = chartColors.categorical(Math.max(rows.length, 1));
  const legendRows: Array<LegendRow> = rows.map((row, index) => ({
    ...row,
    color: colors[index % colors.length],
  }));
  const hasValue = rows.some((row) => row.value > 0);
  const centre = donutTotal(rows, total);

  const densities = LEGEND_DENSITIES.filter(
    (candidate) => candidate.columns === 1 || box.width >= TWO_COLUMN_MIN_WIDTH,
  );
  const density =
    densities.find(
      (candidate) => legendHeight(candidate, rows.length) <= box.height,
    ) ?? densities[densities.length - 1];
  const legendBoxHeight = legendHeight(density, rows.length);

  // The legend keeps its full width; the ring only takes the room left beside it.
  const sideBySide =
    box.width >= RING_MIN + 2 * RING_HALO + LEGEND_GAP + legendWidth;
  const ringRoom =
    (sideBySide
      ? Math.min(
          box.height,
          Math.max(
            box.width - legendWidth - LEGEND_GAP,
            RING_MIN + 2 * RING_HALO,
          ),
        )
      : Math.min(box.width, box.height - legendBoxHeight - LEGEND_GAP)) -
    2 * RING_HALO;
  const ring = _.clamp(ringRoom, RING_MIN, RING_MAX);
  // Every donut card drops the ring by the same rule: too small, or its hole cannot hold the total.
  const centreText = isPie || _.isNil(centre) ? '' : centre.toLocaleString();
  const hasRing =
    box.width > 0 &&
    ringRoom >= RING_MIN &&
    (isPie ||
      ring * DONUT_INNER_RADIUS >=
        centreText.length * CENTRE_CHAR_WIDTH + CENTRE_PADDING);
  const chartSize = ring + 2 * CHART_LABEL_ROOM;

  // Zero-value slices stay in the legend only; drawn, their separators show as a gap.
  const chartRows = legendRows.filter((row) => row.value > 0);
  const sliceColors = legendRows.flatMap((row, i) =>
    row.value > 0 ? [colors[i]] : [],
  );

  return (
    <HStack
      ref={rootRef}
      align="center"
      justify="center"
      gap={6}
      // One element in both layouts, so the size observers keep watching it.
      xstyle={[layout.root, !sideBySide && layout.column]}
    >
      {hasRing && (
        <HStack
          ref={ringRef}
          justify="center"
          align="center"
          xstyle={layout.ringBox(ring + 2 * RING_HALO)}
        >
          {hasValue ? (
            <HStack
              align="center"
              xstyle={layout.chartBox(chartSize, RING_HALO - CHART_LABEL_ROOM)}
            >
              <RadialChart
                data={chartRows}
                valueKey="value"
                labelKey="label"
                innerRadius={innerRadius}
                height={chartSize}
                label={label}
              >
                <RadialSlice colors={sliceColors} labels={false} />
                <RadialTooltip
                  highlight={false}
                  render={(datum) => (
                    <ChartTooltipSurface
                      title={datum.label}
                      items={[
                        {
                          name: columnLabels.value,
                          value: datum.value.toLocaleString(),
                          color: sliceColors[datum.index],
                        },
                        {
                          name: columnLabels.percent,
                          value: `${chartRows[datum.index]?.percent ?? 0}%`,
                        },
                      ]}
                    />
                  )}
                />
              </RadialChart>
              {/* The total sits in the hole; pointer events pass through to the slices' tooltips. */}
              <HStack
                justify="center"
                align="center"
                xstyle={[layout.overlay, layout.passThrough]}
              >
                {centreText ? (
                  <Text size="xl" weight="semibold" hasTabularNumbers>
                    {centreText}
                  </Text>
                ) : null}
              </HStack>
            </HStack>
          ) : (
            // A neutral track the filled ring's size and thickness, with the 0 in its hole.
            <HStack
              justify="center"
              align="center"
              xstyle={layout.ringBox(ring)}
            >
              <svg
                width={ring}
                height={ring}
                viewBox={`0 0 ${ring} ${ring}`}
                role="img"
                aria-label={emptyText}
                {...stylex.props(layout.overlay)}
              >
                <title>{emptyText}</title>
                <circle
                  cx={ring / 2}
                  cy={ring / 2}
                  r={(ring / 2) * ((1 + innerRadius) / 2)}
                  fill="none"
                  stroke={chartColors.structural.grid}
                  strokeWidth={(ring / 2) * (1 - innerRadius)}
                />
              </svg>
              <Text
                size="xl"
                weight="semibold"
                color="secondary"
                hasTabularNumbers
              >
                {_.isString(centre) ? centre : 0}
              </Text>
            </HStack>
          )}
        </HStack>
      )}
      <HStack
        ref={legendRef}
        align="start"
        gap={5}
        aria-label={label}
        role="group"
        // Rows the box cannot hold scroll inside the legend.
        xstyle={[
          layout.legend,
          density.columns === 2
            ? layout.legendTwoColumns
            : layout.legendOneColumn,
        ]}
      >
        {_.chunk(
          legendRows,
          Math.max(1, Math.ceil(legendRows.length / density.columns)),
        ).map((columnRows, columnIndex) => (
          <VStack
            key={columnIndex}
            align="stretch"
            // Columns size to their lines and shrink, names truncating, when the card is narrow.
            xstyle={density.columns === 2 ? layout.columnTwo : layout.columnOne}
          >
            {density.hasHeader && (
              <LegendLine
                height={density.rowHeight}
                isCompact={density.columns === 2}
              >
                <Text size="sm" weight="semibold" xstyle={styles.name}>
                  {columnLabels.name}
                </Text>
                <Text size="sm" weight="semibold" xstyle={styles.number}>
                  {columnLabels.value}
                </Text>
                <Text size="sm" weight="semibold" xstyle={styles.percent}>
                  {columnLabels.percent}
                </Text>
              </LegendLine>
            )}
            {columnRows.map((row) => {
              const line = (
                <LegendLine
                  height={density.rowHeight}
                  isCompact={density.columns === 2}
                >
                  <HStack
                    gap={2}
                    align="center"
                    wrap="nowrap"
                    xstyle={layout.nameCell}
                  >
                    {/* The swatch takes the slice's data colour, which no token carries. */}
                    <Circle
                      size={12}
                      fill={row.color}
                      color={row.color}
                      aria-hidden
                      {...stylex.props(layout.noShrink)}
                    />
                    <Text
                      maxLines={1}
                      xstyle={[styles.nameText, onRowClick && styles.linkName]}
                    >
                      {row.label}
                    </Text>
                  </HStack>
                  <Text hasTabularNumbers xstyle={styles.number}>
                    {row.value.toLocaleString()}
                  </Text>
                  <Text hasTabularNumbers xstyle={styles.percent}>
                    {`${row.percent}%`}
                  </Text>
                </LegendLine>
              );
              return onRowClick ? (
                <button
                  key={row.key}
                  type="button"
                  {...stylex.props(styles.rowButton)}
                  onClick={() => onRowClick(row.key)}
                >
                  {line}
                </button>
              ) : (
                <React.Fragment key={row.key}>{line}</React.Fragment>
              );
            })}
          </VStack>
        ))}
      </HStack>
    </HStack>
  );
};

export default DonutChart;
