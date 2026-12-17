/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useResourceLimitAndRemainingQuery } from '../__generated__/useResourceLimitAndRemainingQuery.graphql';
import { Image } from '../components/ImageEnvironmentSelectFormItems';
import { AUTOMATIC_DEFAULT_SHMEM } from '../components/SessionFormItems/ResourceAllocationFormItems';
import { addNumberWithUnits, convertToBinaryUnit } from '../helper';
import { useResourceSlots } from '../hooks/backendai';
import { useResourceGroupIdByName } from './useSessionResourcePresets';
import { useEffectiveLoginConfig } from './useWebUIConfig';
import * as _ from 'lodash-es';
import { graphql, useLazyLoadQuery } from 'react-relay';

const maxPerContainerRegex = /^max([A-Za-z0-9]+)PerContainer$/;

export const isMatchingMaxPerContainer = (configName: string, key: string) => {
  const match = configName.match(maxPerContainerRegex);
  if (match) {
    const configLowerCase = match[1].toLowerCase();
    const keyLowerCase = key.replaceAll(/[.-]/g, '').toLowerCase();
    // Because some accelerator names are not the same as the config name, we need to check if the config name is a substring of the accelerator name
    // cuda.shares => maxCUDASharesPerContainer
    // cuda.device => maxCUDADevicesPerContainer (Not maxCUDADevicePerContainer)
    return (
      configLowerCase === keyLowerCase || configLowerCase === keyLowerCase + 's'
    );
  }
  return false;
};
/**
 * The shmem cap in `g` from `maxShmPerContainer` (GiB); 0 or less, or a
 * non-number, sets no cap. The memory bound is the current `mem`, applied by
 * the shmem input and its validator, so a group's `mem.max` never moves the cap.
 */
export const getShmemMaxLimit = (
  maxShmPerContainer: unknown,
): string | undefined =>
  _.isFinite(maxShmPerContainer) && (maxShmPerContainer as number) > 0
    ? `${maxShmPerContainer}g`
    : undefined;

export interface MergedResourceLimits {
  accelerators: {
    [key: string]:
      | {
          min?: number;
          max?: number;
        }
      | undefined;
  };
  cpu?: {
    min?: number;
    max?: number;
  };
  mem?: {
    min?: string;
    max?: string;
  };
  shmem?: {
    min?: string;
    max?: string;
  };
}

export type ResourceSlots = {
  cpu: string;
  mem: string;
  [key: string]: string;
};

export type RemainingSlots = {
  cpu?: number;
  mem?: number;
  accelerators: {
    [key: string]: number | undefined;
  };
};

export type ResourcePreset = {
  id: string;
  name: string;
  resource_slots: ResourceSlots;
  shared_memory: string | null;
  allocatable: boolean;
};

/** Slot name to quantity; a slot with no limit is `undefined`. */
export type SlotQuantities = Record<string, number | undefined>;

export interface ScopeSlotQuantities {
  limits: SlotQuantities;
  used: SlotQuantities;
  assignable: SlotQuantities;
}

/** `effectiveResourceLimits` of the project and the resource group, by slot. */
export interface ResourceLimitInfo {
  /** Assignable resources, the minimum across the scopes. */
  assignable: SlotQuantities;
  user: ScopeSlotQuantities;
  /** `undefined` while the project resources are not visible. */
  project?: ScopeSlotQuantities;
  domain: ScopeSlotQuantities;
  /** `undefined` while the agents are hidden. */
  resourceGroup?: {
    capacity: SlotQuantities;
    used: SlotQuantities;
    free: SlotQuantities;
    maxPerNode: SlotQuantities;
  };
}

interface Props {
  currentProjectId: string;
  currentImage?: Image;
  /** Resource group name, as the launcher form keeps it. */
  currentResourceGroup?: string;
  ignorePerContainerConfig?: boolean;
  fetchKey?: string;
}

type QuantityEntry = {
  readonly slotName: string;
  readonly quantity?: string | null;
};

/** A `null` quantity is no limit. */
const toSlotQuantities = (
  entries: ReadonlyArray<QuantityEntry> | null | undefined,
): SlotQuantities =>
  _.fromPairs(
    _.map(entries ?? [], (entry) => [
      entry.slotName,
      _.isNil(entry.quantity) ? undefined : _.toNumber(entry.quantity),
    ]),
  );

/** The smallest value of the slot over the scopes that limit it. */
const minOfSlot = (
  slot: string,
  scopes: ReadonlyArray<SlotQuantities | undefined>,
): number | undefined =>
  _.min(
    _.filter(
      _.map(scopes, (scope) => scope?.[slot]),
      (value): value is number => _.isFinite(value),
    ),
  );

