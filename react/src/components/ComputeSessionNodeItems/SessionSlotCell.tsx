/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SessionSlotCellFragment$key } from '../../__generated__/SessionSlotCellFragment.graphql';
import { convertToBinaryUnit } from '../../helper';
import { isTransitionalSessionStatus } from '../../helper/sessionStatus';
import { getUnifiedSlotNameFromTag } from '../../helper/unifiedAcceleratorSlot';
import {
  UTILIZATION_ERROR_PERCENT,
  UTILIZATION_WARNING_PERCENT,
} from '../../helper/utilizationThresholds';
import {
  ResourceSlotName,
  useResourceSlotsDetails,
} from '../../hooks/backendai';
import {
  getUtilizationMetricName,
  SessionUtilizationContext,
  toCpuUtilizationPercent,
} from '../../hooks/useSessionUtilization';
import { Divider } from '@lablup/ui-common/Divider';
import { Text } from '@lablup/ui-common/Text';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import * as stylex from '@stylexjs/stylex';
import type { SemanticColor } from 'backend.ai-ui';
import { BAIBadge, BAIBadgeProps, BAIFlex } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useContext } from 'react';
import { graphql, useFragment } from 'react-relay';

const styles = stylex.create({
  acceleratorDescription: {
    maxWidth: 200,
  },
});

type SlotEntry = { readonly slotName: string; readonly quantity: string };

const toSlotMap = (
  entries: ReadonlyArray<SlotEntry>,
): { [key in ResourceSlotName]?: string } =>
  Object.fromEntries(entries.map((entry) => [entry.slotName, entry.quantity]));

/**
 * `used` only counts kernel allocations the manager has not freed yet, so it
 * shrinks toward one node's worth while a session transitions.
 */
export const selectDisplaySlots = (
  state: string | null | undefined,
  used: ReadonlyArray<SlotEntry>,
  requested: ReadonlyArray<SlotEntry>,
): { [key in ResourceSlotName]?: string } => {
  const parsedUsed = toSlotMap(used);
  const parsedRequested = toSlotMap(requested);
  const [preferred, fallback] = isTransitionalSessionStatus(state)
    ? [parsedRequested, parsedUsed]
    : [parsedUsed, parsedRequested];
  return Object.keys(preferred).length > 0 ? preferred : fallback;
};

