/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { StorageProxyListQuery as StorageProxyListQueryType } from '../../../__generated__/StorageProxyListQuery.graphql';
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import {
  convertToDecimalUnit,
  convertUnitValue,
  toFixedFloorWithoutTrailingZeros,
} from '../../../helper';
import { useEventWhileMounted } from '../../../hooks';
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
  filterOutNullAndUndefined,
  tokenColorForStatus,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Server } from 'lucide-react';
import { useDeferredValue, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  usePreloadedQuery,
  type PreloadedQuery,
  type UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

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
    StorageProxyListQueryType['response']['storage_volume_list']
  >['items'][number]
>;

export const StorageProxyListQuery = graphql`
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
`;

export const STORAGE_PROXY_LIST_DEFAULT_PAGE_SIZE = 10;

interface StorageProxyListProps {
  queryRef: PreloadedQuery<StorageProxyListQueryType>;
  onReload: (
    variables: StorageProxyListQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
}

const StorageProxyList: React.FC<StorageProxyListProps> = ({
  queryRef,
  onReload,
}) => {
  'use memo';
  const { token } = useTheme();
  const { t } = useTranslation();
  const [drawerStorageHostId, setDrawerStorageHostId] = useState<string | null>(
    null,
  );
  const variables = queryRef.variables;
  const deferredQueryRef = useDeferredValue(queryRef);
  const isPending = deferredQueryRef !== queryRef;
  const refreshList = useEventWhileMounted(() =>
    onReload(queryRef.variables, { fetchPolicy: 'network-only' }),
  );
  const { storage_volume_list } = usePreloadedQuery<StorageProxyListQueryType>(
    StorageProxyListQuery,
    deferredQueryRef,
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
        const percent = _.toFinite(
          toFixedFloorWithoutTrailingZeros(ratio * 100, 2),
        );
        const color =
          percent > 80 ? token('--color-error') : token('--color-success');
        const baseUnit =
          convertUnitValue(_.toString(usage?.capacity_bytes), 'auto', {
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
            {_.map(value, (item) => (
              <Token key={item} color="blue" label={item} />
            ))}
          </BAIFlex>
        );
      },
    },
  ];

  useEffect(() => {
    if (!_.isEmpty(storage_volume_list?.items)) {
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
          loading={isPending}
          value=""
          onChange={() => {
            onReload(variables, { fetchPolicy: 'network-only' });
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
        loading={isPending}
        pagination={{
          pageSize: variables.limit,
          current: Math.floor(variables.offset / variables.limit) + 1,
          total: storage_volume_list?.total_count ?? 0,
          onChange(current, pageSize) {
            if (_.isNumber(current) && _.isNumber(pageSize)) {
              onReload({
                limit: pageSize,
                offset: (current - 1) * pageSize,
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
              storage_volume_list?.items,
              (v) => v?.id === drawerStorageHostId,
            )?.storageVolumeFrgmt ?? null
          }
          onRefetchParentList={() => {
            refreshList();
          }}
          onRequestClose={() => setDrawerStorageHostId(null)}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default StorageProxyList;
