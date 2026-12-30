/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AppAddressTableQuery,
  IngressFrontendFilter,
  IngressFrontendOrderBy,
} from '../../../__generated__/AppAddressTableQuery.graphql';
import type { AppAddressTableTargetNamesQuery } from '../../../__generated__/AppAddressTableTargetNamesQuery.graphql';
import type { BAIOffsetPageState } from '../../../hooks/reactPaginationQueryOptions';
import { useTanQuery } from '../../../hooks/reactQueryAlias';
import { useLastPageFallback } from '../../../hooks/useLastPageFallback';
import { useProjectPath } from '../../../hooks/useRouteScope';
import { FRONTEND_STATE_COLORS } from '../../AdminIngressGatewayGroupDetailPage/helper/frontendStateColors';
import { Skeleton } from '@lablup/ui-common/Skeleton';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIBadge,
  BAIFlex,
  BAILink,
  BAITable,
  BAIText,
  useInterval,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';

// Poll interval (ms) while the worker has yet to write or remove an address.
const SETTLING_POLL_INTERVAL = 5000;

export const appAddressTableQuery = graphql`
  query AppAddressTableQuery(
    $projectId: UUID!
    $limit: Int!
    $offset: Int!
    $filter: IngressFrontendFilter
    $orderBy: [IngressFrontendOrderBy!]
  ) {
    project(id: $projectId) {
      ingressFrontends(
        limit: $limit
        offset: $offset
        filter: $filter
        orderBy: $orderBy
      ) {
        totalCount
        items {
          fieldId
          entityType
          entityId
          appName
          targetPort
          ingressGatewayGroupName
          ingressGatewayGroupPurpose
          url
          state
          failureReason
        }
      }
      settling: ingressFrontends(
        filter: { state: { in: [PENDING, RELEASING] } }
      ) {
        totalCount
      }
    }
  }
`;

// Both kinds are searched in the project and among the viewer's own: a member without
// the project-wide read gets an empty page or a refusal from the first.
const targetNamesQuery = graphql`
  query AppAddressTableTargetNamesQuery(
    $projectId: UUID!
    $deploymentIds: [UUID!]!
    $deploymentLimit: Int!
    $skipDeployments: Boolean!
    $sessionIds: [UUID!]!
    $sessionLimit: Int!
    $skipSessions: Boolean!
  ) {
    project(id: $projectId) @skip(if: $skipDeployments) @catch(to: RESULT) {
      deployments(
        filter: { entityId: { in: $deploymentIds } }
        limit: $deploymentLimit
      ) {
        items {
          entityId
          name
        }
      }
    }
    myDeployments(
      filter: { entityId: { in: $deploymentIds } }
      limit: $deploymentLimit
    ) @skip(if: $skipDeployments) @catch(to: RESULT) {
      items {
        entityId
        name
      }
    }
    scopedSessions(
      scope: { projectIds: [$projectId] }
      filter: { entityId: { in: $sessionIds } }
      limit: $sessionLimit
    ) @skip(if: $skipSessions) @catch(to: RESULT) {
      items {
        entityId
        name
      }
    }
    mySessions(filter: { entityId: { in: $sessionIds } }, limit: $sessionLimit)
      @skip(if: $skipSessions)
      @catch(to: RESULT) {
      items {
        entityId
        name
      }
    }
  }
`;

interface AppAddressTableProps {
  variables: AppAddressTableQuery['variables'];
  page: BAIOffsetPageState<IngressFrontendFilter, IngressFrontendOrderBy>;
  /** The variables on screen are behind the ones asked for. */
  isLoading: boolean;
  /** The last read failed. */
  needsRead: boolean;
  onReread: () => void;
}

