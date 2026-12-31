/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  DeploymentAddressTableQuery,
  IngressFrontendOrderBy,
} from '../../../__generated__/DeploymentAddressTableQuery.graphql';
import { FRONTEND_STATE_COLORS } from '../../../helper/frontendStateColors';
import type { BAIOffsetPageState } from '../../../hooks/reactPaginationQueryOptions';
import { useLastPageFallback } from '../../../hooks/useLastPageFallback';
import { useProjectPath } from '../../../hooks/useRouteScope';
import { Pagination } from '@lablup/ui-common/Pagination';
import { Token } from '@lablup/ui-common/Token';
import { useTranslator } from '@lablup/ui-common/i18n';
import {
  BAIBadge,
  BAIFlex,
  BAILink,
  BAITable,
  BAIText,
  useInterval,
} from 'backend.ai-ui';
import { uniq } from 'lodash-es';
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
          previousAddress {
            ingressGatewayGroupName
            ingressGatewayGroupPurpose
          }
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
  const translate = useTranslator();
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

  // An address being replaced takes two lines: the open one, then the new one.
  // A releasing one is replaced no more, so it has the open one alone.
  const rows = (deployment?.ingressFrontends.items ?? []).flatMap((item) => {
    const { previousAddress } = item;
    const row = { ...item, rowKey: item.fieldId, line: 'only' };
    if (!previousAddress) return [row];
    const open = {
      ...row,
      ingressGatewayGroupName: previousAddress.ingressGatewayGroupName,
      ingressGatewayGroupPurpose: previousAddress.ingressGatewayGroupPurpose,
    };
    return item.state === 'RELEASING'
      ? [open]
      : [
          { ...open, rowKey: `${item.fieldId}:previous`, line: 'previous' },
          { ...row, line: 'new', url: null },
        ];
  });
  const totalCount = deployment?.ingressFrontends.totalCount ?? 0;
  const { current, pageSize } = page.tablePaginationOption;
  // The table would cut these rows to the page size, and drop an address.
  const isCutByTable = rows.length > pageSize && totalCount <= rows.length;

  useInterval(
    onReread,
    needsRead || (deployment?.settling.totalCount ?? 0) > 0
      ? SETTLING_POLL_INTERVAL
      : null,
  );

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAITable
        rowKey="rowKey"
        scroll={{ x: 'max-content' }}
        loading={isLoading}
        order={page.order}
        onChangeOrder={(order) => page.setOrder(order ?? null)}
        dataSource={rows}
        columns={[
          {
            // The key is the order field.
            key: 'subdomain',
            title: t('ingressGatewayGroup.Address'),
            sorter: true,
            render: (__, record) => {
              const address =
                record.line === 'new'
                  ? '-'
                  : (record.url ?? t('ingressGatewayGroup.NoAddress'));
              const note =
                record.line === 'only'
                  ? null
                  : record.line === 'new'
                    ? t('appAddress.ReplacesAddressAbove')
                    : record.state === 'FAILED'
                      ? t('appAddress.PreviousAddressKept')
                      : t('appAddress.PreviousAddressUntilApplied');
              return (
                <BAIFlex direction="column" align="start">
                  {/* The detail page is in the project of the deployment only. */}
                  {projectName && record.line !== 'new' ? (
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
                  )}
                  {note ? (
                    <BAIText
                      type="secondary"
                      style={{
                        display: 'block',
                        maxWidth: 320,
                        whiteSpace: 'normal',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {note}
                    </BAIText>
                  ) : null}
                </BAIFlex>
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
            // The count is of the ingress: one line of an address has it.
            render: (__, record) =>
              record.ingressGatewayGroupPurpose === 'PUBLIC'
                ? '-'
                : record.line === 'new' &&
                    record.previousAddress?.ingressGatewayGroupPurpose !==
                      'PUBLIC'
                  ? null
                  : (record.ingress?.accessTokens.totalCount ?? '-'),
          },
          {
            key: 'state',
            title: t('ingressGatewayGroup.Status'),
            sorter: true,
            // The server says no state of the previous address.
            render: (__, record) =>
              record.line === 'previous' ? (
                '-'
              ) : (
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
                        maxWidth: 150,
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
        pagination={
          isCutByTable
            ? false
            : {
                ...page.tablePaginationOption,
                total: totalCount,
                onChange: (current, pageSize) =>
                  page.setTablePaginationOption({ current, pageSize }),
              }
        }
      />
      {isCutByTable ? (
        <BAIFlex justify="end" gap="xs" wrap="wrap">
          {/* The text the table's own pager shows. */}
          <BAIText type="secondary">
            {translate('@astryx.pagination.count', {
              from: (current - 1) * pageSize + 1,
              to: Math.min(current * pageSize, totalCount),
              total: totalCount,
            })}
          </BAIText>
          <Pagination
            variant="pages"
            size="sm"
            label={t('ingressGatewayGroup.Addresses')}
            page={current}
            pageSize={pageSize}
            totalItems={totalCount}
            pageSizeOptions={uniq([10, 20, 50, pageSize]).sort((a, b) => a - b)}
            onChange={(current) => page.setTablePaginationOption({ current })}
            onPageSizeChange={(pageSize) =>
              page.setTablePaginationOption({ current: 1, pageSize })
            }
          />
        </BAIFlex>
      ) : null}
    </BAIFlex>
  );
};

export default DeploymentAddressTable;
