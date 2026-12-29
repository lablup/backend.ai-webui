/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ResourceAllocationPanelDomainQuery } from '../../../__generated__/ResourceAllocationPanelDomainQuery.graphql';
import type { ResourceAllocationPanelQuery } from '../../../__generated__/ResourceAllocationPanelQuery.graphql';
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
import { heldQuantities, toDomainUsageRows } from './domainAllocationData';
import { Text } from '@lablup/ui-common/Text';
import { BAIFlex } from 'backend.ai-ui';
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

/** The project's limits and usage, read through the effective limits of a resource group. */
const ProjectAllocation: React.FC<{
  projectId: string;
  resourceGroupId: string;
  fetchKey: string;
}> = ({ projectId, resourceGroupId, fetchKey }) => {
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
          }
        }
      }
    `,
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  return (
    <ScopeUsage
      rows={toLimitUsageRows(
        readPrimary(data.effectiveResourceLimits)?.breakdown.project,
      )}
    />
  );
};

/**
 * The domain's policy against what its unfinished sessions hold. Needs no project: the
 * aggregate has no "not freed" condition, so the freed sums are read and subtracted.
 */
const DomainAllocation: React.FC<{ domainId: string; fetchKey: string }> = ({
  domainId,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const offeredSlots = useDashboardResourceGroups()?.offeredSlots;
  const variables = useDeferredValue({ domainId });
  const data = useLazyLoadQuery<ResourceAllocationPanelDomainQuery>(
    graphql`
      query ResourceAllocationPanelDomainQuery($domainId: UUID!) {
        domain(id: $domainId) @catch(to: RESULT) {
          resourcePolicyId
          resourcePolicy {
            defaultForUnspecified
            totalResourceSlots {
              slotName
              quantity
            }
          }
        }
        allAllocations: scopedResourceAllocationAggregates(
          scope: [{ domainId: $domainId }]
          groupBy: { slotName: {} }
          limit: 100
        ) @catch(to: RESULT) {
          error
          groups {
            key {
              slotName
            }
            reserved {
              sum
            }
            used {
              sum
            }
          }
        }
        freedAllocations: scopedResourceAllocationAggregates(
          scope: [{ domainId: $domainId }]
          filter: { freedAt: { after: "1970-01-01T00:00:00Z" } }
          groupBy: { slotName: {} }
          limit: 100
        ) @catch(to: RESULT) {
          error
          groups {
            key {
              slotName
            }
            reserved {
              sum
            }
            used {
              sum
            }
          }
        }
      }
    `,
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  // A sum that could not be read goes to the card's error state, never to zero.
  const [all, freed] = [data.allAllocations, data.freedAllocations].map(
    (result) => {
      const answer = readPrimary(result)?.[0];
      if (!answer || answer.error) {
        throw new Error(answer?.error ?? 'Resource allocation sum unreadable');
      }
      return answer.groups;
    },
  );
  const domain = readPrimary(data.domain);
  // A policy id without a policy is one the viewer may not read, not an absent limit.
  const policy = !domain
    ? undefined
    : domain.resourcePolicyId
      ? (domain.resourcePolicy ?? undefined)
      : null;
  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <ScopeUsage
        rows={toDomainUsageRows(
          heldQuantities(all, freed),
          policy,
          offeredSlots,
        )}
      />
      {policy === undefined && (
        <Text type="supporting">{t('dashboard.card.LimitUnreadable')}</Text>
      )}
    </BAIFlex>
  );
};

const Allocation: React.FC<{ scope: CardScope; fetchKey: string }> = ({
  scope,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const resourceGroupId = useDashboardResourceGroups()?.defaultResourceGroup;
  if (scope.kind === 'mine') return null;
  if (scope.kind === 'domain') {
    return <DomainAllocation domainId={scope.domainId} fetchKey={fetchKey} />;
  }
  if (!resourceGroupId) {
    return <Text type="supporting">{t('dashboard.card.NoResourceGroup')}</Text>;
  }
  return (
    <ProjectAllocation
      projectId={scope.projectId}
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
