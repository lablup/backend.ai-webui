/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useSessionResourcePresetsGroupQuery } from '../__generated__/useSessionResourcePresetsGroupQuery.graphql';
import type { useSessionResourcePresetsQuery } from '../__generated__/useSessionResourcePresetsQuery.graphql';
import * as _ from 'lodash-es';
import { graphql, useLazyLoadQuery } from 'react-relay';
import type { FetchPolicy } from 'relay-runtime';

/** A preset of `resourcePresetAvailabilities`, the way the launcher's rules read it. */
export type PresetAvailabilityV2 = {
  presetId: string;
  name: string;
  resourceSlots: ReadonlyArray<{ resourceType: string; quantity: string }>;
  /** Bytes. */
  sharedMemory: { expr: string } | null;
  /** `null` for a global preset. */
  resourceGroupName: string | null;
  available: boolean;
};

/**
 * The `entityId` of the resource group named `resourceGroupName` among the
 * groups of the project. The form keeps the group by name, the v2 inputs take
 * the UUID. `null` when the answer holds no such group, `undefined` while no
 * name is given or the project could not be read.
 * With `usableOnly`, a group must be linked to the project's domain too.
 */
export const useResourceGroupIdByName = ({
  projectId,
  resourceGroupName,
  usableOnly = false,
  fetchPolicy = 'store-or-network',
}: {
  projectId: string;
  resourceGroupName?: string | null;
  usableOnly?: boolean;
  fetchPolicy?: FetchPolicy;
}): string | null | undefined => {
  'use memo';
  const skip = !resourceGroupName || !projectId;
  const { scopedResourceGroups, project } =
    useLazyLoadQuery<useSessionResourcePresetsGroupQuery>(
      graphql`
        query useSessionResourcePresetsGroupQuery(
          $projectIds: [UUID!]!
          $projectId: UUID!
          $name: String!
          $skipLinked: Boolean!
          $skipUsable: Boolean!
        ) {
          scopedResourceGroups(
            scope: { projectIds: $projectIds }
            filter: { name: { equals: $name } }
            limit: 1
          ) @skip(if: $skipLinked) {
            items {
              entityId
            }
          }
          project(id: $projectId) @skip(if: $skipUsable) {
            usableResourceGroups(
              filter: { name: { equals: $name } }
              limit: 1
            ) {
              items {
                entityId
              }
            }
          }
        }
      `,
      {
        projectIds: [projectId],
        projectId,
        name: resourceGroupName ?? '',
        skipLinked: skip || usableOnly,
        skipUsable: skip || !usableOnly,
      },
      { fetchPolicy },
    );
  const items = usableOnly
    ? project?.usableResourceGroups?.items
    : scopedResourceGroups?.items;
  return items ? (items[0]?.entityId ?? null) : undefined;
};

/**
 * The `resourcePresetAvailabilities` presets a session can launch with in
 * `resourceGroupName` (global ones included). Pass `skip` while the resource
 * group is not known yet; it returns `[]` then.
 */
export const useSessionResourcePresets = ({
  projectId,
  resourceGroupName,
  usableOnly,
  skip,
  fetchKey,
  fetchPolicy = 'store-or-network',
}: {
  projectId: string;
  resourceGroupName?: string | null;
  usableOnly?: boolean;
  skip: boolean;
  fetchKey?: string | number;
  fetchPolicy?: FetchPolicy;
}): ReadonlyArray<PresetAvailabilityV2> => {
  'use memo';
  const resourceGroupId = useResourceGroupIdByName({
    projectId,
    resourceGroupName: skip ? undefined : resourceGroupName,
    usableOnly,
  });
  const { resourcePresetAvailabilities } =
    useLazyLoadQuery<useSessionResourcePresetsQuery>(
      graphql`
        query useSessionResourcePresetsQuery(
          $projectId: UUID!
          $resourceGroupId: UUID!
          $skip: Boolean!
        ) {
          resourcePresetAvailabilities(
            input: { projectId: $projectId, resourceGroupId: $resourceGroupId }
          ) @skip(if: $skip) {
            presets {
              # Aliased so Relay keys each row by its query path (ADR 0055):
              # the id is the preset's, shared by every resource group's answer.
              presetId: id
              name
              resourceSlots {
                slotName
                quantity
              }
              sharedMemory
              resourceGroupId
              available
            }
          }
        }
      `,
      {
        projectId,
        resourceGroupId: resourceGroupId ?? '',
        skip: skip || !resourceGroupId,
      },
      { fetchKey, fetchPolicy },
    );

  return _.map(
    resourcePresetAvailabilities?.presets ?? [],
    (preset): PresetAvailabilityV2 => ({
      presetId: preset.presetId,
      name: preset.name,
      resourceSlots: _.map(preset.resourceSlots, (slot) => ({
        resourceType: slot.slotName,
        quantity: slot.quantity,
      })),
      sharedMemory:
        preset.sharedMemory === null || preset.sharedMemory === undefined
          ? null
          : { expr: String(preset.sharedMemory) },
      resourceGroupName: preset.resourceGroupId
        ? (resourceGroupName ?? null)
        : null,
      available: preset.available,
    }),
  );
};
