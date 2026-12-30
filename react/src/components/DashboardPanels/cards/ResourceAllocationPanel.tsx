/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ResourceAllocationPanelDomainQuery } from '../../../__generated__/ResourceAllocationPanelDomainQuery.graphql';
import type { ResourceAllocationPanelProjectQuery } from '../../../__generated__/ResourceAllocationPanelProjectQuery.graphql';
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
import { BAIRefreshFailureNotice, useIsRefreshFailed } from 'backend.ai-ui';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

/** The slots the scope's resource groups offer plus those in use, drawn like the resource group totals. */
const ScopeUsage: React.FC<{ rows: ReadonlyArray<UsageRow> }> = ({ rows }) => {
  const slots = shownSlotsOf(
    useDashboardResourceGroups()?.offeredSlots,
    rows.map((row) => ({ resourceType: row.resourceType, quantity: row.used })),
  );
  return (
    <ResourceUsageStatistics
      rows={rows.filter((row) => slots.has(row.resourceType))}
    />
  );
};

const resourceAllocationPanelProjectQuery = graphql`
  query ResourceAllocationPanelProjectQuery($projectId: UUID!) {
    projectResourceAllocationV2(projectId: $projectId) @catch(to: RESULT) {
      project {
        limits {
          resourceType
          quantity
          unlimited
        }
        used {
          resourceType
          quantity
        }
      }
    }
  }
`;

const ProjectAllocation: React.FC<{ projectId: string; fetchKey: string }> = ({
  projectId,
  fetchKey,
}) => {
  const variables = useDeferredValue({ projectId });
  const data = useLazyLoadQuery<ResourceAllocationPanelProjectQuery>(
    resourceAllocationPanelProjectQuery,
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  if (
    useIsRefreshFailed<ResourceAllocationPanelProjectQuery>(
      resourceAllocationPanelProjectQuery,
      variables,
    )
  ) {
    return <BAIRefreshFailureNotice isContentHidden />;
  }
  return (
    <ScopeUsage
      rows={toLimitUsageRows(
        readPrimary(data.projectResourceAllocationV2)?.project,
      )}
    />
  );
};

const resourceAllocationPanelDomainQuery = graphql`
  query ResourceAllocationPanelDomainQuery($domainName: String!) {
    adminDomainResourceAllocationV2(domainName: $domainName)
      @catch(to: RESULT) {
      domain {
        limits {
          resourceType
          quantity
          unlimited
        }
        used {
          resourceType
          quantity
        }
      }
    }
  }
`;

const DomainAllocation: React.FC<{ domainName: string; fetchKey: string }> = ({
  domainName,
  fetchKey,
}) => {
  const variables = useDeferredValue({ domainName });
  const data = useLazyLoadQuery<ResourceAllocationPanelDomainQuery>(
    resourceAllocationPanelDomainQuery,
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  if (
    useIsRefreshFailed<ResourceAllocationPanelDomainQuery>(
      resourceAllocationPanelDomainQuery,
      variables,
    )
  ) {
    return <BAIRefreshFailureNotice isContentHidden />;
  }
  return (
    <ScopeUsage
      rows={toLimitUsageRows(
        readPrimary(data.adminDomainResourceAllocationV2)?.domain,
      )}
    />
  );
};

const Allocation: React.FC<{ scope: CardScope; fetchKey: string }> = ({
  scope,
  fetchKey,
}) => {
  switch (scope.kind) {
    case 'mine':
      return null;
    case 'project':
      return (
        <ProjectAllocation projectId={scope.projectId} fetchKey={fetchKey} />
      );
    case 'domain':
      return (
        <DomainAllocation domainName={scope.domainName} fetchKey={fetchKey} />
      );
  }
};

/** What the sessions in the page's scope use against that scope's own limit, per slot. */
const ResourceAllocationPanel: React.FC<PanelComponentProps> = ({
  scope,
  fetchKey,
}) => {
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
