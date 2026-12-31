/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AppAddressTableQuery,
  IngressFrontendFilter,
  IngressFrontendOrderBy,
} from '../../../__generated__/AppAddressTableQuery.graphql';
import { getErrorCode } from '../../../helper/forbiddenError';
import { FRONTEND_STATE_COLORS } from '../../../helper/frontendStateColors';
import type { BAIOffsetPageState } from '../../../hooks/reactPaginationQueryOptions';
import { useLastPageFallback } from '../../../hooks/useLastPageFallback';
import { useProjectPath } from '../../../hooks/useRouteScope';
import { useAppTargetNames } from '../hooks/useAppTargetNames';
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
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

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
    project(id: $projectId) @catch(to: RESULT) {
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
          previousAddress {
            ingressGatewayGroupName
            ingressGatewayGroupPurpose
          }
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
  const buildProjectPath = useProjectPath();

  const { project: result } = useLazyLoadQuery<AppAddressTableQuery>(
    appAddressTableQuery,
    variables,
    // The store may hold the error of a read again; it is not drawn first.
    { fetchPolicy: 'network-only' },
  );
  // A failed read again clears the record, so the last good one stays on screen.
  const [lastRead, setLastRead] = useState<{
    variables: AppAddressTableQuery['variables'];
    project: Extract<typeof result, { ok: true }>['value'];
  }>();
  if (result.ok) {
    const read = { variables, project: result.value };
    if (!_.isEqual(lastRead, read)) setLastRead(read);
  } else if (!_.isEqual(lastRead?.variables, variables)) {
    throw new Error(
      result.errors.map((error) => getErrorCode(error)).join(', ') ||
        'AppAddressTableQuery failed.',
    );
  }
  const project = result.ok ? result.value : lastRead?.project;
  const items = project?.ingressFrontends.items ?? [];
  const totalCount = project?.ingressFrontends.totalCount ?? 0;

  const { names, isFetchingNames } = useAppTargetNames(
    variables.projectId,
    items,
  );

  useLastPageFallback({
    current: page.tablePaginationOption.current,
    pageSize: page.tablePaginationOption.pageSize,
    totalCount,
    isStale: !project || isLoading,
    onChangePage: (current) => page.setTablePaginationOption({ current }),
  });

  useInterval(
    onReread,
    !result.ok || needsRead || (project?.settling.totalCount ?? 0) > 0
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
            <BAIFlex direction="column" align="start">
              <BAILink to={buildProjectPath(`app-addresses/${record.fieldId}`)}>
                {record.url ?? t('ingressGatewayGroup.NoAddress')}
              </BAILink>
              {record.previousAddress ? (
                <BAIText
                  type="secondary"
                  style={{
                    display: 'block',
                    maxWidth: 320,
                    whiteSpace: 'normal',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {t('appAddress.PreviousAddressOf', {
                    group: record.previousAddress.ingressGatewayGroupName,
                    access:
                      record.previousAddress.ingressGatewayGroupPurpose ===
                      'PUBLIC'
                        ? t('ingressGatewayGroup.Public')
                        : t('ingressGatewayGroup.Authenticated'),
                  })}
                </BAIText>
              ) : null}
            </BAIFlex>
          ),
        },
        {
          key: 'target',
          title: t('ingressGatewayGroup.Target'),
          render: (__, record) => (
            <BAIFlex direction="column" align="start">
              {!names?.[record.entityId] && isFetchingNames ? (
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
                  style={{
                    display: 'block',
                    maxWidth: 320,
                    whiteSpace: 'normal',
                    overflowWrap: 'anywhere',
                  }}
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