const AppAddressTable: React.FC<AppAddressTableProps> = ({
  variables,
  page,
  isLoading,
  needsRead,
  onReread,
}) => {
  'use memo';
  const { t } = useTranslation();
  const environment = useRelayEnvironment();
  const buildProjectPath = useProjectPath();

  const { project } = useLazyLoadQuery<AppAddressTableQuery>(
    appAddressTableQuery,
    variables,
    { fetchPolicy: 'store-and-network' },
  );
  const items = project?.ingressFrontends.items ?? [];
  const totalCount = project?.ingressFrontends.totalCount ?? 0;

  // One read names every target of the page, and the table does not wait for it.
  const idsOf = (entityType: string) =>
    _.uniq(_.map(_.filter(items, { entityType }), 'entityId'));
  const deploymentIds = idsOf('deployment');
  const sessionIds = idsOf('session');
  const { data: names, isLoading: isLoadingNames } = useTanQuery({
    queryKey: [
      'appAddressTargetNames',
      variables.projectId,
      deploymentIds,
      sessionIds,
    ],
    queryFn: async () => {
      const data = await fetchQuery<AppAddressTableTargetNamesQuery>(
        environment,
        targetNamesQuery,
        {
          projectId: variables.projectId,
          deploymentIds,
          deploymentLimit: deploymentIds.length,
          skipDeployments: !deploymentIds.length,
          sessionIds,
          sessionLimit: sessionIds.length,
          skipSessions: !sessionIds.length,
        },
        { fetchPolicy: 'network-only' },
      ).toPromise();
      const targets = [
        ...((data?.project?.ok
          ? data.project.value?.deployments.items
          : null) ?? []),
        ...((data?.myDeployments?.ok
          ? data.myDeployments.value?.items
          : null) ?? []),
        ...((data?.scopedSessions?.ok
          ? data.scopedSessions.value?.items
          : null) ?? []),
        ...((data?.mySessions?.ok ? data.mySessions.value?.items : null) ?? []),
      ];
      return Object.fromEntries(
        targets.map((target) => [target.entityId, target.name]),
      );
    },
    enabled: deploymentIds.length + sessionIds.length > 0,
  });

  useLastPageFallback({
    current: page.tablePaginationOption.current,
    pageSize: page.tablePaginationOption.pageSize,
    totalCount,
    isStale: !project || isLoading,
    onChangePage: (current) => page.setTablePaginationOption({ current }),
  });

  useInterval(
    onReread,
    needsRead || (project?.settling.totalCount ?? 0) > 0
      ? SETTLING_POLL_INTERVAL
      : null,
  );

  return (
    <BAITable
      rowKey="fieldId"
      scroll={{ x: 'max-content' }}
      loading={isLoading}
      order={page.order}
      onChangeOrder={(order) => page.setOrder(order ?? null)}
      dataSource={[...items]}
      columns={[
        {
          // The key is the order field.
          key: 'subdomain',
          title: t('ingressGatewayGroup.Address'),
          sorter: true,
          render: (__, record) => (
            <BAILink to={buildProjectPath(`app-addresses/${record.fieldId}`)}>
              {record.url ?? t('ingressGatewayGroup.NoAddress')}
            </BAILink>
          ),
        },
        {
          key: 'target',
          title: t('ingressGatewayGroup.Target'),
          render: (__, record) => (
            <BAIFlex direction="column" align="start">
              {!names?.[record.entityId] && isLoadingNames ? (
                <Skeleton width={120} height={16} />
              ) : (
                <BAIText>{names?.[record.entityId] ?? record.entityId}</BAIText>
              )}
              <BAIText type="secondary">
                {record.entityType === 'deployment'
                  ? [
                      t('ingressGatewayGroup.Deployment'),
                      record.targetPort === null
                        ? t('appAddress.FirstPortOfRevision')
                        : t('appAddress.PortNumber', {
                            port: record.targetPort,
                          }),
                    ].join(', ')
                  : _.compact([
                      t('ingressGatewayGroup.Session'),
                      record.appName,
                    ]).join(', ')}
              </BAIText>
            </BAIFlex>
          ),
        },
        {
          key: 'group',
          title: t('ingressGatewayGroup.IngressGatewayGroup'),
          render: (__, record) => record.ingressGatewayGroupName,
        },
        {
          key: 'access',
          title: t('appAddress.Access'),
          render: (__, record) => (
            <Token
              color={
                record.ingressGatewayGroupPurpose === 'PUBLIC'
                  ? 'yellow'
                  : 'default'
              }
              label={
                record.ingressGatewayGroupPurpose === 'PUBLIC'
                  ? t('ingressGatewayGroup.Public')
                  : t('ingressGatewayGroup.Authenticated')
              }
            />
          ),
        },
        {
          key: 'state',
          title: t('ingressGatewayGroup.Status'),
          sorter: true,
          render: (__, record) => (
            <BAIFlex direction="column" align="start">
              <BAIBadge
                color={FRONTEND_STATE_COLORS[record.state]}
                text={t(`ingressGatewayGroup.State_${record.state}`)}
              />
              {record.state === 'FAILED' && record.failureReason ? (
                <BAIText
                  type="danger"
                  style={{ display: 'block', whiteSpace: 'normal' }}
                >
                  {record.failureReason}
                </BAIText>
              ) : null}
            </BAIFlex>
          ),
        },
      ]}
      pagination={{
        ...page.tablePaginationOption,
        total: totalCount,
        onChange: (current, pageSize) =>
          page.setTablePaginationOption({ current, pageSize }),
      }}
    />
  );
};

export default AppAddressTable;
