/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ResourceAllocationPanelQuery } from '../../../__generated__/ResourceAllocationPanelQuery.graphql';
import { useCurrentScope } from '../../../hooks/useCurrentProject';
import { useDashboardResourceGroups } from '../DashboardResourceGroups';
import type { CardScope } from '../cardScope';
import ResourceUsageStatistics from '../memberCards/ResourceUsageStatistics';
import {
  shownSlotsOf,
  toLimitUsageRows,
  type UsageRow,
} from '../memberCards/memberCardData';
import { readPrimary } from '../panelPermission';
import type { PanelComponentProps } from '../types';
import ScopedCard from './ScopedCard';
import { Text } from '@lablup/ui-common/Text';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

/** The slots the scope's resource groups offer plus those in use, drawn like the resource group totals. */
const ScopeUsage: React.FC<{ rows: ReadonlyArray<UsageRow> }> = ({ rows }) => {
  'use memo';
  const slots = shownSlotsOf(
    useDashboardResourceGroups()?.offeredSlots,
    rows.map((row) => ({ slotName: row.resourceType, quantity: row.used })),
  );
  return (
    <ResourceUsageStatistics
      rows={rows.filter((row) => slots.has(row.resourceType))}
    />
  );
};

/**
 * The limits and the usage of the project or the domain, read through the effective limits of
 * a project and a resource group (the limits of every scope come with it).
 */
const ScopeAllocation: React.FC<{
  scope: Exclude<CardScope, { kind: 'mine' }>;
  projectId: string;
  resourceGroupId: string;
  fetchKey: string;
}> = ({ scope, projectId, resourceGroupId, fetchKey }) => {
  'use memo';
  const variables = useDeferredValue({ projectId, resourceGroupId });
  const data = useLazyLoadQuery<ResourceAllocationPanelQuery>(
    graphql`
      query ResourceAllocationPanelQuery(
        $projectId: UUID!
        $resourceGroupId: UUID!
      ) {
        effectiveResourceLimits(
          input: { projectId: $projectId, resourceGroupId: $resourceGroupId }
        ) @catch(to: RESULT) {
          breakdown {
            project {
              limits {
                slotName
                quantity
              }
              used {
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
            }
          }
        }
      }
    `,
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const breakdown = readPrimary(data.effectiveResourceLimits)?.breakdown;
  return (
    <ScopeUsage
      rows={toLimitUsageRows(
        scope.kind === 'project' ? breakdown?.project : breakdown?.domain,
      )}
    />
  );
};

const Allocation: React.FC<{ scope: CardScope; fetchKey: string }> = ({
  scope,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const resourceGroupId = useDashboardResourceGroups()?.defaultResourceGroup;
  // The domain card has no project of its own: the header's project carries the domain's limits too.
  const { projectId: headerProjectId } = useCurrentScope();
  if (scope.kind === 'mine') return null;
  const projectId =
    scope.kind === 'project' ? scope.projectId : headerProjectId;
  if (!projectId || !resourceGroupId) {
    return <Text type="supporting">{t('dashboard.card.NoResourceGroup')}</Text>;
  }
  return (
    <ScopeAllocation
      scope={scope}
      projectId={projectId}
      resourceGroupId={resourceGroupId}
      fetchKey={fetchKey}
    />
  );
};

/** What the sessions in the page's scope use against that scope's own limit, per slot. */
const ResourceAllocationPanel: React.FC<PanelComponentProps> = ({
  scope,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <ScopedCard
      scope={scope}
      fetchKey={fetchKey}
      heading={{
        project: {
          title: t('dashboard.card.ResourceAllocation'),
          tooltip: t('dashboard.card.ResourceAllocationTooltip'),
        },
        domain: { title: t('dashboard.card.ResourceAllocation') },
      }}
    >
      {(cardScope, key) => <Allocation scope={cardScope} fetchKey={key} />}
    </ScopedCard>
  );
};

export default ResourceAllocationPanel;
