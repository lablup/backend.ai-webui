/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  UserFolderPermissionPanelV2Query,
  type AdminStoragePolicyFilter,
} from '../../../__generated__/UserFolderPermissionPanelV2Query.graphql';
import { convertToV2OrderBy } from '../../../helper';
import { useBAIPaginationOptionState } from '../../../hooks/reactPaginationQueryOptions';
import StoragePermissionPolicyTable from './StoragePermissionPolicyTable';
import { Banner } from '@lablup/ui-common/Banner';
import {
  BAICard,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  INITIAL_FETCH_KEY,
  useFetchKey,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const UserFolderPermissionPanelV2: React.FC = () => {
  'use memo';
  const { t } = useTranslation();

  const [filter, setFilter] = useState<AdminStoragePolicyFilter | undefined>();
  const [order, setOrder] = useState<string | undefined>();

  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionState({ current: 1, pageSize: 10 });

  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredFetchKey = useDeferredValue(fetchKey);

  const queryVariables = {
    filter: filter ?? null,
    limit: baiPaginationOption.limit,
    offset: baiPaginationOption.offset,
    orderBy: convertToV2OrderBy<
      NonNullable<
        UserFolderPermissionPanelV2Query['variables']['orderBy']
      >[number]
    >(order ?? 'name'),
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const { adminStoragePolicies } =
    useLazyLoadQuery<UserFolderPermissionPanelV2Query>(
      graphql`
        query UserFolderPermissionPanelV2Query(
          $filter: AdminStoragePolicyFilter
          $limit: Int
          $offset: Int
          $orderBy: [StoragePolicyOrderBy!]
        ) {
          adminStoragePolicies(
            filter: $filter
            limit: $limit
            offset: $offset
            orderBy: $orderBy
          ) {
            totalCount
            items {
              ...StoragePermissionPolicyTable_policiesFrgmt
            }
          }
        }
      `,
      deferredQueryVariables,
      {
        fetchKey: deferredFetchKey,
        fetchPolicy:
          deferredFetchKey === INITIAL_FETCH_KEY
            ? 'store-and-network'
            : 'network-only',
      },
    );

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <Banner
        role="status"
        status="info"
        title={t('storageHost.permission.StoragePolicyPermissionsNote')}
      />

      <BAICard
        title={t('storageHost.permission.StoragePolicies')}
        styles={{ body: { paddingTop: 0 } }}
      >
        <BAIFlex direction="column" align="stretch" gap="sm">
          <BAIFlex align="start" justify="between" gap="md" wrap="wrap">
            <BAIGraphQLPropertyFilter<AdminStoragePolicyFilter>
              style={{ flex: 1 }}
              value={filter}
              onChange={(value) => {
                setFilter(value);
                setTablePaginationOption({ current: 1 });
              }}
              filterProperties={[
                {
                  key: 'name',
                  propertyLabel: t('storageHost.permission.Name'),
                  type: 'string',
                },
              ]}
            />
            <BAIFetchKeyButton
              value={fetchKey}
              onChange={updateFetchKey}
              loading={deferredFetchKey !== fetchKey}
            />
          </BAIFlex>
          <StoragePermissionPolicyTable
            policiesFrgmt={_.compact(adminStoragePolicies?.items)}
            order={order}
            onChangeOrder={(newOrder) => {
              setOrder(newOrder);
              setTablePaginationOption({ current: 1 });
            }}
            loading={
              deferredFetchKey !== fetchKey ||
              deferredQueryVariables !== queryVariables
            }
            pagination={{
              pageSize: tablePaginationOption.pageSize,
              current: tablePaginationOption.current,
              total: adminStoragePolicies?.totalCount ?? 0,
              onChange: (current, pageSize) =>
                setTablePaginationOption({ current, pageSize }),
            }}
          />
        </BAIFlex>
      </BAICard>
    </BAIFlex>
  );
};

export default UserFolderPermissionPanelV2;
