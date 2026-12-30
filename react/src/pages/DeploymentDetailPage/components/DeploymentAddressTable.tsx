/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  DeploymentAddressTableQuery,
  IngressFrontendOrderBy,
} from '../../../__generated__/DeploymentAddressTableQuery.graphql';
import type { BAIOffsetPageState } from '../../../hooks/reactPaginationQueryOptions';
import { useLastPageFallback } from '../../../hooks/useLastPageFallback';
import { useProjectPath } from '../../../hooks/useRouteScope';
import { FRONTEND_STATE_COLORS } from '../../AdminIngressGatewayGroupDetailPage/helper/frontendStateColors';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIBadge,
  BAIFlex,
  BAILink,
  BAITable,
  BAIText,
  useInterval,
} from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

// Poll interval (ms) while the worker has yet to write or remove an address.
const SETTLING_POLL_INTERVAL = 5000;

export const deploymentAddressTableQuery = graphql`
  query DeploymentAddressTableQuery(
    $deploymentId: UUID!
    $limit: Int!
    $offset: Int!
    $orderBy: [IngressFrontendOrderBy!]
  ) {
    deployment(id: $deploymentId) {
      ingressFrontends(limit: $limit, offset: $offset, orderBy: $orderBy) {
        totalCount
        items {
          fieldId
          targetPort
          ingressGatewayGroupName
          ingressGatewayGroupPurpose
          url
          state
          failureReason
          ingress {
            accessTokens(limit: 1) {
              totalCount
            }
          }
        }
      }
      # The same record as the count of the tab.
      all: ingressFrontends {
        totalCount
      }
      settling: ingressFrontends(
        filter: { state: { in: [PENDING, RELEASING] } }
      ) {
        totalCount
      }
    }
  }
`;

interface DeploymentAddressTableProps {
  variables: DeploymentAddressTableQuery['variables'];
  /** The project of the deployment, `null` when it cannot be read. */
  projectName?: string | null;
  page: BAIOffsetPageState<Record<string, never>, IngressFrontendOrderBy>;
  /** The variables on screen are behind the ones asked for. */
  isLoading: boolean;
  /** The last read failed. */
  needsRead: boolean;
  onReread: () => void;
}

const DeploymentAddressTable: React.FC<DeploymentAddressTableProps> = ({
  variables,
  projectName,
  page,
  isLoading,
  needsRead,
  onReread,
}) => {
  'use memo';
  const { t } = useTranslation();
  const buildProjectPath = useProjectPath();

  const { deployment } = useLazyLoadQuery<DeploymentAddressTableQuery>(
    deploymentAddressTableQuery,
    variables,
    { fetchPolicy: 'store-and-network' },
  );
  useLastPageFallback({
    current: page.tablePaginationOption.current,
    pageSize: page.tablePaginationOption.pageSize,
    totalCount: deployment?.ingressFrontends.totalCount ?? 0,
    isStale: !deployment || isLoading,
    onChangePage: (current) => page.setTablePaginationOption({ current }),
  });

  useInterval(
    onReread,
    needsRead || (deployment?.settling.totalCount ?? 0) > 0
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
      dataSource={[...(deployment?.ingressFrontends.items ?? [])]}
      columns={[
        {
          // The key is the order field.
          key: 'subdomain',
          title: t('ingressGatewayGroup.Address'),
          sorter: true,
          render: (__, record) => {
            const address = record.url ?? t('ingressGatewayGroup.NoAddress');
            // The detail page is in the project of the deployment only.
            return projectName ? (
              <BAILink
                to={buildProjectPath(`app-addresses/${record.fieldId}`, {
                  scope: 'project',
                  projectName,
                })}
              >
                {address}
              </BAILink>
            ) : (
              address
            );
          },
        },
        {
          key: 'targetPort',
          title: t('appAddress.TargetPort'),
          render: (__, record) =>
            record.targetPort ?? t('appAddress.FirstPortOfRevision'),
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
          key: 'accessTokens',
          title: t('appAddress.AccessTokens'),
          align: 'right',
          // A public address takes no token; `ingress` is null when unreadable.
          render: (__, record) =>
            record.ingressGatewayGroupPurpose === 'PUBLIC'
              ? '-'
              : (record.ingress?.accessTokens.totalCount ?? '-'),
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
                <BAIText type="danger">{record.failureReason}</BAIText>
              ) : null}
            </BAIFlex>
          ),
        },
      ]}
      pagination={{
        ...page.tablePaginationOption,
        total: deployment?.ingressFrontends.totalCount ?? 0,
        onChange: (current, pageSize) =>
          page.setTablePaginationOption({ current, pageSize }),
      }}
    />
  );
};

export default DeploymentAddressTable;
