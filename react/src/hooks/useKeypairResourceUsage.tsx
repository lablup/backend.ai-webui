/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useResourceSlotsDetails } from './backendai';
import {
  useCurrentProjectValue,
  useCurrentResourceGroupValue,
} from './useCurrentProject';
import { useResourceLimitAndRemaining } from './useResourceLimitAndRemaining';
import {
  convertToNumber,
  toResourceSlotAmount,
  resourceSlotUnit,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';

export type KeypairResourceUsageRow = {
  key: string;
  name: string;
  /** Display values: memory in GiB, everything else as-is. */
  using: number;
  limit: number | null;
  unit: string;
  isAccelerator: boolean;
};

const toDisplay = (
  key: string,
  raw: string | number | null | undefined,
  slots: Parameters<typeof toResourceSlotAmount>[2],
) => {
  const n = convertToNumber(raw);
  if (!Number.isFinite(n)) return n;
  return toResourceSlotAmount(key, raw ?? 0, slots, 1);
};

/**
 * The user's resource use against its policy limit in the current resource
 * group, one row per slot the group offers. Suspends; reads the current
 * project, so keep it off project-agnostic pages.
 */
export const useKeypairResourceUsage = (fetchKey: string) => {
  'use memo';
  const currentProject = useCurrentProjectValue();
  const currentResourceGroup = useCurrentResourceGroupValue();
  const { resourceSlotsInRG } = useResourceSlotsDetails();
  const [{ limitInfo }] = useResourceLimitAndRemaining({
    currentProjectId: currentProject.id ?? '',
    currentResourceGroup: currentResourceGroup ?? undefined,
    ignorePerContainerConfig: true,
    fetchKey,
  });

  const using = limitInfo?.user.used ?? {};
  const rows: KeypairResourceUsageRow[] = _.map(
    resourceSlotsInRG ?? {},
    (slot, key) => {
      const limit = toDisplay(
        key,
        limitInfo?.user.limits[key],
        resourceSlotsInRG,
      );
      return {
        key,
        name: slot?.human_readable_name ?? key,
        using: toDisplay(key, using[key] ?? 0, resourceSlotsInRG),
        limit: Number.isFinite(limit) ? limit : null,
        unit: resourceSlotUnit(key, resourceSlotsInRG),
        isAccelerator: key !== 'cpu' && key !== 'mem',
      };
    },
  );
  return rows;
};
