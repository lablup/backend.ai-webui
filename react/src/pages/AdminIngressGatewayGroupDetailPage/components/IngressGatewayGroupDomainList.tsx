/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { IngressGatewayGroupDomainListNameQuery } from '../../../__generated__/IngressGatewayGroupDomainListNameQuery.graphql';
import type { IngressGatewayGroupDomainListQuery } from '../../../__generated__/IngressGatewayGroupDomainListQuery.graphql';
import type { IngressGatewayGroupDomainListUnlinkMutation } from '../../../__generated__/IngressGatewayGroupDomainListUnlinkMutation.graphql';
import { App } from '../../../app-shim';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import { useLastPageFallback } from '../../../hooks/useLastPageFallback';
import {
  BAIButton,
  BAIFlex,
  BAIPopconfirm,
  BAITable,
  useErrorMessageResolver,
  useMutationWithPromise,
} from 'backend.ai-ui';
import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

// The largest page the server gives; a table page has no more ids.
const MAX_IDS = 100;

interface IngressGatewayGroupDomainListProps {
  ingressGatewayGroupId: string;
  /** Changes when the page is read again. */
  fetchKey: string;
  /** A link was removed, so the counts changed. */
  onChangeCount: () => void;
}

const IngressGatewayGroupDomainList: React.FC<
  IngressGatewayGroupDomainListProps
> = ({ ingressGatewayGroupId, fetchKey, onChangeCount }) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const page = useBAIOffsetPageStateOnSearchParam({
    pageSize: 10,
    orderFields: [],
  });
  const deferredVariables = useDeferredValue(page.variables);
  const queryOptions = fetchKey
    ? { fetchKey, fetchPolicy: 'network-only' as const }
    : { fetchPolicy: 'store-and-network' as const };

  const { ingressGatewayGroup } =
    useLazyLoadQuery<IngressGatewayGroupDomainListQuery>(
      graphql`
        query IngressGatewayGroupDomainListQuery(
          $id: UUID!
          $limit: Int!
          $offset: Int!
        ) {
          ingressGatewayGroup(id: $id) {
            domains(limit: $limit, offset: $offset) {
              totalCount
              items {
                domainId
              }
            }
          }
        }
      `,
      {
        id: ingressGatewayGroupId,
        limit: deferredVariables.limit,
        offset: deferredVariables.offset,
      },
      queryOptions,
    );
  useLastPageFallback({
    current: page.tablePaginationOption.current,
    pageSize: page.tablePaginationOption.pageSize,
    totalCount: ingressGatewayGroup?.domains.totalCount ?? 0,
    isStale:
      !ingressGatewayGroup ||
      deferredVariables.offset !== page.variables.offset ||
      deferredVariables.limit !== page.variables.limit,
    onChangePage: (current) => page.setTablePaginationOption({ current }),
  });
  // Deferred, so the table stays while a changed page's ids are looked up.
  const domainIds = useDeferredValue(
    ingressGatewayGroup?.domains.items.map((item) => item.domainId) ?? [],
  );

  // The relation holds only ids.
  const { adminDomains } =
    useLazyLoadQuery<IngressGatewayGroupDomainListNameQuery>(
      graphql`
        query IngressGatewayGroupDomainListNameQuery(
          $ids: [UUID!]!
          $limit: Int!
          $skip: Boolean!
        ) {
          adminDomains(
            filter: {
              entityId: { in: $ids }
              state: { in: [READY, DELETED, PURGING] }
            }
            limit: $limit
          ) @skip(if: $skip) {
            items {
              entityId
              name
            }
          }
        }
      `,
      {
        ids: domainIds,
        limit: MAX_IDS,
        skip: domainIds.length === 0,
      },
      queryOptions,
    );
  const nameOf = (domainId: string) =>
    adminDomains?.items.find((domain) => domain.entityId === domainId)?.name ??
    domainId;

  const unlinkDomain =
    useMutationWithPromise<IngressGatewayGroupDomainListUnlinkMutation>(graphql`
      mutation IngressGatewayGroupDomainListUnlinkMutation(
        $input: DomainIngressGatewayGroupPairInput!
      ) {
        unlinkDomainIngressGatewayGroup(input: $input) {
          domainId
          ingressGatewayGroupId
        }
      }
    `);

  const unlink = async (domainId: string) => {
    try {
      await unlinkDomain({ input: { domainId, ingressGatewayGroupId } });
      message.success(t('ingressGatewayGroup.Unlinked'));
    } catch (error) {
      message.error(getErrorMessage(error));
    }
    // Also after a refusal: the pair may be gone already.
    onChangeCount();
  };

  return (
    <BAITable
      rowKey="domainId"
      scroll={{ x: 'max-content' }}
      dataSource={[...(ingressGatewayGroup?.domains.items ?? [])]}
      columns={[
        {
          key: 'domain',
          title: t('credential.Domain'),
          render: (__, record) => nameOf(record.domainId),
        },
        {
          key: 'actions',
          title: '',
          render: (__, record) => (
            <BAIFlex justify="end">
              <BAIPopconfirm
                title={t('ingressGatewayGroup.UnlinkTitle', {
                  name: nameOf(record.domainId),
                })}
                description={`${t('ingressGatewayGroup.UnlinkDescription')} ${t('ingressGatewayGroup.UnlinkDomainDescription')}`}
                okText={t('ingressGatewayGroup.Unlink')}
                cancelText={t('button.Cancel')}
                isDanger
                onConfirm={() => unlink(record.domainId)}
              >
                <BAIButton size="small">
                  {t('ingressGatewayGroup.Unlink')}
                </BAIButton>
              </BAIPopconfirm>
            </BAIFlex>
          ),
        },
      ]}
      pagination={{
        ...page.tablePaginationOption,
        total: ingressGatewayGroup?.domains.totalCount ?? 0,
        onChange: (current, pageSize) =>
          page.setTablePaginationOption({ current, pageSize }),
      }}
    />
  );
};

export default IngressGatewayGroupDomainList;
