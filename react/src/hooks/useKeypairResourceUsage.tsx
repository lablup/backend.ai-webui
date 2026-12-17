/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { convertToBinaryUnit } from '../helper';
import { useResourceSlotsDetails } from './backendai';
import {
  useCurrentProjectValue,
  useCurrentResourceGroupValue,
} from './useCurrentProject';
import { useResourceLimitAndRemaining } from './useResourceLimitAndRemaining';
import { convertToNumber } from 'backend.ai-ui';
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

const toDisplay = (key: string, raw: string | number | null | undefined) => {
  const n = convertToNumber(raw);
  if (!Number.isFinite(n)) return n;
  if (key === 'mem') {
    return convertToBinaryUnit(_.toString(raw ?? 0), 'g', 1)?.number ?? 0;
  }
  return n;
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
  const [{ limitInfo, resourceLimitsWithoutResourceGroup }] =
    useResourceLimitAndRemaining({
      currentProjectId: currentProject.id ?? '',
      currentResourceGroup: currentResourceGroup ?? undefined,
      ignorePerContainerConfig: true,
      fetchKey,
    });

  const using = limitInfo?.user.used ?? {};
  const rows: KeypairResourceUsageRow[] = _.map(
    resourceSlotsInRG ?? {},
    (slot, key) => {
      const rawLimit =
        key === 'cpu'
          ? resourceLimitsWithoutResourceGroup.cpu?.max
          : key === 'mem'
            ? resourceLimitsWithoutResourceGroup.mem?.max
            : resourceLimitsWithoutResourceGroup.accelerators[key]?.max;
      const limit = toDisplay(key, rawLimit);
      return {
        key,
        name: slot?.human_readable_name ?? key,
        using: toDisplay(key, using[key] ?? 0),
        limit: Number.isFinite(limit) ? limit : null,
        unit: key === 'mem' ? 'GiB' : (slot?.display_unit ?? ''),
        isAccelerator: key !== 'cpu' && key !== 'mem',
      };
    },
  );
  return rows;
};
