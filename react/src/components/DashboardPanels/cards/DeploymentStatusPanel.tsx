/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  DeploymentOrderBy,
  DeploymentScope,
  DeploymentStatusPanelScopedQuery,
  DeploymentStatusPanelScopedQuery$data,
  ScopedDeploymentFilter,
} from '../../../__generated__/DeploymentStatusPanelScopedQuery.graphql';
import { convertToV2OrderBy } from '../../../helper';
import { useCurrentUserInfo } from '../../../hooks/backendai';
import { useBAIPaginationOptionState } from '../../../hooks/reactPaginationQueryOptions';
import type { CardScope } from '../cardScope';
import DeploymentHealthTable, {
  needsDeploymentDetails,
  type DeploymentHealthNode,
} from '../memberCards/DeploymentHealthTable';
import { readPrimary } from '../panelPermission';
import type { PanelComponentProps, PanelSettings } from '../types';
import { useResetPageOn } from '../useResetPageOn';
import ScopedCard from './ScopedCard';
import { type DeploymentOrderValue } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface PageArgs {
  limit: number;
  offset: number;
  orderBy: ReadonlyArray<DeploymentOrderBy>;
  /** Fetches what the optional detail columns read. */
  withDetails: boolean;
  fetchKey: string;
}

type DeploymentPage = {
  nodes: ReadonlyArray<DeploymentHealthNode>;
  total: number;
};

// Terminated deployments stay in the lists; only live ones are shown.
const LIVE: ScopedDeploymentFilter = { state: { notEquals: 'TERMINATED' } };

type ScopedPage = NonNullable<
  Extract<
    DeploymentStatusPanelScopedQuery$data['deployments'],
    { ok: true }
  >['value']
>;

const toPage = (page: ScopedPage | null | undefined): DeploymentPage => ({
  nodes: page?.items ?? [],
  total: page?.totalCount ?? 0,
});

/** One page of live deployments in the scope, in the given order. */
const DeploymentPageOf: React.FC<
  PageArgs & {
    scope: CardScope;
    children: (
      page: DeploymentPage & { searchScope: DeploymentScope },
    ) => React.ReactNode;
  }
> = ({ scope, children, limit, offset, orderBy, withDetails, fetchKey }) => {
  'use memo';
  const [{ uuid: userId }] = useCurrentUserInfo();
  // The viewer's own deployments in the page's project, or the project's, or the domain's.
  const searchScope =
    scope.kind === 'mine'
      ? { userIds: [userId] }
      : scope.kind === 'project'
        ? { projectIds: [scope.projectId] }
        : { domainIds: [scope.domainId] };
  const data = useLazyLoadQuery<DeploymentStatusPanelScopedQuery>(
    graphql`
      query DeploymentStatusPanelScopedQuery(
        $scope: DeploymentScope!
        $filter: ScopedDeploymentFilter!
        $limit: Int!
        $offset: Int!
        $orderBy: [DeploymentOrderBy!]
        $withDetails: Boolean!
      ) {
        deployments: scopedDeployments(
          scope: $scope
          filter: $filter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            managedBy
            desiredReplicaCount
            healthyReplicas: replicas(
              filter: { healthState: { iEquals: "healthy" } }
            ) {
              totalCount
            }
            ...BAIModelDeploymentNodesFragment
              @arguments(withDetails: $withDetails)
          }
        }
      }
    `,
    {
      scope: searchScope,
      filter:
        scope.kind === 'mine'
          ? { ...LIVE, projectId: { equals: scope.projectId } }
          : LIVE,
      limit,
      offset,
      orderBy: [...orderBy],
      withDetails,
    },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  return children({ ...toPage(readPrimary(data.deployments)), searchScope });
};

const DEFAULT_ORDER_BY: ReadonlyArray<DeploymentOrderBy> = [
  { createdAt: 'DESC' },
];

const DeploymentList: React.FC<{
  scope: CardScope;
  fetchKey: string;
  columnOverrides: PanelSettings['columnOverrides'];
  onChangeSettings?: PanelComponentProps['onChangeSettings'];
}> = ({ scope, fetchKey, columnOverrides, onChangeSettings }) => {
  'use memo';
  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionState({ current: 1, pageSize: 5 });
  useResetPageOn(scope, setTablePaginationOption);
  // The query falls back to the default order; the table shows only a chosen one,
  // so its sort cycle can reach ascending instead of snapping back to the default.
  const [order, setOrder] = useState<DeploymentOrderValue | null>(null);
  const view = {
    limit: baiPaginationOption.limit,
    offset: baiPaginationOption.offset,
    order,
    withDetails: needsDeploymentDetails(columnOverrides),
    columnOverrides,
  };
  // Deferred together, so a page or a detail column waits on the old rows instead of the skeleton.
  const deferredView = useDeferredValue(view);
  return (
    <DeploymentPageOf
      scope={scope}
      fetchKey={fetchKey}
      limit={deferredView.limit}
      offset={deferredView.offset}
      orderBy={
        convertToV2OrderBy<DeploymentOrderBy>(deferredView.order) ??
        DEFAULT_ORDER_BY
      }
      withDetails={deferredView.withDetails}
    >
      {({ nodes, total, searchScope }) => (
        <DeploymentHealthTable
          nodes={nodes}
          scope={searchScope}
          fetchKey={fetchKey}
          total={total}
          loading={
            deferredView.offset !== view.offset ||
            deferredView.order !== view.order ||
            deferredView.withDetails !== view.withDetails
          }
          order={view.order}
          onChangeOrder={(nextOrder) => {
            setOrder(nextOrder);
            setTablePaginationOption({ current: 1 });
          }}
          pagination={{
            pageSize: tablePaginationOption.pageSize,
            current: tablePaginationOption.current,
            onChange: (current, pageSize) =>
              setTablePaginationOption({ current, pageSize }),
          }}
          columnOverrides={deferredView.columnOverrides}
          onColumnOverridesChange={
            onChangeSettings
              ? (overrides) =>
                  onChangeSettings({
                    columnOverrides: _.isEmpty(overrides)
                      ? undefined
                      : overrides,
                  })
              : undefined
          }
        />
      )}
    </DeploymentPageOf>
  );
};

/** Live deployments in the page's scope with replica health, newest first until a column is sorted. */
const DeploymentStatusPanel: React.FC<PanelComponentProps> = ({
  scope,
  fetchKey,
  panel,
  onChangeSettings,
}) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <ScopedCard
      scope={scope}
      fetchKey={fetchKey}
      heading={{
        mine: { title: t('dashboard.card.MyDeployments') },
        project: { title: t('dashboard.card.DeploymentStatus') },
        domain: {
          title: t('dashboard.card.DeploymentStatus'),
          tooltip: t('dashboard.card.DomainDeploymentStatusTooltip'),
        },
      }}
    >
      {(cardScope, key) => (
        <DeploymentList
          scope={cardScope}
          fetchKey={key}
          columnOverrides={panel.settings?.columnOverrides}
          onChangeSettings={onChangeSettings}
        />
      )}
    </ScopedCard>
  );
};

export default DeploymentStatusPanel;
