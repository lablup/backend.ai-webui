/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { MyTotalResourceStatisticsQuery } from '../../../__generated__/MyTotalResourceStatisticsQuery.graphql';
import { useCurrentResourceGroup } from '../../../hooks/useCurrentProject';
import { readPrimary } from '../panelPermission';
import ResourceUsageStatistics from './ResourceUsageStatistics';
import { offeredSlotsOf, shownSlotsOf, toUsageRows } from './memberCardData';
import React from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

/**
 * The viewer's used-vs-limit per slot in one resource group of a project; the
 * session page card and the dashboard card both render it. Without
 * `resourceGroupId` it reads the app's current resource group.
 */
export const MyTotalResourceStatistics: React.FC<{
  projectId: string;
  resourceGroupId?: string;
  fetchKey: string;
  /** A line under a slot's statistic, keyed by its resource type. */
  notesOf?: (resourceType: string) => React.ReactNode;
}> = ({ projectId, resourceGroupId, fetchKey, notesOf }) => {
  'use memo';
  const currentResourceGroup = useCurrentResourceGroup();
  const groupId = resourceGroupId ?? currentResourceGroup?.id;
  const data = useLazyLoadQuery<MyTotalResourceStatisticsQuery>(
    graphql`
      query MyTotalResourceStatisticsQuery(
        $projectId: UUID!
        $resourceGroupId: UUID!
        $skip: Boolean!
      ) {
        effectiveResourceLimits(
          input: { projectId: $projectId, resourceGroupId: $resourceGroupId }
        ) @skip(if: $skip) @catch(to: RESULT) {
          assignable {
            slotName
            quantity
          }
          breakdown {
            user {
              used {
                slotName
                quantity
              }
            }
            resourceGroup {
              capacity {
                slotName
                quantity
              }
            }
          }
        }
      }
    `,
    { projectId, resourceGroupId: groupId ?? '', skip: !groupId },
    { fetchPolicy: 'network-only', fetchKey },
  );
  const limits = readPrimary(data.effectiveResourceLimits);
  const used = limits?.breakdown.user.used ?? [];
  // Cpu and mem stay when the capacity is unknown; a slot in use is always shown.
  const slots = shownSlotsOf(
    offeredSlotsOf(limits?.breakdown.resourceGroup?.capacity),
    used,
  );

  return (
    <ResourceUsageStatistics
      notesOf={notesOf}
      rows={
        limits
          ? // The server's remaining quantity over every scope; a null quantity is unlimited.
            toUsageRows(used, [limits.assignable], { slots })
          : []
      }
    />
  );
};
