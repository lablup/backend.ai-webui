/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ResourcePresetListDeleteMutation } from '../../../__generated__/ResourcePresetListDeleteMutation.graphql';
import {
  ResourcePresetListQuery,
  ResourcePresetListQuery$data,
} from '../../../__generated__/ResourcePresetListQuery.graphql';
import type {
  AdminResourcePresetFilter,
  ResourcePresetOrderBy,
} from '../../../__generated__/ResourcePresetListQuery.graphql';
import { ResourcePresetSettingModalFragment$key } from '../../../__generated__/ResourcePresetSettingModalFragment.graphql';
import { App } from '../../../app-shim';
import { reasonMessage } from '../../../helper/mutationError';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import ResourcePresetSettingModal from './ResourcePresetSettingModal';
import { Button } from '@lablup/ui-common/Button';
import { IconButton } from '@lablup/ui-common/IconButton';
import {
  BAITable,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAIResourceGroupSelect,
  BAISelect,
  BAIResourceNumberWithIcon,
  BAINameActionCell,
  BAIDeleteConfirmModal,
  type BAIColumnsType,
  BAIUnmountAfterClose,
  BAIText,
  formatBinarySizeExactly,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { RotateCw, Trash2, PlusIcon, SquarePenIcon } from 'lucide-react';
import React, {
  Suspense,
  useDeferredValue,
  useState,
  useTransition,
} from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery, useMutation } from 'react-relay';

type ResourcePreset = NonNullable<
  ResourcePresetListQuery$data['adminResourcePresets']
>['items'][number];

interface ResourcePresetListProps {}

const ResourcePresetList: React.FC<ResourcePresetListProps> = () => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();
  const [isRefetchPending, startRefetchTransition] = useTransition();
  const [editingResourcePreset, setEditingResourcePreset] =
    useState<ResourcePresetSettingModalFragment$key | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deletingPresetId, setDeletingPresetId] = useState<string | null>(null);

  const {
    variables,
    queryOptions,
    order,
    setOrder,
    filter,
    setFilter,
    tablePaginationOption,
    setTablePaginationOption,
    updateFetchKey,
  } = useBAIOffsetPageStateOnSearchParam<
    AdminResourcePresetFilter,
    ResourcePresetOrderBy
  >({
    pageSize: 10,
    order: 'name',
    orderFields: ['name', 'createdAt'],
  });
  const deferredVariables = useDeferredValue(variables);

  const { adminResourcePresets } = useLazyLoadQuery<ResourcePresetListQuery>(
    graphql`
      query ResourcePresetListQuery(
        $limit: Int!
        $offset: Int!
        $filter: AdminResourcePresetFilter
        $orderBy: [ResourcePresetOrderBy!]
      ) {
        adminResourcePresets(
          limit: $limit
          offset: $offset
          filter: $filter
          orderBy: $orderBy
        ) {
          items {
            id
            entityId
            name
            resourceSlots {
              slotName
              quantity
            }
            sharedMemory
            resourceGroup {
              id
              name
            }
            ...ResourcePresetSettingModalFragment
          }
          totalCount
        }
      }
    `,
    deferredVariables,
    queryOptions,
  );
  const presets = adminResourcePresets?.items ?? [];

  const [commitDelete, isDeleteInFlight] =
    useMutation<ResourcePresetListDeleteMutation>(graphql`
      mutation ResourcePresetListDeleteMutation($id: UUID!) {
        purgeResourcePreset(id: $id) {
          id
          entityId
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
                setDeletingPresetId(record?.entityId ?? null);
              },
            },
          ]}
        />
      ),
    },
    {
      title: t('resourcePreset.Resources'),
      dataIndex: 'resourceSlots',
      render: (__, record) => (
        <BAIFlex gap="xxs">
          {!_.isEmpty(record.resourceSlots)
            ? _.map(record.resourceSlots, (entry) => (
                <BAIResourceNumberWithIcon
                  key={entry.slotName}
                  type={entry.slotName}
                  value={entry.quantity}
                />
              ))
            : '-'}
        </BAIFlex>
      ),
    },
    {
      title: t('resourcePreset.SharedMemory'),
      dataIndex: 'sharedMemory',
      render: (value) => {
        if (!value) {
          return '-';
        }
        const { number, unit } = formatBinarySizeExactly(value);
        return (
          <BAIFlex gap="xxs">
            <BAIText>{number}</BAIText>
            <BAIText type="secondary">{unit}</BAIText>
          </BAIFlex>
        );
      },
    },
    {
      title: t('general.ResourceGroup'),
      dataIndex: ['resourceGroup', 'name'],
      render: (text) => text ?? '-',
    },
  ];

  const deletingPresetName =
    _.find(presets, (preset) => preset.entityId === deletingPresetId)?.name ??
    '';

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex direction="row" gap={'xs'} justify="between" wrap="wrap">
        <BAIGraphQLPropertyFilter
          filterProperties={[
            {
              key: 'name',
              propertyLabel: t('resourcePreset.Name'),
              type: 'string',
              fixedOperator: 'contains',
            },
            {
              key: 'resourceGroupId',
              propertyLabel: t('general.ResourceGroup'),
              type: 'uuid',
              fixedOperator: 'equals',
              renderInput: ({ onAddCondition, value, isDisabled }) => (
                <Suspense fallback={<BAISelect disabled loading />}>
                  <BAIResourceGroupSelect
                    value={value}
                    disabled={isDisabled}
                    aria-label={t('general.ResourceGroup')}
                    style={{ width: 200 }}
                    onChange={(next, option) =>
                      // The picker emits the resource group UUID; forward the
                      // option label (name) so the condition tag stays readable.
                      onAddCondition(
                        next as string | undefined,
                        Array.isArray(option)
                          ? option[0]?.label
                          : option?.label,
                      )
                    }
                  />
                </Suspense>
              ),
            },
          ]}
          value={filter}
          onChange={(value) => {
            setFilter(value);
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
            isLoading={isRefetchPending}
            onClick={() => {
              startRefetchTransition(() => {
                updateFetchKey();
              });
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
        loading={deferredVariables !== variables}
        order={order}
        onChangeOrder={(nextOrder) => {
          setOrder(nextOrder);
        }}
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          current: tablePaginationOption.current,
          total: adminResourcePresets?.totalCount ?? 0,
          onChange: (current, pageSize) => {
            setTablePaginationOption({ current, pageSize });
          },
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
                message.error(reasonMessage(errors));
              } else {
                message.success(t('resourcePreset.Deleted'));
                startRefetchTransition(() => {
                  updateFetchKey();
                });
                setDeletingPresetId(null);
              }
            },
            onError: (error) => {
              message.error(getErrorMessage(error));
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
                startRefetchTransition(() => {
                  updateFetchKey();
                });
              }
            }}
          />
        </BAIUnmountAfterClose>
      </Suspense>
    </BAIFlex>
  );
};

export default ResourcePresetList;
