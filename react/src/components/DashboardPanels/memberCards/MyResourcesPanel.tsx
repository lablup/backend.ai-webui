/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { MyResourcesPanelQuery } from '../../../__generated__/MyResourcesPanelQuery.graphql';
import { readPrimary } from '../panelPermission';
import type { PanelComponentProps } from '../types';
import MemberCard, { NoProjectText, mineProjectId } from './MemberCard';
import ResourceUsageStatistics from './ResourceUsageStatistics';
import { freeAsLimits, offeredSlotsOf, toUsageRows } from './memberCardData';
import { Text } from '@lablup/ui-common/Text';
import React, { useDeferredValue } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

/**
 * The viewer's used-vs-limit per slot in one resource group; the dashboard
 * card and the session page's My Resources in Resource Group both render it.
 */
export const MyResourcesInResourceGroup: React.FC<{
  projectId: string;
  resourceGroupId: string;
  fetchKey: string;
}> = ({ projectId, resourceGroupId, fetchKey }) => {
  'use memo';
  const variables = { projectId, resourceGroupId };
  const deferredVariables = useDeferredValue(variables);
  const data = useLazyLoadQuery<MyResourcesPanelQuery>(
    graphql`
      query MyResourcesPanelQuery($projectId: UUID!, $resourceGroupId: UUID!) {
        effectiveResourceLimits(
          input: { projectId: $projectId, resourceGroupId: $resourceGroupId }
        ) @catch(to: RESULT) {
          breakdown {
            user {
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
              free {
                slotName
                quantity
              }
            }
          }
        }
      }
    `,
    deferredVariables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const breakdown = readPrimary(data.effectiveResourceLimits)?.breakdown;
  const user = breakdown?.user;
  const resourceGroup = breakdown?.resourceGroup;
  return (
    <ResourceUsageStatistics
      rows={
        user
          ? toUsageRows(
              user.used,
              [
                user.assignable,
                breakdown.project?.assignable ?? [],
                freeAsLimits(resourceGroup?.free),
              ],
              {
                // A null, denied or empty read keeps CPU/RAM; `user.used` spans every group.
                slots:
                  offeredSlotsOf(resourceGroup?.capacity) ??
                  new Set(['cpu', 'mem']),
              },
            )
          : []
      }
    />
  );
};

/** The viewer's used-vs-limit per slot in the card's resource group. */
const MyResourcesPanel: React.FC<PanelComponentProps> = ({
  scope,
  vars,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const projectId = mineProjectId(scope);
  const resourceGroupId = vars.resourceGroup;
  return (
    <MemberCard
      title={t('webui.menu.MyResourcesInResourceGroup')}
      tooltip={
        <Trans i18nKey="webui.menu.MyResourcesInResourceGroupDescription" />
      }
      fetchKey={fetchKey}
      resetKeys={[projectId, resourceGroupId]}
    >
      {(key) =>
        !projectId ? (
          <NoProjectText />
        ) : !resourceGroupId ? (
          <Text type="supporting">{t('dashboard.card.NoResourceGroup')}</Text>
        ) : (
          <MyResourcesInResourceGroup
            projectId={projectId}
            resourceGroupId={resourceGroupId}
            fetchKey={key}
          />
        )
      }
    </MemberCard>
  );
};

export default MyResourcesPanel;
