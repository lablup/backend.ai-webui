/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { StorageProxyListQuery } from '../../../__generated__/StorageProxyListQuery.graphql';
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import { useBAIPaginationOptionStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import StorageHostDetailDrawer from './StorageHostDetailDrawer';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import {
  BAICephIcon,
  BAIColumnsType,
  BAIDoubleToken,
  BAIFlex,
  BAILink,
  BAIPureStorageIcon,
  BAITable,
  BAIUnmountAfterClose,
  INITIAL_FETCH_KEY,
  filterOutNullAndUndefined,
  tokenColorForStatus,
  useFetchKey,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Server } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const backendTypeIcon: Record<string, React.ReactNode> = {
  xfs: <Server />,
  ceph: <BAICephIcon />,
  cephfs: <BAICephIcon />,
  vfs: <Server />,
  nfs: <Server />,
  purestorage: <BAIPureStorageIcon />,
  dgx: <Server />,
  spectrumscale: <Server />,
  weka: <Server />,
};

type StorageVolume = NonNullable<
  StorageProxyListQuery['response']['adminStorageVolumes']
>['items'][number];

const StorageProxyList = () => {
  'use memo';
  const { t } = useTranslation();
  const [drawerStorageHostId, setDrawerStorageHostId] = useState<string | null>(
    null,
  );
  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionStateOnSearchParam({
    current: 1,
    pageSize: 10,
  });
  const [fetchKey, updateFetchKey] = useFetchKey();
  const queryVariables = useMemo(
    () => ({
      offset: baiPaginationOption.offset,
      limit: baiPaginationOption.limit,
    }),
    [baiPaginationOption.offset, baiPaginationOption.limit],
  );
  const deferredQueryVariables = useDeferredValue(queryVariables);
  const deferredFetchKey = useDeferredValue(fetchKey);
  const { adminStorageVolumes } = useLazyLoadQuery<StorageProxyListQuery>(
    graphql`
      query StorageProxyListQuery($offset: Int!, $limit: Int!) {
        adminStorageVolumes(
          limit: $limit
          offset: $offset
          orderBy: [{ name: ASC }]
        ) {
          totalCount
          items {
            id
            name
            state
            storageBackend {
              name
              storageBackendType {
                name
                capabilities
              }
            }
            storageGroup {
              name
            }
            ...StorageHostDetailDrawerFragment @alias(as: "storageVolumeFrgmt")
          }
        }
      }
    `,
    deferredQueryVariables,
    {
      fetchPolicy:
        deferredFetchKey === INITIAL_FETCH_KEY
          ? 'store-and-network'
          : 'network-only',
      fetchKey: deferredFetchKey,
    },
  );

  // TODO(needs-backend): usage and capacity columns, until the storage proxy
  // usage API exists.
  const columns: BAIColumnsType<StorageVolume> = [
    {
      title: t('storageHost.permission.Name'),
      key: 'name',
      dataIndex: 'name',
      fixed: 'left',
      render: (value, record) => (
        <BAILink onClick={() => setDrawerStorageHostId(record.id ?? null)}>
          {value}
        </BAILink>
      ),
    },
    {
      title: t('general.Status'),
      key: 'state',
      dataIndex: 'state',
    },
    {
      title: t('agent.BackendType'),
      key: 'backend',
      render: (_value, record) => {
        const typeName = record.storageBackend?.storageBackendType?.name;
        const icon = typeName ? backendTypeIcon[typeName] : undefined;
        return (
          <BAIFlex direction="column" align="start" gap="xxs">
            <Text>{record.storageBackend?.name ?? '-'}</Text>
            {typeName ? (
              <BAIFlex gap="xxs">
                {icon ?? <Server />}
                <BAIDoubleToken
                  values={[
                    { label: 'Backend' },
                    {
                      label: typeName,
                      color: icon
                        ? tokenColorForStatus('storageBackend', typeName)
                        : 'yellow',
                    },
                  ]}
                />
              </BAIFlex>
            ) : null}
          </BAIFlex>
        );
      },
    },
    {
      title: t('storageHost.StorageGroup'),
      key: 'storageGroup',
      render: (_value, record) => record.storageGroup?.name ?? '-',
    },
    {
      title: t('agent.Capabilities'),
      key: 'capabilities',
      width: 150,
      render: (_value, record) => (
        <BAIFlex gap="xxs" align="start" wrap="wrap">
          {_.map(
            record.storageBackend?.storageBackendType?.capabilities,
            (item) => (
              <Token key={item} color="blue" label={item} />
            ),
          )}
        </BAIFlex>
      ),
    },
  ];

  useEffect(() => {
    if (!_.isEmpty(adminStorageVolumes?.items)) {
      // This event is being listened to by the plugin
      const event = new CustomEvent('backend-ai-storage-proxy-updated', {});
      document.dispatchEvent(event);
    }
  }, [adminStorageVolumes]);

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex justify="end" wrap="wrap" gap="sm">
        {/* // TODO: implement filter when filter and order are supported
          <BAIPropertyFilter
            filterProperties={[
              {
                key: 'id',
                propertyLabel: 'ID',
                type: 'string',
              },
            ]}
          /> */}
        <AutoUpdateFetchKeyButton
          settingId="storage-proxy-list"
          loading={
            deferredFetchKey !== fetchKey ||
            deferredQueryVariables !== queryVariables
          }
          value={fetchKey}
          onChange={() => {
            updateFetchKey();
          }}
        />
      </BAIFlex>
      <BAITable
        scroll={{ x: 'max-content' }}
        resizable
        size="small"
        rowKey={'id'}
        dataSource={filterOutNullAndUndefined(adminStorageVolumes?.items)}
        columns={columns}
        loading={
          deferredQueryVariables !== queryVariables ||
          deferredFetchKey !== fetchKey
        }
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          current: tablePaginationOption.current,
          total: adminStorageVolumes?.totalCount ?? 0,
          onChange(current, pageSize) {
            if (_.isNumber(current) && _.isNumber(pageSize)) {
              setTablePaginationOption({
                pageSize,
                current,
              });
            }
          },
        }}
      />
      <BAIUnmountAfterClose>
        <StorageHostDetailDrawer
          open={!!drawerStorageHostId}
          storageVolumeFrgmt={
            _.find(
              adminStorageVolumes?.items,
              (v) => v?.id === drawerStorageHostId,
            )?.storageVolumeFrgmt ?? null
          }
          onRefetchParentList={() => {
            updateFetchKey();
          }}
          onRequestClose={() => setDrawerStorageHostId(null)}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default StorageProxyList;
