/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  IngressFrontendFilter,
  IngressFrontendOrderBy,
  IngressGroupAddressListQuery,
} from '../../../__generated__/IngressGroupAddressListQuery.graphql';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import {
  BAIBadge,
  BAIFlex,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAITable,
  BAIText,
  type SemanticColor,
} from 'backend.ai-ui';
import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const STATE_COLORS: Record<string, SemanticColor> = {
  PENDING: 'info',
  APPLIED: 'success',
  FAILED: 'error',
  RELEASING: 'warning',
};

interface IngressGroupAddressListProps {
  ingressGatewayGroupId: string;
  /** Changes when the group was edited, so the states are read again. */
  fetchKey: string;
}

const IngressGroupAddressList: React.FC<IngressGroupAddressListProps> = ({
  ingressGatewayGroupId,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const page = useBAIOffsetPageStateOnSearchParam<
    IngressFrontendFilter,
    IngressFrontendOrderBy
  >({ pageSize: 10, order: '-createdAt', orderFields: ['createdAt'] });
  const deferredVariables = useDeferredValue(page.variables);
  const isFailedOnly = page.filter?.state?.equals === 'FAILED';

  const { ingressGatewayGroup } =
    useLazyLoadQuery<IngressGroupAddressListQuery>(
      graphql`
        query IngressGroupAddressListQuery(
          $id: UUID!
          $limit: Int!
          $offset: Int!
          $filter: IngressFrontendFilter
          $orderBy: [IngressFrontendOrderBy!]
        ) {
          ingressGatewayGroup(id: $id) {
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
                appName
                targetPort
                url
                state
                failureReason
              }
            }
          }
        }
      `,
      { id: ingressGatewayGroupId, ...deferredVariables },
      fetchKey
        ? { fetchKey, fetchPolicy: 'network-only' }
        : { fetchPolicy: 'store-and-network' },
    );

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex>
        <BAISegmentedControl
          aria-label={t('ingressGroup.Status')}
          value={isFailedOnly ? 'FAILED' : 'ALL'}
          onChange={(value) =>
            page.setFilter(
              value === 'FAILED' ? { state: { equals: 'FAILED' } } : null,
            )
          }
        >
          <BAISegmentedControlItem value="ALL" label={t('general.All')} />
          <BAISegmentedControlItem
            value="FAILED"
            label={t('ingressGroup.State_FAILED')}
          />
        </BAISegmentedControl>
      </BAIFlex>
      <BAITable
        rowKey="fieldId"
        scroll={{ x: 'max-content' }}
        dataSource={[...(ingressGatewayGroup?.ingressFrontends.items ?? [])]}
        columns={[
          {
            key: 'address',
            title: t('ingressGroup.Address'),
            render: (__, record) => record.url ?? t('ingressGroup.NoAddress'),
          },
          {
            key: 'target',
            title: t('ingressGroup.Target'),
            // The schema has no name of the target.
            render: (__, record) =>
              [
                record.entityType === 'session'
                  ? t('ingressGroup.Session')
                  : t('ingressGroup.Deployment'),
                record.appName ??
                  (record.targetPort
                    ? t('ingressGroup.PortNumber', { port: record.targetPort })
                    : null),
              ]
                .filter(Boolean)
                .join(', '),
          },
          {
            key: 'state',
            title: t('ingressGroup.Status'),
            render: (__, record) => (
              <BAIFlex direction="column" align="start">
                <BAIBadge
                  color={STATE_COLORS[record.state]}
                  text={t(`ingressGroup.State_${record.state}`)}
                />
                {record.failureReason ? (
                  <BAIText type="danger">{record.failureReason}</BAIText>
                ) : null}
              </BAIFlex>
            ),
          },
        ]}
        pagination={{
          ...page.tablePaginationOption,
          total: ingressGatewayGroup?.ingressFrontends.totalCount ?? 0,
          onChange: (current, pageSize) =>
            page.setTablePaginationOption({ current, pageSize }),
        }}
      />
    </BAIFlex>
  );
};

export default IngressGroupAddressList;
