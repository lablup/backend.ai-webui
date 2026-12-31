/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ResourcePresetListDeleteMutation } from '../../../__generated__/ResourcePresetListDeleteMutation.graphql';
import {
  ResourcePresetListQuery as ResourcePresetListQueryType,
  ResourcePresetListQuery$data,
} from '../../../__generated__/ResourcePresetListQuery.graphql';
import { ResourcePresetSettingModalFragment$key } from '../../../__generated__/ResourcePresetSettingModalFragment.graphql';
import { App } from '../../../app-shim';
import { useEventWhileMounted } from '../../../hooks';
import { reasonMessage } from '../../RBACManagementPage/helper/mutationError';
import ResourcePresetSettingModal from './ResourcePresetSettingModal';
import { Button } from '@lablup/ui-common/Button';
import { IconButton } from '@lablup/ui-common/IconButton';
import {
  filterOutNullAndUndefined,
  BAITable,
  BAIFlex,
  BAINumberWithUnit,
  BAIPropertyFilter,
  BAIResourceNumberWithIcon,
  BAINameActionCell,
  BAIDeleteConfirmModal,
  type BAIColumnsType,
  BAIUnmountAfterClose,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { RotateCw, Trash2, PlusIcon, SquarePenIcon } from 'lucide-react';
import React, { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useMutation,
  usePreloadedQuery,
  type PreloadedQuery,
  type UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

type ResourcePreset = NonNullable<
  NonNullable<ResourcePresetListQuery$data['resource_presets']>[number]
>;

// Keys of the backend's `_queryorder_colmap` for `resource_presets`; anything
// else — including from a hand-edited URL — would raise server-side.
const availableSorterKeys = ['name', 'scaling_group_name'] as const;
export const availableResourcePresetSorterValues = [
  ...availableSorterKeys,
  ...availableSorterKeys.map((key) => `-${key}` as const),
] as const;

export const ResourcePresetListQuery = graphql`
  query ResourcePresetListQuery($filter: String, $order: String) {
    resource_presets(filter: $filter, order: $order) {
      id
      name
      resource_slots
      shared_memory
      scaling_group_name
      ...ResourcePresetSettingModalFragment
    }
  }
`;

interface ResourcePresetListProps {
  queryRef: PreloadedQuery<ResourcePresetListQueryType>;
  onReload: (
    variables: ResourcePresetListQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
}

const ResourcePresetList: React.FC<ResourcePresetListProps> = ({
  queryRef,
  onReload,
}) => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [editingResourcePreset, setEditingResourcePreset] =
    useState<ResourcePresetSettingModalFragment$key | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingPresetId, setDeletingPresetId] = useState<string | null>(null);

  const variables = queryRef.variables;
  const deferredQueryRef = useDeferredValue(queryRef);
  const isPending = deferredQueryRef !== queryRef;
  const refreshList = useEventWhileMounted(() =>
    onReload(queryRef.variables, { fetchPolicy: 'network-only' }),
  );

  const { resource_presets } = usePreloadedQuery<ResourcePresetListQueryType>(
    ResourcePresetListQuery,
    deferredQueryRef,
  );
  const presets = filterOutNullAndUndefined(resource_presets);

  const [commitDelete, isDeleteInFlight] =
    useMutation<ResourcePresetListDeleteMutation>(graphql`
      mutation ResourcePresetListDeleteMutation($id: UUID!) {
        delete_resource_preset(id: $id) {
          ok
          msg
        }
      }
    `);

  const columns: BAIColumnsType<ResourcePreset> = [
    {
      title: t('resourcePreset.Name'),
      dataIndex: 'name',
      sorter: true,
      render: (name: string, record) => (
        <BAINameActionCell
          title={name}
          showActions="always"
          actions={[
            {
              key: 'edit',
              title: t('button.Edit'),
              icon: <SquarePenIcon />,
              onClick: () => {
                if (record) {
                  setEditingResourcePreset(record);
                }
              },
            },
            {
              key: 'delete',
              title: t('button.Delete'),
              icon: <Trash2 size="1em" />,
              type: 'danger',
              onClick: () => {
                setDeletingPresetId(record?.id ?? null);
              },
            },
          ]}
        />
      ),
    },
    {
      title: t('resourcePreset.Resources'),
      dataIndex: 'resource_slots',
      render: (text) => (
        <BAIFlex gap="xxs">
          {!_.isEmpty(text)
            ? _.map(JSON.parse(text), (value, key) => (
                <BAIResourceNumberWithIcon key={key} type={key} value={value} />
              ))
            : '-'}
        </BAIFlex>
      ),
    },
    {
      title: t('resourcePreset.SharedMemory'),
      dataIndex: 'shared_memory',
      render: (text) => {
        if (!text) {
          return '-';
        }
        return (
          <BAINumberWithUnit
            numberUnit={text}
            targetUnit="g"
            unitType="binary"
          />
        );
      },
    },
    {
      title: t('general.ResourceGroup'),
      dataIndex: 'scaling_group_name',
      sorter: true,
      render: (text) => text ?? '-',
    },
  ];

  const deletingPresetName =
    _.find(presets, (preset) => preset.id === deletingPresetId)?.name ?? '';

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex direction="row" gap={'xs'} justify="between" wrap="wrap">
        <BAIPropertyFilter
          filterProperties={[
            {
              key: 'name',
              propertyLabel: t('resourcePreset.Name'),
              type: 'string',
            },
            {
              key: 'scaling_group_name',
              propertyLabel: t('general.ResourceGroup'),
              type: 'string',
            },
          ]}
          value={variables.filter ?? undefined}
          onChange={(value) => {
            onReload({ ...variables, filter: value || undefined });
          }}
        />
        <BAIFlex
          direction="row"
          gap={'xs'}
          wrap="wrap"
          style={{ flexShrink: 1 }}
        >
          <IconButton
            label={t('button.Refresh')}
            tooltip={t('button.Refresh')}
            icon={<RotateCw size="1em" />}
            isLoading={isPending}
            onClick={() => {
              refreshList();
            }}
          />
          <Button
            variant="primary"
            icon={<PlusIcon />}
            label={t('resourcePreset.CreatePreset')}
            onClick={() => {
              setIsCreating(true);
            }}
          />
        </BAIFlex>
      </BAIFlex>
      <BAITable
        scroll={{ x: 'max-content' }}
        rowKey="id"
        dataSource={presets}
        columns={columns}
        loading={isPending}
        order={variables.order}
        onChangeOrder={(order) => {
          onReload({ ...variables, order: order ?? undefined });
        }}
      />
      <BAIDeleteConfirmModal
        open={!!deletingPresetId}
        title={t('resourcePreset.DeleteResourcePreset')}
        target={t('resourcePreset.ResourcePreset')}
        items={
          deletingPresetId
            ? [{ key: deletingPresetId, label: deletingPresetName }]
            : []
        }
        confirmText={deletingPresetName}
        requireConfirmInput
        inputProps={{ placeholder: deletingPresetName }}
        okButtonProps={{ loading: isDeleteInFlight }}
        onOk={() => {
          if (!deletingPresetId) {
            return;
          }
          commitDelete({
            variables: { id: deletingPresetId },
            onCompleted: (_res, errors) => {
              if (errors && errors.length > 0) {
                message.error(
                  reasonMessage(errors, t('general.ErrorOccurred')),
                );
              } else {
                message.success(t('resourcePreset.Deleted'));
                refreshList();
                setDeletingPresetId(null);
              }
            },
            onError: (error) => {
              message.error(error?.message);
            },
          });
        }}
        onCancel={() => setDeletingPresetId(null)}
      />
      <Suspense fallback={null}>
        <BAIUnmountAfterClose>
          <ResourcePresetSettingModal
            resourcePresetFrgmt={editingResourcePreset}
            open={!!editingResourcePreset || isCreating}
            onRequestClose={(success) => {
              setEditingResourcePreset(null);
              setIsCreating(false);
              if (success) {
                refreshList();
              }
            }}
          />
        </BAIUnmountAfterClose>
      </Suspense>
    </BAIFlex>
  );
};

export default ResourcePresetList;
