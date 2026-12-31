/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  IngressFrontendFilter,
  IngressFrontendOrderBy,
  IngressGatewayGroupAddressListQuery,
} from '../../../__generated__/IngressGatewayGroupAddressListQuery.graphql';
import { FRONTEND_STATE_COLORS } from '../../../helper/frontendStateColors';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import { useLastPageFallback } from '../../../hooks/useLastPageFallback';
import {
  BAIBadge,
  BAIFlex,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAITable,
  BAIText,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface IngressGatewayGroupAddressListProps {
  ingressGatewayGroupId: string;
  /** Changes when the group was edited, so the states are read again. */
  fetchKey: string;
}

const IngressGatewayGroupAddressList: React.FC<
  IngressGatewayGroupAddressListProps
> = ({ ingressGatewayGroupId, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const page = useBAIOffsetPageStateOnSearchParam<
    IngressFrontendFilter,
    IngressFrontendOrderBy
  >({ pageSize: 10, order: '-createdAt', orderFields: ['createdAt'] });
  const deferredVariables = useDeferredValue(page.variables);
  const isFailedOnly = page.filter?.state?.equals === 'FAILED';

  const { ingressGatewayGroup } =
    useLazyLoadQuery<IngressGatewayGroupAddressListQuery>(
      graphql`
        query IngressGatewayGroupAddressListQuery(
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
                previousAddress {
                  ingressGatewayGroupName
                  ingressGatewayGroupPurpose
                }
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
  useLastPageFallback({
    current: page.tablePaginationOption.current,
    pageSize: page.tablePaginationOption.pageSize,
    totalCount: ingressGatewayGroup?.ingressFrontends.totalCount ?? 0,
    // The filter too: each filter has its own count.
    isStale:
      !ingressGatewayGroup || !_.isEqual(deferredVariables, page.variables),
    onChangePage: (current) => page.setTablePaginationOption({ current }),
  });

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex>
        <BAISegmentedControl
          aria-label={t('ingressGatewayGroup.Status')}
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
            label={t('ingressGatewayGroup.State_FAILED')}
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
            title: t('ingressGatewayGroup.Address'),
            render: (__, record) => (
              <BAIFlex direction="column" align="start">
                {record.url ?? t('ingressGatewayGroup.NoAddress')}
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
            // The schema has no name of the target.
            render: (__, record) =>
              [
                record.entityType === 'session'
                  ? t('ingressGatewayGroup.Session')
                  : t('ingressGatewayGroup.Deployment'),
                record.appName ??
                  (record.targetPort
                    ? t('ingressGatewayGroup.PortNumber', {
                        port: record.targetPort,
                      })
                    : null),
              ]
                .filter(Boolean)
                .join(', '),
          },
          {
            key: 'state',
            title: t('ingressGatewayGroup.Status'),
            render: (__, record) => (
              <BAIFlex direction="column" align="start">
                <BAIBadge
                  color={FRONTEND_STATE_COLORS[record.state]}
                  text={t(`ingressGatewayGroup.State_${record.state}`)}
                />
                {record.failureReason ? (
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
          total: ingressGatewayGroup?.ingressFrontends.totalCount ?? 0,
          onChange: (current, pageSize) =>
            page.setTablePaginationOption({ current, pageSize }),
        }}
      />
    </BAIFlex>
  );
};

export default IngressGatewayGroupAddressList;
