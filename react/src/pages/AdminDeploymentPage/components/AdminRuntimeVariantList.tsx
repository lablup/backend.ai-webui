/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AdminRuntimeVariantListQuery as AdminRuntimeVariantListQueryType,
  AdminRuntimeVariantFilter,
  RuntimeVariantOrderBy,
} from '../../../__generated__/AdminRuntimeVariantListQuery.graphql';
import {
  convertFirstV2OrderByToString,
  convertToV2OrderBy,
} from '../../../helper';
import { parseModelDefinition } from '../../../helper/deploymentRevisionJson';
import { buildPath } from '../../../helper/pathBuilder';
import {
  BAIAlert,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAILink,
  BAITable,
  BAIText,
  type BAITableSettings,
} from 'backend.ai-ui';
import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  PreloadedQuery,
  usePreloadedQuery,
  UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

export const AdminRuntimeVariantListQuery = graphql`
  query AdminRuntimeVariantListQuery(
    $filter: AdminRuntimeVariantFilter
    $orderBy: [RuntimeVariantOrderBy!]
    $limit: Int
    $offset: Int
  ) {
    adminRuntimeVariants(
      filter: $filter
      orderBy: $orderBy
      limit: $limit
      offset: $offset
    ) {
      totalCount
      items {
        id
        entityId
        name
        description
        defaultModelDefinition
        presets {
          totalCount
        }
        deploymentRevisionPresets {
          totalCount
        }
      }
    }
  }
`;

/** The order of the URL, or the default when the list does not sort by it. */
export const sanitizeRuntimeVariantOrder = (order: string | null) =>
  order === '-name' ? '-name' : 'name';

interface AdminRuntimeVariantListProps {
  queryRef: PreloadedQuery<AdminRuntimeVariantListQueryType>;
  onReload: (
    variables: AdminRuntimeVariantListQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
  tableSettings: BAITableSettings;
}

const AdminRuntimeVariantList = ({
  queryRef,
  onReload,
  tableSettings,
}: AdminRuntimeVariantListProps) => {
  'use memo';
  const { t } = useTranslation();

  const filter = queryRef.variables.filter ?? undefined;
  const order = convertFirstV2OrderByToString(queryRef.variables.orderBy);
  const pageSize = queryRef.variables.limit ?? 10;
  const offset = queryRef.variables.offset ?? 0;
  const current = pageSize ? Math.floor(offset / pageSize) + 1 : 1;

  const deferredQueryRef = useDeferredValue(queryRef);
  const isRefetching = deferredQueryRef !== queryRef;

  const { adminRuntimeVariants } =
    usePreloadedQuery<AdminRuntimeVariantListQueryType>(
      AdminRuntimeVariantListQuery,
      deferredQueryRef,
    );
  const totalCount = adminRuntimeVariants?.totalCount ?? 0;

  return (
    <BAIFlex direction="column" align="stretch" gap={'sm'}>
      <BAIFlex justify="between" wrap="wrap" gap={'sm'}>
        <BAIGraphQLPropertyFilter<AdminRuntimeVariantFilter>
          filterProperties={[
            {
              key: 'name',
              propertyLabel: t('adminRuntimeVariant.Name'),
              type: 'string',
            },
          ]}
          value={filter}
          onChange={(next) => {
            onReload(
              { ...queryRef.variables, filter: next ?? undefined, offset: 0 },
              { fetchPolicy: 'network-only' },
            );
          }}
        />
        <BAIFetchKeyButton
          loading={isRefetching}
          value=""
          onChange={() =>
            onReload(queryRef.variables, { fetchPolicy: 'network-only' })
          }
        />
      </BAIFlex>
      {totalCount === 0 && !deferredQueryRef.variables.filter ? (
        <BAIAlert
          type="info"
          showIcon
          title={t('adminRuntimeVariant.EmptyTitle')}
          description={
            <BAIFlex direction="column" align="start" gap="xs">
              {t('adminRuntimeVariant.EmptyDescription')}
              <BAIText code copyable>
                manager seed apply
              </BAIText>
            </BAIFlex>
          }
        />
      ) : null}
      <BAITable
        rowKey="id"
        scroll={{ x: 'max-content' }}
        dataSource={[...(adminRuntimeVariants?.items ?? [])]}
        loading={isRefetching}
        order={order}
        tableSettings={tableSettings}
        columns={[
          {
            key: 'name',
            title: t('adminRuntimeVariant.Name'),
            dataIndex: 'name',
            sorter: true,
            fixed: 'left' as const,
            required: true,
            render: (name: string, record) => (
              <BAILink
                to={buildPath(
                  'admin',
                  `deployments/runtime-variants/${record.entityId}`,
                )}
              >
                {name}
              </BAILink>
            ),
          },
          {
            key: 'description',
            title: t('adminRuntimeVariant.Description'),
            dataIndex: 'description',
            render: (description: string | null) => description || '-',
          },
          {
            key: 'port',
            title: t('adminRuntimeVariant.Port'),
            align: 'right' as const,
            render: (__, record) =>
              parseModelDefinition(record.defaultModelDefinition)[0]?.service
                ?.port ?? '-',
          },
          {
            key: 'parameterCount',
            title: t('adminRuntimeVariant.ParameterCount'),
            align: 'right' as const,
            render: (__, record) => record.presets.totalCount,
          },
          {
            key: 'presetCount',
            title: t('adminRuntimeVariant.PresetCount'),
            align: 'right' as const,
            render: (__, record) => record.deploymentRevisionPresets.totalCount,
          },
        ]}
        pagination={{
          pageSize,
          current,
          total: totalCount,
          onChange: (nextCurrent, nextPageSize) =>
            onReload(
              {
                ...queryRef.variables,
                limit: nextPageSize,
                offset: nextCurrent > 1 ? (nextCurrent - 1) * nextPageSize : 0,
              },
              { fetchPolicy: 'network-only' },
            ),
        }}
        onChangeOrder={(nextOrder) => {
          onReload(
            {
              ...queryRef.variables,
              orderBy: convertToV2OrderBy<RuntimeVariantOrderBy>(
                sanitizeRuntimeVariantOrder(nextOrder ?? null),
              ),
              offset: 0,
            },
            { fetchPolicy: 'network-only' },
          );
        }}
      />
    </BAIFlex>
  );
};

export default AdminRuntimeVariantList;
