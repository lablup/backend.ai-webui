/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingProfileListDeleteMutation } from '../../../__generated__/SchedulingProfileListDeleteMutation.graphql';
import {
  AdminSchedulingProfileFilter,
  SchedulingProfileListQuery,
  SchedulingProfileListQuery$data,
  SchedulingProfileOrderBy,
} from '../../../__generated__/SchedulingProfileListQuery.graphql';
import { App } from '../../../app-shim';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import SchedulingProfileCreateModal from './SchedulingProfileCreateModal';
import {
  BAIAlert,
  BAIColumnsType,
  BAIDeleteConfirmModal,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAINameActionCell,
  BAITable,
  BAIUnmountAfterClose,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { CopyIcon, Trash2 } from 'lucide-react';
import React, { useDeferredValue, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery, useMutation } from 'react-relay';

/**
 * Keeps the name conditions of a URL filter, alone or under `AND`. A stored
 * address may carry conditions this list does not offer.
 */
const pickNameConditions = (
  filter: AdminSchedulingProfileFilter | null | undefined,
): AdminSchedulingProfileFilter | undefined => {
  const conditions = _.castArray(filter?.AND ?? filter)
    .filter((condition) => _.isPlainObject(condition?.name))
    .map((condition) => ({ name: condition?.name }));
  return conditions.length > 1 ? { AND: conditions } : conditions[0];
};

type SchedulingProfileNode =
  SchedulingProfileListQuery$data['adminSchedulingProfiles']['items'][number];

const SchedulingProfileList: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const [cloningProfile, setCloningProfile] =
    useState<SchedulingProfileNode | null>(null);
  const [isCloneOpen, setIsCloneOpen] = useState(false);
  const [deletingProfile, setDeletingProfile] =
    useState<SchedulingProfileNode | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isPendingRefetch, startRefetchTransition] = useTransition();

  const {
    variables,
    queryOptions,
    tablePaginationOption,
    setTablePaginationOption,
    order,
    setOrder,
    filter: rawFilter,
    setFilter,
    updateFetchKey,
  } = useBAIOffsetPageStateOnSearchParam<
    AdminSchedulingProfileFilter,
    SchedulingProfileOrderBy
  >({
    pageSize: 10,
    order: '-createdAt',
    orderFields: ['name', 'createdAt'],
  });
  const filter = pickNameConditions(rawFilter);
  const queryVariables = { ...variables, filter };
  const deferredVariables = useDeferredValue(queryVariables);

  const { adminSchedulingProfiles } =
    useLazyLoadQuery<SchedulingProfileListQuery>(
      graphql`
        query SchedulingProfileListQuery(
          $limit: Int!
          $offset: Int!
          $filter: AdminSchedulingProfileFilter
          $orderBy: [SchedulingProfileOrderBy!]
        ) {
          adminSchedulingProfiles(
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
              scheduler
              agentSelector
              pendingTimeoutSeconds
              preemption {
                enabled
              }
              resourceGroups(limit: 1, orderBy: [{ name: ASC }]) {
                totalCount
                items {
                  name
                }
              }
              createdAt
              ...SchedulingProfileCreateModalFragment
            }
          }
        }
      `,
      deferredVariables,
      queryOptions,
    );

  const [commitDelete, isInFlightDelete] =
    useMutation<SchedulingProfileListDeleteMutation>(graphql`
      mutation SchedulingProfileListDeleteMutation($id: UUID!) {
        purgeSchedulingProfile(id: $id) {
          entityId
        }
      }
    `);

  const columns: BAIColumnsType<SchedulingProfileNode> = [
    {
      key: 'name',
      title: t('schedulingProfile.Name'),
      dataIndex: 'name',
      sorter: true,
      render: (name: string, record) => (
        <BAINameActionCell
          title={name}
          to={`/admin/scheduler/profiles/${record.entityId}`}
          showActions="always"
          actions={[
            {
              key: 'clone',
              title: t('button.Clone'),
              icon: <CopyIcon size="1em" />,
              onClick: () => {
                setCloningProfile(record);
                setIsCloneOpen(true);
              },
            },
            {
              key: 'delete',
              title: t('button.Delete'),
              icon: <Trash2 size="1em" />,
              type: 'danger',
              onClick: () => {
                setDeleteError(null);
                setDeletingProfile(record);
                setIsDeleteOpen(true);
              },
            },
          ]}
        />
      ),
    },
    {
      key: 'scheduler',
      title: t('schedulingProfile.Scheduler'),
      render: (_value, record) => _.toUpper(record.scheduler),
    },
    {
      key: 'agentSelector',
      title: t('schedulingProfile.AgentSelector'),
      dataIndex: 'agentSelector',
    },
    {
      key: 'pendingTimeout',
      title: t('schedulingProfile.PendingTimeout'),
      render: (_value, record) =>
        record.pendingTimeoutSeconds
          ? t('schedulingProfile.SecondsValue', {
              value: record.pendingTimeoutSeconds,
            })
          : t('schedulingProfile.NoLimit'),
    },
    {
      key: 'preemption',
      title: t('schedulingProfile.PreemptionEnabled'),
      render: (_value, record) =>
        record.preemption.enabled
          ? t('general.Enabled')
          : t('general.Disabled'),
    },
    {
      key: 'resourceGroups',
      title: t('schedulingProfile.ResourceGroups'),
      render: (_value, record) => {
        const { items, totalCount } = record.resourceGroups;
        const name = items[0]?.name;
        if (!name) return '-';
        return totalCount > 1
          ? t('schedulingProfile.NameAndMore', {
              name,
              count: totalCount - 1,
            })
          : name;
      },
    },
    {
      key: 'createdAt',
      title: t('general.CreatedAt'),
      dataIndex: 'createdAt',
      sorter: true,
      render: (value: string) => dayjs(value).format('lll'),
    },
  ];

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex>
        <BAIGraphQLPropertyFilter<AdminSchedulingProfileFilter>
          filterProperties={[
            {
              key: 'name',
              propertyLabel: t('schedulingProfile.Name'),
              type: 'string',
            },
          ]}
          value={filter}
          onChange={(value) => setFilter(value)}
        />
      </BAIFlex>
      <BAITable
        scroll={{ x: 'max-content' }}
        rowKey="entityId"
        columns={columns}
        dataSource={adminSchedulingProfiles.items}
        loading={isPendingRefetch || deferredVariables !== queryVariables}
        order={order}
        onChangeOrder={setOrder}
        pagination={{
          ...tablePaginationOption,
          total: adminSchedulingProfiles.totalCount,
          onChange: (current, pageSize) => {
            setTablePaginationOption({ current, pageSize });
          },
        }}
      />
      <BAIUnmountAfterClose>
        <SchedulingProfileCreateModal
          open={isCloneOpen}
          sourceProfileFrgmt={cloningProfile}
          onRequestClose={() => setIsCloneOpen(false)}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <BAIDeleteConfirmModal
          open={isDeleteOpen}
          title={t('schedulingProfile.DeleteProfile')}
          target={t('resourceGroup.SchedulingProfile')}
          items={
            deletingProfile
              ? [
                  {
                    key: deletingProfile.entityId,
                    label: deletingProfile.name,
                  },
                ]
              : []
          }
          requireConfirmInput
          confirmText={deletingProfile?.name ?? ''}
          confirmLoading={isInFlightDelete}
          extraContent={
            deleteError ? (
              <BAIAlert
                type="error"
                showIcon
                title={t('schedulingProfile.FailedToDelete')}
                description={deleteError}
              />
            ) : null
          }
          onOk={() => {
            if (!deletingProfile) return;
            setDeleteError(null);
            commitDelete({
              variables: { id: deletingProfile.entityId },
              onCompleted: (_response, errors) => {
                if (errors && errors.length > 0) {
                  setDeleteError(_.map(errors, 'message').join('\n'));
                  return;
                }
                setIsDeleteOpen(false);
                message.success(t('schedulingProfile.ProfileDeleted'));
                // The last row of a page leaves an empty page behind.
                if (
                  adminSchedulingProfiles.items.length === 1 &&
                  tablePaginationOption.current > 1
                ) {
                  setTablePaginationOption({
                    current: tablePaginationOption.current - 1,
                  });
                }
                startRefetchTransition(() => {
                  updateFetchKey();
                });
              },
              onError: (error) => setDeleteError(getErrorMessage(error)),
            });
          }}
          onCancel={() => setIsDeleteOpen(false)}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default SchedulingProfileList;
