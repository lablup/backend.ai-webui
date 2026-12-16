/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { StorageProxyListQuery } from '../../../__generated__/StorageProxyListQuery.graphql';
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import {
  convertToDecimalUnit,
  convertUnitValue,
  toFixedFloorWithoutTrailingZeros,
} from '../../../helper';
import { useBAIPaginationOptionStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import StorageHostDetailDrawer from './StorageHostDetailDrawer';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAICephIcon,
  BAIColumnsType,
  BAIDoubleToken,
  BAIFlex,
  BAILink,
  BAIProgressWithLabel,
  BAIPureStorageIcon,
  BAITable,
  BAIUnmountAfterClose,
  INITIAL_FETCH_KEY,
  filterOutNullAndUndefined,
  tokenColorForStatus,
  useFetchKey,
} from 'backend.ai-ui';
import { find, isEmpty, isNumber, map, toFinite, toString } from 'lodash-es';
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
  NonNullable<
    StorageProxyListQuery['response']['storage_volume_list']
  >['items'][number]
>;

const StorageProxyList = () => {
  'use memo';
  const { token } = useTheme();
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
  const { storage_volume_list } = useLazyLoadQuery<StorageProxyListQuery>(
    graphql`
      query StorageProxyListQuery($offset: Int!, $limit: Int!) {
        storage_volume_list(limit: $limit, offset: $offset) {
          items {
            id
            backend
            capabilities
            path
            fsprefix
            usage
            ...StorageHostDetailDrawerFragment @alias(as: "storageVolumeFrgmt")
          }
          total_count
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

  const columns: BAIColumnsType<StorageVolume> = [
    {
      title: <>ID / {t('agent.Endpoint')}</>,
      key: 'id',
      dataIndex: 'id',
      fixed: 'left',
      render: (value, record) => {
        return (
          <BAIFlex direction="column" align="start">
            <BAILink
              onClick={() => {
                setDrawerStorageHostId(record.id ?? null);
              }}
            >
              {value}
            </BAILink>
            <Text color="secondary">{record.path}</Text>
          </BAIFlex>
        );
      },
    },
    {
      title: t('agent.BackendType'),
      key: 'backend',
      dataIndex: 'backend',
      render: (value) => {
        const icon = backendTypeIcon[value];

        return (
          <BAIFlex gap="xxs">
            {icon ?? <Server />}
            <BAIDoubleToken
              values={[
                { label: 'Backend' },
                {
                  label: value,
                  color: icon
                    ? tokenColorForStatus('storageBackend', value)
                    : 'yellow',
                },
              ]}
            />
          </BAIFlex>
        );
      },
    },
    {
      title: t('agent.Resources'),
      key: 'usage',
      dataIndex: 'usage',
      render: (value) => {
        const usage = JSON.parse(value);
        const ratio =
          usage?.capacity_bytes > 0
            ? usage.used_bytes / usage.capacity_bytes
            : 0;
        const percent = toFinite(
          toFixedFloorWithoutTrailingZeros(ratio * 100, 2),
        );
        const color =
          percent > 80 ? token('--color-error') : token('--color-success');
        const baseUnit =
          convertUnitValue(toString(usage?.capacity_bytes), 'auto', {
            base: 1000,
          })?.unit || 'g';
        return (
          <>
            <BAIProgressWithLabel
              valueLabel={toFixedFloorWithoutTrailingZeros(percent, 1) + ' %'}
              percent={percent}
              strokeColor={color}
              width={120}
            />
            <Text size="xsm">
              {usage.used_bytes
                ? convertToDecimalUnit(usage.used_bytes, baseUnit)?.numberFixed
                : '-'}
              &nbsp;/&nbsp;
              {usage.capacity_bytes
                ? convertToDecimalUnit(usage.capacity_bytes, baseUnit)
                    ?.displayValue
                : '-'}
            </Text>
          </>
        );
      },
    },
    {
      title: t('agent.Capabilities'),
      key: 'capabilities',
      dataIndex: 'capabilities',
      width: 150,
      render: (value) => {
        return (
          <BAIFlex gap="xxs" align="start" wrap="wrap">
            {map(value, (item) => (
              <Token key={item} color="blue" label={item} />
            ))}
          </BAIFlex>
        );
      },
    },
  ];

  useEffect(() => {
    if (!isEmpty(storage_volume_list?.items)) {
      // This event is being listened to by the plugin
      const event = new CustomEvent('backend-ai-storage-proxy-updated', {});
      document.dispatchEvent(event);
    }
  }, [storage_volume_list]);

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
        dataSource={filterOutNullAndUndefined(storage_volume_list?.items)}
        columns={columns}
        loading={
          deferredQueryVariables !== queryVariables ||
          deferredFetchKey !== fetchKey
        }
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          current: tablePaginationOption.current,
          total: storage_volume_list?.total_count ?? 0,
          onChange(current, pageSize) {
            if (isNumber(current) && isNumber(pageSize)) {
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
            find(
              storage_volume_list?.items,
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
