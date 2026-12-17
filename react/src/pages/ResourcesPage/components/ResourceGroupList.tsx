/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ResourceGroupListDeleteMutation } from '../../../__generated__/ResourceGroupListDeleteMutation.graphql';
import {
  AdminResourceGroupFilter,
  ResourceGroupListQuery,
  ResourceGroupListQuery$data,
  ResourceGroupOrderBy,
} from '../../../__generated__/ResourceGroupListQuery.graphql';
import { ResourceGroupListUpdateMutation } from '../../../__generated__/ResourceGroupListUpdateMutation.graphql';
import { App } from '../../../app-shim';
import { useSuspendedBackendaiClient } from '../../../hooks';
import { useBAIOffsetPageState } from '../../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import ResourceGroupDetailDrawer from './ResourceGroupDetailDrawer';
import ResourceGroupSettingModal from './ResourceGroupSettingModal';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIButton,
  BAIColumnsType,
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAINameActionCell,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAISelectionLabel,
  BAITable,
  BAIUnmountAfterClose,
  filterOutEmpty,
  useToggle,
  BAIEntityLabelBulkEditButton,
  BAIEntityLabelCell,
  BAIEntityLabelSettingModal,
  toEntityLabelFilter,
  useIsLabelableEntityType,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { BanIcon, Check, PlusIcon, Trash2, UndoIcon, X } from 'lucide-react';
import React, { useDeferredValue, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery, useMutation } from 'react-relay';
import { PayloadError } from 'relay-runtime';

type ResourceGroupNode = NonNullable<
  ResourceGroupListQuery$data['adminResourceGroups']
>['items'][number];