const toScope = (
  scope:
    | {
        readonly limits: ReadonlyArray<QuantityEntry>;
        readonly used: ReadonlyArray<QuantityEntry>;
        readonly assignable: ReadonlyArray<QuantityEntry>;
      }
    | null
    | undefined,
): ScopeSlotQuantities | undefined =>
  scope
    ? {
        limits: toSlotQuantities(scope.limits),
        used: toSlotQuantities(scope.used),
        assignable: toSlotQuantities(scope.assignable),
      }
    : undefined;

const EMPTY_SCOPE: ScopeSlotQuantities = {
  limits: {},
  used: {},
  assignable: {},
};

const toGiB = (bytes: number | undefined) =>
  bytes === undefined
    ? undefined
    : convertToBinaryUnit(bytes + '', 'g')?.number;

// determine resource limits and remaining for current resource group and current image in current project
export const useResourceLimitAndRemaining = ({
  currentImage,
  currentResourceGroup = '',
  currentProjectId,
  ignorePerContainerConfig = false,
  fetchKey,
}: Props) => {
  const loginConfig = useEffectiveLoginConfig();
  const [resourceSlots] = useResourceSlots();
  const acceleratorSlots = _.omit(resourceSlots, ['cpu', 'mem', 'shmem']);

  const resourceGroupId = useResourceGroupIdByName({
    projectId: currentProjectId,
    resourceGroupName: currentResourceGroup,
  });

  const { effectiveResourceLimits } =
    useLazyLoadQuery<useResourceLimitAndRemainingQuery>(
      graphql`
        query useResourceLimitAndRemainingQuery(
          $projectId: UUID!
          $resourceGroupId: UUID!
          $skip: Boolean!
        ) {
          effectiveResourceLimits(
            input: { projectId: $projectId, resourceGroupId: $resourceGroupId }
          ) @skip(if: $skip) @catch(to: NULL) {
            assignable {
              slotName
              quantity
            }
            breakdown {
              user {
                limits {
                  slotName
                  quantity
                }
                used {
                  slotName
                  quantity
                }
                assignable {
                  slotName
                  quantity
                }
              }
              project {
                limits {
                  slotName
                  quantity
                }
                used {
                  slotName
                  quantity
                }
                assignable {
                  slotName
                  quantity
                }
              }
              domain {
                limits {
                  slotName
                  quantity
                }
                used {
                  slotName
                  quantity
                }
                assignable {
                  slotName
                  quantity
                }
              }
              resourceGroup {
                capacity {
                  slotName
                  quantity
                }
                used {
                  slotName
                  quantity
                }
                free {
                  slotName
                  quantity
                }
                maxPerNode {
                  slotName
                  quantity
                }
              }
            }
          }
        }
      `,
      {
        projectId: currentProjectId,
        resourceGroupId: resourceGroupId ?? '',
        skip: !resourceGroupId,
      },
      { fetchPolicy: 'store-and-network', fetchKey },
    );

  const limitInfo: ResourceLimitInfo | null = effectiveResourceLimits
    ? {
        assignable: toSlotQuantities(effectiveResourceLimits.assignable),
        user: toScope(effectiveResourceLimits.breakdown.user) ?? EMPTY_SCOPE,
        project: toScope(effectiveResourceLimits.breakdown.project),
        domain:
          toScope(effectiveResourceLimits.breakdown.domain) ?? EMPTY_SCOPE,
        resourceGroup: effectiveResourceLimits.breakdown.resourceGroup
          ? {
              capacity: toSlotQuantities(
                effectiveResourceLimits.breakdown.resourceGroup.capacity,
              ),
              used: toSlotQuantities(
                effectiveResourceLimits.breakdown.resourceGroup.used,
              ),
              free: toSlotQuantities(
                effectiveResourceLimits.breakdown.resourceGroup.free,
              ),
              maxPerNode: toSlotQuantities(
                effectiveResourceLimits.breakdown.resourceGroup.maxPerNode,
              ),
            }
          : undefined,
      }
    : null;

  const currentImageMinM =
    _.find(currentImage?.resource_limits, (i) => i?.key === 'mem')?.min || '0g';

  const perContainerConfigs = _.omitBy(loginConfig, (_value, key) => {
    return !maxPerContainerRegex.test(key);
  }) as {
    [key: string]: number;
  };

  // The ceiling of a slot: the policy limits of the user, the project and the
  // domain, and, with the resource group, the largest free share of one agent.
  const limitOf = (
    slot: string,
    includeResourceGroupLimits: boolean,
  ): number | undefined =>
    minOfSlot(slot, [
      limitInfo?.user.limits,
      limitInfo?.project?.limits,
      limitInfo?.domain.limits,
      includeResourceGroupLimits
        ? limitInfo?.resourceGroup?.maxPerNode
        : undefined,
    ]);

  // Helper function to create resource limits with optional resource group limits
  const createResourceLimits = (
    includeResourceGroupLimits: boolean,
  ): MergedResourceLimits => ({
    cpu:
      resourceSlots?.cpu === undefined
        ? undefined
        : {
            min: _.max([
              _.toNumber(
                _.find(currentImage?.resource_limits, (i) => i?.key === 'cpu')
                  ?.min || '0',
              ),
            ]),
            max: _.min([
              ignorePerContainerConfig
                ? undefined
                : loginConfig.maxCPUCoresPerContainer,
              limitOf('cpu', includeResourceGroupLimits),
            ]),
          },
    mem:
      resourceSlots?.mem === undefined
        ? undefined
        : {
            // M to max of [ image's mem min, AUTOMATIC_DEFAULT_SHMEM]
            // mem(M+S) should be larger than _.max([ image's mem min, AUTOMATIC_DEFAULT_SHMEM ]) + AUTOMATIC_DEFAULT_SHMEM (rule: S can not be larger than M)
            min:
              //handled by 'b' unit
              addNumberWithUnits(
                _.max([
                  convertToBinaryUnit(currentImageMinM, '')?.number,
                  convertToBinaryUnit(AUTOMATIC_DEFAULT_SHMEM, '')?.number,
                  0,
                ]) + '',
                AUTOMATIC_DEFAULT_SHMEM,
              ),
            max: (() => {
              // handled by 'g(GiB)' unit
              const minValue = _.min([
                ignorePerContainerConfig
                  ? undefined
                  : loginConfig.maxMemoryPerContainer,
                toGiB(limitOf('mem', includeResourceGroupLimits)),
              ]);
              return minValue !== undefined ? minValue + 'g' : undefined;
            })(),
          },
    accelerators: _.reduce(
      acceleratorSlots,
      (result, _value, key) => {
        const perContainerLimit =
          _.find(perContainerConfigs, (_configValue, configName) => {
            return isMatchingMaxPerContainer(configName, key);
          }) ?? loginConfig.maxCUDADevicesPerContainer; // NOTE: Fallback to maxCUDADevicesPerContainer if no specific config found

        result[key] = {
          min: parseInt(
            _.find(
              currentImage?.resource_limits,
              (supportedAcceleratorInfo) => {
                return supportedAcceleratorInfo?.key === key;
              },
            )?.min || '0',
          ),
          max: _.min([
            ignorePerContainerConfig ? undefined : perContainerLimit || 8,
            limitOf(key, includeResourceGroupLimits),
          ]),
        };
        return result;
      },
      {} as MergedResourceLimits['accelerators'],
    ),
    shmem:
      resourceSlots?.mem === undefined
        ? undefined
        : {
            max: getShmemMaxLimit(
              ignorePerContainerConfig
                ? undefined
                : loginConfig.maxShmPerContainer,
            ),
          },
  });

  const resourceLimits = createResourceLimits(true);

  const resourceLimitsWithoutResourceGroup = createResourceLimits(false);

  // What is left to assign: the least of every scope's assignable amount and,
  // with the resource group, the free amount of the group.
  const remainingOf = (
    slot: string,
    includeScalingGroupRemaining: boolean,
  ): number | undefined =>
    minOfSlot(slot, [
      limitInfo?.user.assignable,
      limitInfo?.project?.assignable,
      limitInfo?.domain.assignable,
      limitInfo?.assignable,
      includeScalingGroupRemaining ? limitInfo?.resourceGroup?.free : undefined,
    ]);

  // Helper function to create remaining slots with optional scaling group remaining
  const createRemainingSlots = (
    includeScalingGroupRemaining: boolean,
  ): RemainingSlots => ({
    accelerators: _.reduce(
      acceleratorSlots,
      (result, _value, key) => {
        result[key] = remainingOf(key, includeScalingGroupRemaining);
        return result;
      },
      {} as RemainingSlots['accelerators'],
    ),
    cpu: remainingOf('cpu', includeScalingGroupRemaining),
    mem: remainingOf('mem', includeScalingGroupRemaining),
  });

  const remaining = createRemainingSlots(true);

  const remainingWithoutResourceGroup = createRemainingSlots(false);

  return [
    {
      resourceLimits,
      resourceLimitsWithoutResourceGroup,
      remaining,
      remainingWithoutResourceGroup,
      currentImageMinM,
      limitInfo,
    },
  ] as const;
};
