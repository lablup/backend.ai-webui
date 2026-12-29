/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { UsageRow } from './memberCardData';
import { Text } from '@lablup/ui-common/Text';
import {
  ResourceStatistics,
  isBytesResourceSlot,
  processMemoryValue,
  resourceSlotUnit,
  useBAIResourceSlots,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';

type SlotInfo = {
  human_readable_name?: string;
  display_unit?: string;
  number_format?: { binary?: boolean };
};
type Statistic = {
  used: { current: number; total?: number };
  free: { current: number; total?: number };
  metadata: { title: string; displayUnit: string };
};

/** A usage row in the slot's display unit; unlimited is an infinite total, unknown is none. */
export const toStatistic = (
  row: UsageRow,
  slot: SlotInfo | undefined,
): Statistic => {
  const slots = { [row.resourceType]: slot };
  const displayUnit = resourceSlotUnit(row.resourceType, slots);
  const inUnit = (value: number) =>
    isBytesResourceSlot(row.resourceType, slots)
      ? processMemoryValue(value, displayUnit)
      : value;
  const total = row.isLimitUnknown
    ? undefined
    : row.limit === null
      ? Number.POSITIVE_INFINITY
      : inUnit(row.limit);
  const used = inUnit(row.used);
  return {
    used: { current: used, total },
    free: { current: Math.max(0, (total ?? used) - used), total },
    metadata: {
      title: slot?.human_readable_name ?? row.resourceType,
      displayUnit,
    },
  };
};

/**
 * Used against the limit per slot, drawn like "Total Resources in Resource
 * Group": CPU and memory first, then the accelerators in their own row.
 */
const ResourceUsageStatistics: React.FC<{
  rows: ReadonlyArray<UsageRow>;
  /** A line under a slot's statistic, keyed by its resource type (`mem`, `cuda.device`, …). */
  notesOf?: (resourceType: string) => React.ReactNode;
}> = ({ rows, notesOf }) => {
  'use memo';
  const { t } = useTranslation();
  const { mergedResourceSlots } = useBAIResourceSlots();
  if (rows.length === 0) {
    return <Text type="supporting">{t('dashboard.card.NoAllocation')}</Text>;
  }
  const statisticOf = (row: UsageRow) =>
    toStatistic(row, mergedResourceSlots[row.resourceType]);
  const cpu = rows.find((row) => row.resourceType === 'cpu');
  const mem = rows.find((row) => row.resourceType === 'mem');
  const accelerators = rows.filter((row) => row !== cpu && row !== mem);
  // Only the lines that exist, so a card with none keeps the usual spacing.
  const notes = notesOf
    ? _.omitBy(
        {
          memory: mem ? notesOf('mem') : null,
          ..._.fromPairs(
            accelerators.map((row) => [
              row.resourceType,
              notesOf(row.resourceType),
            ]),
          ),
        },
        _.isNil,
      )
    : {};
  return (
    <ResourceStatistics
      displayType="used"
      progressMode="normal"
      notes={_.isEmpty(notes) ? undefined : notes}
      resourceData={{
        cpu: cpu ? statisticOf(cpu) : null,
        memory: mem ? statisticOf(mem) : null,
        accelerators: accelerators.map((row) => ({
          key: row.resourceType,
          ...statisticOf(row),
        })),
      }}
    />
  );
};

export default ResourceUsageStatistics;
