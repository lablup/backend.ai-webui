/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AdminIngressGatewayGroupFilter,
  AdminIngressGatewayGroupListPageQuery,
  IngressGatewayGroupOrderBy,
} from '../../__generated__/AdminIngressGatewayGroupListPageQuery.graphql';
import { buildPath } from '../../helper/pathBuilder';
import { useBAIOffsetPageStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import IngressGatewayGroupSettingModal from './components/IngressGatewayGroupSettingModal';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIButton,
  BAICard,
  BAIFetchKeyButton,
  BAIFlex,
  BAILink,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAITable,
  BAIText,
  BAITextInput,
  BAIUnmountAfterClose,
  useToggle,
} from 'backend.ai-ui';
import { PlusIcon, SearchIcon } from 'lucide-react';
import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const AdminIngressGatewayGroupListPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const [isCreateOpen, { toggle: toggleCreate }] = useToggle(false);

  const page = useBAIOffsetPageStateOnSearchParam<
    AdminIngressGatewayGroupFilter,
    IngressGatewayGroupOrderBy
  >({ pageSize: 10, order: 'name', orderFields: ['name', 'createdAt'] });
  const deferredVariables = useDeferredValue(page.variables);
  const purpose = page.filter?.purpose?.equals ?? 'ALL';
  const name = page.filter?.name?.iContains ?? '';

  const setFilter = (nextPurpose: string, nextName: string) => {
    const next: AdminIngressGatewayGroupFilter = {
      ...(nextPurpose === 'ALL'
        ? {}
        : { purpose: { equals: nextPurpose as 'PUBLIC' | 'AUTHENTICATED' } }),
      ...(nextName ? { name: { iContains: nextName } } : {}),
    };
    page.setFilter(Object.keys(next).length ? next : null);
  };

  const { adminIngressGatewayGroups } =
    useLazyLoadQuery<AdminIngressGatewayGroupListPageQuery>(
      graphql`
        query AdminIngressGatewayGroupListPageQuery(
          $limit: Int!
          $offset: Int!
          $filter: AdminIngressGatewayGroupFilter
          $orderBy: [IngressGatewayGroupOrderBy!]
        ) {
          adminIngressGatewayGroups(
            limit: $limit
            offset: $offset
            filter: $filter
            orderBy: $orderBy
          ) {
            totalCount
            items {
              id
              entityId
              name
              purpose
              network
              wildcardDomain
              isDefault
              ingressGateways {
                totalCount
              }
              ingressFrontends {
                totalCount
              }
            }
          }
        }
      `,
      deferredVariables,
      page.queryOptions,
    );

  return (
    <BAICard
      title={t('webui.menu.IngressGatewayGroups')}
      extra={
        <BAIButton type="primary" icon={<PlusIcon />} onClick={toggleCreate}>
          {t('ingressGatewayGroup.CreateIngressGatewayGroup')}
        </BAIButton>
      }
    >
      <BAIFlex direction="column" align="stretch" gap="sm">
        <BAIFlex justify="between" wrap="wrap" gap="sm">
          <BAIFlex gap="sm" wrap="wrap">
            <BAISegmentedControl
              aria-label={t('ingressGatewayGroup.Purpose')}
              value={purpose}
              onChange={(value) => setFilter(value, name)}
            >
              <BAISegmentedControlItem value="ALL" label={t('general.All')} />
              <BAISegmentedControlItem
                value="AUTHENTICATED"
                label={t('ingressGatewayGroup.Authenticated')}
              />
              <BAISegmentedControlItem
                value="PUBLIC"
                label={t('ingressGatewayGroup.Public')}
              />
            </BAISegmentedControl>
            <BAITextInput
              aria-label={t('ingressGatewayGroup.SearchByName')}
              placeholder={t('ingressGatewayGroup.SearchByName')}
              startIcon={<SearchIcon size="1em" />}
              value={name}
              onChange={(value) => setFilter(purpose, value)}
              hasClear
            />
          </BAIFlex>
          <BAIFetchKeyButton
            loading={deferredVariables !== page.variables}
            value=""
            onChange={() => page.updateFetchKey()}
          />
        </BAIFlex>
        <BAITable
          rowKey="id"
          scroll={{ x: 'max-content' }}
          dataSource={[...(adminIngressGatewayGroups?.items ?? [])]}
          order={page.order}
          onChangeOrder={page.setOrder}
          columns={[
            {
              key: 'name',
              title: t('ingressGatewayGroup.Name'),
              dataIndex: 'name',
              sorter: true,
              render: (value: string, record) => (
                <BAIFlex direction="column" align="start">
                  <BAILink
                    to={buildPath(
                      'admin',
                      `ingress-gateway-groups/${record.entityId}`,
                    )}
                  >
                    {value}
                  </BAILink>
                  {record.isDefault ? (
                    <BAIText type="secondary">
                      {t('ingressGatewayGroup.Default')}
                    </BAIText>
                  ) : null}
                </BAIFlex>
              ),
            },
            {
              key: 'purpose',
              title: t('ingressGatewayGroup.PurposeAndNetwork'),
              render: (__, record) => (
                <BAIFlex direction="column" align="start" gap="xxs">
                  <Token
                    color={record.purpose === 'PUBLIC' ? 'yellow' : 'default'}
                    label={
                      record.purpose === 'PUBLIC'
                        ? t('ingressGatewayGroup.Public')
                        : t('ingressGatewayGroup.Authenticated')
                    }
                  />
                  <BAIText type="secondary">
                    {record.network === 'INTERNAL'
                      ? t('ingressGatewayGroup.Internal')
                      : t('ingressGatewayGroup.External')}
                  </BAIText>
                </BAIFlex>
              ),
            },
            {
              key: 'domain',
              title: t('ingressGatewayGroup.Domain'),
              render: (__, record) =>
                record.wildcardDomain ? (
                  `*.${record.wildcardDomain}`
                ) : (
                  <BAIFlex direction="column" align="start">
                    <BAIText>{t('ingressGatewayGroup.NotSet')}</BAIText>
                    <BAIText type="danger">
                      {t('ingressGatewayGroup.CannotMakeAddress')}
                    </BAIText>
                  </BAIFlex>
                ),
            },
            {
              key: 'ingressGateways',
              title: t('ingressGatewayGroup.IngressGateways'),
              align: 'right' as const,
              render: (__, record) => (
                <BAIFlex direction="column" align="end">
                  <BAIText>{record.ingressGateways.totalCount}</BAIText>
                  {record.ingressGateways.totalCount === 0 ? (
                    <BAIText type="danger">
                      {t('ingressGatewayGroup.RegistrationRequired')}
                    </BAIText>
                  ) : null}
                </BAIFlex>
              ),
            },
            {
              key: 'addresses',
              title: t('ingressGatewayGroup.Addresses'),
              align: 'right' as const,
              render: (__, record) => record.ingressFrontends.totalCount,
            },
          ]}
          pagination={{
            ...page.tablePaginationOption,
            total: adminIngressGatewayGroups?.totalCount ?? 0,
            onChange: (current, pageSize) =>
              page.setTablePaginationOption({ current, pageSize }),
          }}
        />
      </BAIFlex>
      <BAIUnmountAfterClose>
        <IngressGatewayGroupSettingModal
          open={isCreateOpen}
          onRequestClose={(success) => {
            toggleCreate();
            if (success) page.updateFetchKey();
          }}
        />
      </BAIUnmountAfterClose>
    </BAICard>
  );
};

export default AdminIngressGatewayGroupListPage;
