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
import { useSessionLiveStat } from '../../hooks/useSessionNodeLiveStat';
import { displayMemoryUsage } from '../SessionUsageMonitor';
import { Divider } from '@lablup/ui-common/Divider';
import { Text } from '@lablup/ui-common/Text';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import * as stylex from '@stylexjs/stylex';
import type { SemanticColor } from 'backend.ai-ui';
import { BAIBadge, BAIBadgeProps, BAIFlex } from 'backend.ai-ui';
import { every, isNaN, map, omit, omitBy, toNumber } from 'lodash-es';
import React from 'react';
import { graphql, useFragment } from 'react-relay';

const styles = stylex.create({
  acceleratorDescription: {
    maxWidth: 200,
  },
});

/**
 * `occupied_slots` only counts kernel allocations the manager has not freed
 * yet, so it shrinks toward one node's worth while a session transitions.
 */
export const selectDisplaySlots = (
  status: string | null | undefined,
  occupiedSlots: string | null | undefined,
  requestedSlots: string | null | undefined,
): { [key in ResourceSlotName]?: string } => {
  const parsedOccupied = JSON.parse(occupiedSlots || '{}');
  const parsedRequested = JSON.parse(requestedSlots || '{}');
  const [preferred, fallback] = isTransitionalSessionStatus(status)
    ? [parsedRequested, parsedOccupied]
    : [parsedOccupied, parsedRequested];
  return Object.keys(preferred).length > 0 ? preferred : fallback;
};

interface OccupiedSlotViewProps {
  sessionFrgmt: SessionSlotCellFragment$key;
  type: 'cpu' | 'mem' | 'accelerator';
}
const SessionSlotCell: React.FC<OccupiedSlotViewProps> = ({
  type,
  sessionFrgmt,
}) => {
  'use memo';
  const { mergedResourceSlots } = useResourceSlotsDetails();
  const session = useFragment(
    graphql`
      fragment SessionSlotCellFragment on ComputeSessionNode {
        id
        status
        occupied_slots
        requested_slots
        tag
        ...useSessionNodeLiveStatSessionFragment
      }
    `,
    sessionFrgmt,
  );

  const { liveStat } = useSessionLiveStat(session);

  const occupiedSlots = selectDisplaySlots(
    session.status,
    session.occupied_slots,
    session.requested_slots,
  );

  if (type === 'cpu') {
    const CPUOccupiedSlot = parseFloat(occupiedSlots.cpu ?? '1');
    const CPUUtilPercent = Math.min(
      parseFloat(liveStat.cpu_util?.pct ?? '0'),
      CPUOccupiedSlot * 100,
    );

    return occupiedSlots.cpu ? (
      <UsageBadge
        percent={Math.min(CPUUtilPercent / CPUOccupiedSlot, 100)}
        text={CPUOccupiedSlot}
        tooltip={`${
          liveStat.cpu_util ? `${CPUUtilPercent.toFixed(1)}%` : '-'
        } / ${CPUOccupiedSlot * 100}%`}
      />
    ) : (
      '-'
    );
  } else if (type === 'mem') {
    const mem = occupiedSlots.mem ?? '-';
    const memOccupiedSlot = parseFloat(occupiedSlots.mem ?? '1');
    return mem === '-' ? (
      mem
    ) : (
      <UsageBadge
        percent={liveStat.mem?.pct ? parseFloat(liveStat.mem.pct) : 0}
        tooltip={displayMemoryUsage(
          liveStat.mem?.current,
          memOccupiedSlot.toString(),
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
    const occupiedAccelerators = omit(occupiedSlots, ['cpu', 'mem']);

    const filteredAccelerators = omitBy(
      occupiedAccelerators,
      (value) => toNumber(value) <= 0 || isNaN(toNumber(value)),
    );
    return every(filteredAccelerators, (value) => parseFloat(value) === 0)
      ? '-'
      : map(filteredAccelerators, (value, key) => {
          const statKey = key.split('.')[0];
          const memStat = liveStat[statKey + '_mem'];

          const percentNumber = memStat?.pct ? parseFloat(memStat.pct) : 0;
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
                percent={percentNumber}
                tooltip={
                  displayMemoryUsage(memStat?.current, memStat?.capacity) +
                  (memStat?.pct !== undefined
                    ? ` (${percentNumber.toFixed(1)} %)`
                    : '')
                }
                text={formattedValue}
              />
              <Divider orientation="vertical" />
              <Text>{mergedResourceSlots?.[key]?.display_unit}</Text>
            </BAIFlex>
          );
        });
  }
};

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
