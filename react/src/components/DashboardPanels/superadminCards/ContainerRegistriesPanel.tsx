/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  ContainerRegistriesPanelQuery,
  ContainerRegistriesPanelQuery$data,
} from '../../../__generated__/ContainerRegistriesPanelQuery.graphql';
import { useBAIPaginationOptionState } from '../../../hooks/reactPaginationQueryOptions';
import ScopedCard from '../cards/ScopedCard';
import { readPrimary, type CaughtValue } from '../panelPermission';
import type { PanelComponentProps } from '../types';
import { Token } from '@lablup/ui-common/Token';
import { BAIFlex, BAITable } from 'backend.ai-ui';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

type RegistryRow = NonNullable<
  CaughtValue<ContainerRegistriesPanelQuery$data['registries']>
>['items'][number];

/** The namespaces a registry row lists before "+N". */
const NAMESPACES_SHOWN = 5;

const RegistryList: React.FC<{ fetchKey: string }> = ({ fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionState({ current: 1, pageSize: 5 });
  const variables = {
    limit: baiPaginationOption.limit,
    offset: baiPaginationOption.offset,
    namespaceLimit: NAMESPACES_SHOWN,
  };
  const deferredVariables = useDeferredValue(variables);
  const data = useLazyLoadQuery<ContainerRegistriesPanelQuery>(
    graphql`
      query ContainerRegistriesPanelQuery(
        $limit: Int!
        $offset: Int!
        $namespaceLimit: Int!
      ) {
        registries: adminContainerRegistries(
          orderBy: [{ registryName: ASC }]
          limit: $limit
          offset: $offset
        ) @catch(to: RESULT) {
          totalCount
          items {
            entityId
            registryName
            url
            type
            namespaces(orderBy: [{ namespace: ASC }], limit: $namespaceLimit) {
              totalCount
              items {
                entityId
                namespace
                isGlobal
              }
            }
          }
        }
      }
    `,
    deferredVariables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const registries = readPrimary(data.registries);
  return (
    <BAITable<RegistryRow>
      size="small"
      rowKey="entityId"
      dataSource={[...(registries?.items ?? [])]}
      loading={deferredVariables !== variables}
      scroll={{ x: 'max-content' }}
      columns={[
        {
          key: 'registryName',
          title: t('registry.RegistryName'),
          render: (_value, row) => row.registryName,
        },
        {
          key: 'url',
          title: t('registry.RegistryURL'),
          render: (_value, row) => row.url,
        },
        {
          key: 'type',
          title: t('registry.Type'),
          render: (_value, row) => row.type,
        },
        {
          key: 'namespaces',
          title: t('environment.Namespace'),
          render: (_value, row) => (
            <BAIFlex gap="xxs" wrap="wrap">
              {row.namespaces.items.map((namespace) => (
                <Token key={namespace.entityId} label={namespace.namespace} />
              ))}
              {row.namespaces.totalCount > row.namespaces.items.length ? (
                <Token
                  label={`+${row.namespaces.totalCount - row.namespaces.items.length}`}
                />
              ) : null}
            </BAIFlex>
          ),
        },
      ]}
      pagination={{
        pageSize: tablePaginationOption.pageSize,
        current: tablePaginationOption.current,
        total: registries?.totalCount ?? 0,
        onChange: (current, pageSize) =>
          setTablePaginationOption({ current, pageSize }),
      }}
    />
  );
};

/** The cluster's container registries. */
const ContainerRegistriesPanel: React.FC<PanelComponentProps> = ({
  scope,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const heading = { title: t('dashboard.card.ContainerRegistries') };
  return (
    <ScopedCard
      scope={scope}
      fetchKey={fetchKey}
      heading={{ project: heading, domain: heading }}
    >
      {(_cardScope, key) => <RegistryList fetchKey={key} />}
    </ScopedCard>
  );
};

export default ContainerRegistriesPanel;