const ResourceGroupList: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const baiClient = useSuspendedBackendaiClient();
  const [activeType, setActiveType] = useState<'active' | 'inactive'>('active');
  const [
    openCreateModal,
    { setRight: openCreateSettingModal, setLeft: hideCreateSettingModal },
  ] = useToggle(false);
  const [drawerResourceGroupId, setDrawerResourceGroupId] = useState<
    string | null
  >(null);
  // Kept apart from the id so the drawer keeps its content while closing.
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [deletingResourceGroup, setDeletingResourceGroup] = useState<{
    name: string;
    entityId: string;
  }>();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const isLabelable = useIsLabelableEntityType('resource_group');
  const [labelingResourceGroup, setLabelingResourceGroup] =
    useState<ResourceGroupNode | null>(null);
  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.ResourceGroupList',
  );
  const [isPendingRefetch, startRefetchTransition] = useTransition();

  const {
    variables,
    queryOptions,
    tablePaginationOption,
    setTablePaginationOption,
    order,
    setOrder,
    setFilter,
    filter,
    updateFetchKey,
    fetchKey,
  } = useBAIOffsetPageState<AdminResourceGroupFilter, ResourceGroupOrderBy>({
    pageSize: 10,
    order: '-createdAt',
    orderFields: ['name', 'createdAt'],
  });
  const refreshList = () => {
    startRefetchTransition(() => {
      updateFetchKey();
    });
  };

  const queryVariables = {
    ...variables,
    // The Active/Inactive radio owns `isActive`, so it always wins over the
    // property filter (which does not expose that key).
    filter: {
      ...variables.filter,
      isActive: activeType === 'active',
    },
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);
  const isRefetching = queryVariables !== deferredQueryVariables;

  const { adminResourceGroups } = useLazyLoadQuery<ResourceGroupListQuery>(
    graphql`
      query ResourceGroupListQuery(
        $limit: Int!
        $offset: Int!
        $filter: AdminResourceGroupFilter
        $orderBy: [ResourceGroupOrderBy!]
      ) {
        adminResourceGroups(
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
            description
            isActive
            isPublic
            isDefault
            createdAt
            entityLabels(orderBy: [{ key: ASC }], limit: 100) {
              ...BAIEntityLabelTokensFragment
              ...BAIEntityLabelSettingModalFragment
            }
            schedulingProfile {
              name
              scheduler
            }
            ...ResourceGroupDetailDrawerFragment
          }
        }
      }
    `,
    deferredQueryVariables,
    queryOptions,
  );

  const resourceGroups = adminResourceGroups?.items ?? [];
  const drawerResourceGroup = drawerResourceGroupId
    ? _.find(resourceGroups, { entityId: drawerResourceGroupId })
    : null;
  // Last group the drawer showed, so it keeps its content while closing even
  // when the group has just left the list.
  const [shownResourceGroup, setShownResourceGroup] =
    useState<typeof drawerResourceGroup>(null);
  if (drawerResourceGroup && drawerResourceGroup !== shownResourceGroup) {
    setShownResourceGroup(drawerResourceGroup);
  }
  // Close for good when the group leaves the list, so it cannot reopen later.
  if (isDrawerOpen && !drawerResourceGroup) {
    setIsDrawerOpen(false);
  }

  const [commitUpdateResourceGroup] =
    useMutation<ResourceGroupListUpdateMutation>(graphql`
      mutation ResourceGroupListUpdateMutation(
        $id: UUID!
        $input: UpdateResourceGroupInput!
      ) {
        updateResourceGroup(id: $id, input: $input) {
          id
          isActive
        }
      }
    `);

  const [commitDeleteResourceGroup, isInflightCommitDeleteResourceGroup] =
    useMutation<ResourceGroupListDeleteMutation>(graphql`
      mutation ResourceGroupListDeleteMutation($id: UUID!) {
        purgeResourceGroup(id: $id) {
          entityId
        }
      }
    `);

  const renderBooleanCell = (value: boolean | null | undefined) =>
    value ? (
      <Check style={{ color: token('--color-success') }} size="1em" />
    ) : (
      <X style={{ color: token('--color-text-secondary') }} size="1em" />
    );

  const closeCreateSettingModal = (success: boolean) => {
    hideCreateSettingModal();
    if (success) {
      startRefetchTransition(() => {
        updateFetchKey();
      });
    }
  };

  const columns: BAIColumnsType<ResourceGroupNode> = filterOutEmpty([
    {
      key: 'name',
      title: t('resourceGroup.Name'),
      dataIndex: 'name',
      sorter: true,
      render: (name: string, record: ResourceGroupNode) => (
        <BAINameActionCell
          title={name}
          onTitleClick={() => {
            setDrawerResourceGroupId(record.entityId);
            setIsDrawerOpen(true);
          }}
          showActions="always"
          actions={[
            {
              key: 'activate-deactivate',
              title: record.isActive
                ? t('resourceGroup.Deactivate')
                : t('resourceGroup.Activate'),
              icon: record.isActive ? <BanIcon /> : <UndoIcon />,
              type: record.isActive ? 'danger' : 'default',
              popConfirm: {
                title: record.isActive
                  ? t('resourceGroup.DeactivateResourceGroup')
                  : t('resourceGroup.ActivateResourceGroup'),
                description: record?.name,
                okButtonProps: {
                  danger: !!record.isActive,
                },
                okText: record.isActive
                  ? t('resourceGroup.Deactivate')
                  : t('resourceGroup.Activate'),
                cancelText: t('button.Cancel'),
                onConfirm: () => {
                  return new Promise<void>((resolve) => {
                    commitUpdateResourceGroup({
                      variables: {
                        id: record.entityId,
                        input: {
                          isActive: !record.isActive,
                        },
                      },
                      onCompleted: (_res, errors) => {
                        if (errors && errors.length > 0) {
                          const errorMsgList = _.map(
                            errors,
                            (error: PayloadError) => error.message,
                          );
                          for (const error of errorMsgList) {
                            message.error(error);
                          }
                          resolve();
                          return;
                        }
                        message.success(
                          t('resourceGroup.ResourceGroupModified'),
                        );
                        // Toggling `isActive` moves the row to the other
                        // Active/Inactive list, so the membership changes.
                        setSelectedRowKeys((keys) =>
                          keys.filter((key) => key !== record.entityId),
                        );
                        startRefetchTransition(() => {
                          updateFetchKey();
                        });
                        resolve();
                      },
                      onError: (err) => {
                        message.error(getErrorMessage(err));
                        resolve();
                      },
                    });
                  });
                },
              },
            },
            // Deletion is only offered for deactivated groups (Inactive tab);
            // active groups are deactivated first. The row's own status also
            // gates it while a just-activated row waits for the refetch.
            ...(activeType === 'inactive' && !record.isActive
              ? [
                  {
                    key: 'delete',
                    title: t('button.Delete'),
                    icon: <Trash2 size="1em" />,
                    type: 'danger' as const,
                    onClick: () => {
                      setDeletingResourceGroup({
                        name: record.name,
                        entityId: record.entityId,
                      });
                    },
                  },
                ]
              : []),
          ]}
        />
      ),
    },
    {
      key: 'description',
      title: t('resourceGroup.Description'),
      dataIndex: 'description',
      render: (value: string | null | undefined) => value || '-',
    },
    {
      key: 'is_public',
      title: t('resourceGroup.Public'),
      dataIndex: 'isPublic',
      render: renderBooleanCell,
    },
    {
      key: 'is_default',
      title: t('resourceGroup.Default'),
      dataIndex: 'isDefault',
      render: renderBooleanCell,
    },
    {
      key: 'scheduler',
      title: t('resourceGroup.Scheduler'),
      render: (_value: unknown, record: ResourceGroupNode) =>
        record.schedulingProfile
          ? `${record.schedulingProfile.name} (${_.toUpper(record.schedulingProfile.scheduler)})`
          : '-',
    },
    {
      key: 'created_at',
      title: t('general.CreatedAt'),
      dataIndex: 'createdAt',
      sorter: true,
      render: (value: string | null | undefined) =>
        value ? dayjs(value).format('lll') : '-',
    },
    isLabelable && {
      key: 'labels',
      title: t('entityLabel.Labels'),
      render: (_value: unknown, record: ResourceGroupNode) => (
        <BAIEntityLabelCell
          entityLabelsFrgmt={record.entityLabels}
          onEdit={() => setLabelingResourceGroup(record)}
          onLabelClick={(label) => {
            setFilter(toEntityLabelFilter(label));
            setTablePaginationOption({ current: 1 });
            setSelectedRowKeys([]);
          }}
        />
      ),
    },
  ]);

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex justify="between" gap="sm" align="start" wrap="wrap">
        <BAIFlex gap="sm" align="start" wrap="wrap" style={{ flexShrink: 1 }}>
          <BAISegmentedControl
            value={activeType}
            onChange={(value) => {
              setActiveType(value as typeof activeType);
              setTablePaginationOption({ current: 1 });
              setSelectedRowKeys([]);
            }}
          >
            <BAISegmentedControlItem
              value="active"
              label={t('general.Active')}
            />
            <BAISegmentedControlItem
              value="inactive"
              label={t('general.Inactive')}
            />
          </BAISegmentedControl>
          <BAIGraphQLPropertyFilter<AdminResourceGroupFilter>
            filterProperties={[
              {
                key: 'name',
                propertyLabel: t('resourceGroup.Name'),
                type: 'string',
              },
              {
                key: 'description',
                propertyLabel: t('resourceGroup.Description'),
                type: 'string',
              },
              {
                key: 'isPublic',
                propertyLabel: t('resourceGroup.Public'),
                type: 'boolean',
              },
              {
                key: 'isDefault',
                propertyLabel: t('resourceGroup.Default'),
                type: 'boolean',
              },
              ...(isLabelable
                ? [
                    {
                      key: 'labels.some.key',
                      propertyLabel: t('entityLabel.LabelKey'),
                      type: 'string' as const,
                    },
                    {
                      key: 'labels.some.value',
                      propertyLabel: t('entityLabel.LabelValue'),
                      type: 'string' as const,
                    },
                  ]
                : []),
            ]}
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setTablePaginationOption({ current: 1 });
              setSelectedRowKeys([]);
            }}
          />
        </BAIFlex>
        <BAIFlex gap="xs">
          {baiClient.is_superadmin && selectedRowKeys.length > 0 && (
            <BAIFlex align="center" gap="xs">
              <BAISelectionLabel
                count={selectedRowKeys.length}
                onClearSelection={() => setSelectedRowKeys([])}
              />
              <BAIEntityLabelBulkEditButton
                entityType="resource_group"
                targets={resourceGroups
                  .filter((group) => selectedRowKeys.includes(group.entityId))
                  .map((group) => ({
                    entityId: group.entityId,
                    name: group.name,
                  }))}
                onLabelsChanged={() => updateFetchKey()}
              />
            </BAIFlex>
          )}
          <BAIFetchKeyButton
            loading={isPendingRefetch || isRefetching}
            value={fetchKey}
            onChange={refreshList}
          />
          <BAIButton
            type="primary"
            icon={<PlusIcon />}
            onClick={() => openCreateSettingModal()}
          >
            {t('resourceGroup.CreateResourceGroup')}
          </BAIButton>
        </BAIFlex>
      </BAIFlex>

      <BAITable
        scroll={{ x: 'max-content' }}
        rowKey={'entityId'}
        resizable
        size="small"
        columns={columns}
        dataSource={resourceGroups}
        loading={isRefetching}
        order={order}
        onChangeOrder={(newOrder) => {
          setOrder(newOrder);
          setTablePaginationOption({ current: 1 });
          setSelectedRowKeys([]);
        }}
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          current: tablePaginationOption.current,
          total: adminResourceGroups?.totalCount ?? 0,
          onChange: (current, pageSize) => {
            if (_.isNumber(current) && _.isNumber(pageSize)) {
              setTablePaginationOption({ current, pageSize });
              setSelectedRowKeys([]);
            }
          },
        }}
        rowSelection={
          baiClient.is_superadmin
            ? {
                type: 'checkbox',
                selectedRowKeys,
                onChange: (keys) => setSelectedRowKeys(keys),
              }
            : undefined
        }
        tableSettings={{
          columnOverrides,
          onColumnOverridesChange: setColumnOverrides,
        }}
      />

      <BAIEntityLabelSettingModal
        open={!!labelingResourceGroup}
        entityType="resource_group"
        targets={
          labelingResourceGroup
            ? [
                {
                  entityId: labelingResourceGroup.entityId,
                  name: labelingResourceGroup.name,
                },
              ]
            : []
        }
        entityLabelsFrgmt={labelingResourceGroup?.entityLabels}
        onRequestClose={(success) => {
          setLabelingResourceGroup(null);
          if (success) {
            startRefetchTransition(() => {
              updateFetchKey();
            });
          }
        }}
      />
      <BAIDeleteConfirmModal
        open={!!deletingResourceGroup}
        title={t('resourceGroup.DeleteResourceGroup')}
        target={t('general.ResourceGroup')}
        items={
          deletingResourceGroup
            ? [
                {
                  key: deletingResourceGroup.name,
                  label: deletingResourceGroup.name,
                },
              ]
            : []
        }
        requireConfirmInput
        onOk={() => {
          if (!deletingResourceGroup) return;
          commitDeleteResourceGroup({
            variables: {
              id: deletingResourceGroup.entityId,
            },
            onCompleted: (_res, errors) => {
              if (errors && errors.length > 0) {
                const errorMsgList = _.map(errors, (error) => error.message);
                for (const error of errorMsgList) {
                  message.error(error);
                }
                return;
              }
              message.success(t('resourceGroup.ResourceGroupDeleted'));
              setDeletingResourceGroup(undefined);
              startRefetchTransition(() => {
                updateFetchKey();
              });
            },
            onError: (err) => {
              message.error(getErrorMessage(err));
            },
          });
        }}
        okButtonProps={{ loading: isInflightCommitDeleteResourceGroup }}
        onCancel={() => {
          setDeletingResourceGroup(undefined);
        }}
      />
      <BAIUnmountAfterClose>
        <ResourceGroupSettingModal
          open={openCreateModal}
          onRequestClose={closeCreateSettingModal}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <ResourceGroupDetailDrawer
          open={isDrawerOpen}
          resourceGroupFrgmt={drawerResourceGroup ?? shownResourceGroup}
          onRequestClose={() => setIsDrawerOpen(false)}
          onEditLabels={
            drawerResourceGroup
              ? () => setLabelingResourceGroup(drawerResourceGroup)
              : undefined
          }
          onLabelClick={(label) => {
            setIsDrawerOpen(false);
            setFilter(toEntityLabelFilter(label));
            setTablePaginationOption({ current: 1 });
            setSelectedRowKeys([]);
          }}
          onRequestRefetch={refreshList}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default ResourceGroupList;