interface OccupiedSlotViewProps {
  sessionFrgmt: SessionSlotCellFragment$key;
  type: 'cpu' | 'mem' | 'accelerator';
}
// The utilization badge reads the container metric preset of the session
// (`useSessionUtilization`, provided by `SessionNodes`) while the session is RUNNING.
const SessionSlotCell: React.FC<OccupiedSlotViewProps> = ({
  type,
  sessionFrgmt,
}) => {
  'use memo';
  const { mergedResourceSlots } = useResourceSlotsDetails();
  const session = useFragment(
    graphql`
      fragment SessionSlotCellFragment on Session {
        id
        entityId
        state
        tag
        resourceAllocation {
          requested {
            slotName
            quantity
          }
          used {
            slotName
            quantity
          }
        }
      }
    `,
    sessionFrgmt,
  );

  const occupiedSlots = selectDisplaySlots(
    session.state,
    session.resourceAllocation.used,
    session.resourceAllocation.requested,
  );

  const sessionUtilization = useContext(SessionUtilizationContext)[
    session.entityId
  ];
  // Only a RUNNING session has a utilization to show.
  const utilization: Record<string, number> =
    session.state === 'RUNNING' ? (sessionUtilization ?? {}) : {};

  if (type === 'cpu') {
    const CPUOccupiedSlot = parseFloat(occupiedSlots.cpu ?? '1');
    // `cpu_util` is the sum of the kernels in units of one core.
    const cpuCoreSum = utilization[getUtilizationMetricName('cpu')];
    return occupiedSlots.cpu ? (
      <UsageBadge
        percent={
          cpuCoreSum === undefined
            ? 0
            : toCpuUtilizationPercent(cpuCoreSum, CPUOccupiedSlot)
        }
        text={CPUOccupiedSlot}
        tooltip={`${
          cpuCoreSum === undefined
            ? '-'
            : `${Math.min(cpuCoreSum, CPUOccupiedSlot * 100).toFixed(1)}%`
        } / ${CPUOccupiedSlot * 100}%`}
      />
    ) : (
      '-'
    );
  } else if (type === 'mem') {
    const mem = occupiedSlots.mem ?? '-';
    return mem === '-' ? (
      mem
    ) : (
      <UsageBadge
        percent={utilization[getUtilizationMetricName('mem')] ?? 0}
        tooltip={formatPercentTooltip(
          utilization[getUtilizationMetricName('mem')],
        )}
        text={convertToBinaryUnit(mem, 'g', 3)?.displayValue}
      />
    );
  } else if (type === 'accelerator') {
    // Unified-memory accelerators have no separate quantity; if the session is
    // tagged as unified, show the device description instead of a usage badge.
    const unifiedSlotName = getUnifiedSlotNameFromTag(session.tag);
    if (unifiedSlotName) {
      const description =
        mergedResourceSlots?.[unifiedSlotName]?.description ?? unifiedSlotName;
      return (
        // The session table renders with `scroll={{ x: 'max-content' }}`, so
        // columns size to their content and text truncation won't trigger on
        // its own. Pin an explicit max width so a long description actually
        // truncates and surfaces the overflow tooltip (Astryx `maxLines`
        // shows a tooltip when truncated).
        <Text maxLines={1} xstyle={styles.acceleratorDescription}>
          {description}
        </Text>
      );
    }
    const occupiedAccelerators = _.omit(occupiedSlots, ['cpu', 'mem']);

    const filteredAccelerators = _.omitBy(
      occupiedAccelerators,
      (value) => _.toNumber(value) <= 0 || _.isNaN(_.toNumber(value)),
    );
    return _.every(filteredAccelerators, (value) => parseFloat(value) === 0)
      ? '-'
      : _.map(filteredAccelerators, (value, key) => {
          const roundLength =
            mergedResourceSlots?.[key]?.number_format?.round_length || 0;
          const formattedValue =
            roundLength > 0 ? parseFloat(value).toFixed(roundLength) : value;
          return (
            <BAIFlex
              direction="row"
              key={key}
              align="center"
              style={{ minWidth: 100 }}
            >
              <UsageBadge
                percent={utilization[getUtilizationMetricName(key)] ?? 0}
                tooltip={formatPercentTooltip(
                  utilization[getUtilizationMetricName(key)],
                )}
                text={formattedValue}
              />
              <Divider orientation="vertical" />
              <Text>{mergedResourceSlots?.[key]?.display_unit}</Text>
            </BAIFlex>
          );
        });
  }
};

const formatPercentTooltip = (percent: number | undefined) =>
  percent === undefined ? undefined : `${percent.toFixed(1)} %`;

const percentToSemantic = (
  percent: number,
): { color?: SemanticColor; processing?: boolean } => {
  if (!percent) return {};
  if (percent < UTILIZATION_WARNING_PERCENT) return { color: 'default' };
  if (percent < UTILIZATION_ERROR_PERCENT) return { color: 'warning' };
  return { color: 'error', processing: true };
};

interface UsageBadgeProps extends Omit<BAIBadgeProps, 'color' | 'processing'> {
  percent: number;
  /** Tooltip content (antd `TooltipProps` collapsed to its `title`). */
  tooltip?: React.ReactNode;
}
const UsageBadge: React.FC<UsageBadgeProps> = ({
  tooltip,
  percent,
  ...badgeProps
}) => {
  const { color, processing } = percentToSemantic(percent);
  return (
    // Astryx Tooltip opens an empty bubble when its content is empty.
    <Tooltip
      content={tooltip}
      placement="start"
      isEnabled={tooltip != null && tooltip !== ''}
    >
      <div>
        <BAIBadge {...badgeProps} color={color} processing={processing} />
      </div>
    </Tooltip>
  );
};

export default SessionSlotCell;
