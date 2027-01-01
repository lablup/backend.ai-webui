/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useResourceLimitAndRemainingQuery } from '../__generated__/useResourceLimitAndRemainingQuery.graphql';
import { AUTOMATIC_DEFAULT_SHMEM } from '../helper/resourceAllocationDefaults';
import { useResourceSlots } from '../hooks/backendai';
import type { Image } from '../types/image';
import { useResourceGroupIdByName } from './useSessionResourcePresets';
import { useEffectiveLoginConfig } from './useWebUIConfig';
import {
  addNumberWithUnits,
  convertToBinaryUnit,
  isBytesResourceSlot,
  toResourceSlotAmount,
  useBAIResourceSlots,
} from 'backend.ai-ui';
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
  /** Reads no limits of a group the project cannot create sessions in. */
  usableOnly?: boolean;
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
  usableOnly,
  ignorePerContainerConfig = false,
  fetchKey,
}: Props) => {
  const loginConfig = useEffectiveLoginConfig();
  const [resourceSlots] = useResourceSlots();
  const { mergedResourceSlots } = useBAIResourceSlots();
  const acceleratorSlots = _.omit(resourceSlots, ['cpu', 'mem', 'shmem']);

  // A slot quantity of the server in the unit of the form field.
  const toFormAmount = (slot: string, quantity: number | undefined) =>
    quantity === undefined
      ? undefined
      : toResourceSlotAmount(slot, quantity, mergedResourceSlots);

  const resourceGroupId = useResourceGroupIdByName({
    projectId: currentProjectId,
    resourceGroupName: currentResourceGroup,
    usableOnly,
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

  // The ceiling of a slot of one session, as the server's preset check reads it:
  // what the scopes still assign, and, with the resource group, the most one
  // agent offers.
  const limitOf = (
    slot: string,
    includeResourceGroupLimits: boolean,
  ): number | undefined =>
    minOfSlot(slot, [
      limitInfo?.assignable,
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
            // A session with 0 CPU runs unbounded, so the floor is 1.
            min: _.max([
              1,
              _.toNumber(
                _.find(currentImage?.resource_limits, (i) => i?.key === 'cpu')
                  ?.min,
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
        // A per-container device count does not cap a slot counted in bytes.
        const isBytes = isBytesResourceSlot(key, mergedResourceSlots);
        const perContainerLimit = isBytes
          ? undefined
          : (_.find(perContainerConfigs, (_configValue, configName) => {
              return isMatchingMaxPerContainer(configName, key);
            }) ?? loginConfig.maxCUDADevicesPerContainer); // NOTE: Fallback to maxCUDADevicesPerContainer if no specific config found
        const imageMin =
          _.find(currentImage?.resource_limits, (supportedAcceleratorInfo) => {
            return supportedAcceleratorInfo?.key === key;
          })?.min || '0';

        result[key] = {
          min: isBytes
            ? toResourceSlotAmount(key, imageMin, mergedResourceSlots)
            : parseInt(imageMin),
          max: _.min([
            ignorePerContainerConfig || isBytes
              ? undefined
              : perContainerLimit || 8,
            toFormAmount(key, limitOf(key, includeResourceGroupLimits)),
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
  const remainingOf = (slot: string): number | undefined =>
    minOfSlot(slot, [
      limitInfo?.user.assignable,
      limitInfo?.project?.assignable,
      limitInfo?.domain.assignable,
      limitInfo?.assignable,
      limitInfo?.resourceGroup?.free,
    ]);

  const createRemainingSlots = (): RemainingSlots => ({
    accelerators: _.reduce(
      acceleratorSlots,
      (result, _value, key) => {
        result[key] = toFormAmount(key, remainingOf(key));
        return result;
      },
      {} as RemainingSlots['accelerators'],
    ),
    cpu: remainingOf('cpu'),
    mem: remainingOf('mem'),
  });

  const remaining = createRemainingSlots();

  return [
    {
      resourceLimits,
      resourceLimitsWithoutResourceGroup,
      remaining,
      currentImageMinM,
      limitInfo,
    },
  ] as const;
};
