/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AdminModelCardBulkDeleteFolderMutation } from '../../../__generated__/AdminModelCardBulkDeleteFolderMutation.graphql';
import type { AdminModelCardBulkDeleteMutation } from '../../../__generated__/AdminModelCardBulkDeleteMutation.graphql';
import type { AdminModelCardBulkPurgeWithFolderMutation } from '../../../__generated__/AdminModelCardBulkPurgeWithFolderMutation.graphql';
import type { AdminModelCardDeleteFolderMutation } from '../../../__generated__/AdminModelCardDeleteFolderMutation.graphql';
import type { AdminModelCardDeleteMutation } from '../../../__generated__/AdminModelCardDeleteMutation.graphql';
import type { AdminModelCardPurgeWithFolderMutation } from '../../../__generated__/AdminModelCardPurgeWithFolderMutation.graphql';
import type {
  AdminModelCardQuery as AdminModelCardQueryType,
  AdminModelCardQuery$data,
  ModelCardOrderBy,
  ScopedModelCardFilter,
} from '../../../__generated__/AdminModelCardQuery.graphql';
import { App } from '../../../app-shim';
import { useFolderExplorerOpener } from '../../../components/FolderExplorerOpener';
import VFolderNodeIdenticonV2 from '../../../components/VFolderNodeIdenticonV2';
import {
  convertFirstV2OrderByToString,
  convertToV2OrderBy,
  handleRowSelectionChange,
} from '../../../helper';
import { buildPath } from '../../../helper/pathBuilder';
import { useSetBAINotification } from '../../../hooks/useBAINotification';
import AdminModelCardSettingModal from './AdminModelCardSettingModal';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIAdminProjectSelect,
  BAIAlert,
  BAIBulkErrorModal,
  BAIButton,
  BAIColumnType,
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAILink,
  BAINameActionCell,
  BAISelectionLabel,
  BAITable,
  BAIText,
  BAIUnmountAfterClose,
  filterOutEmpty,
  filterOutNullAndUndefined,
  isValidUUID,
  tokenColorForTagColor,
  useBAILogger,
  type BAITableSettings,
  BAICheckboxInput,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { CircleAlert, PlusIcon, SquarePenIcon, Trash2 } from 'lucide-react';
import React, { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  PreloadedQuery,
  UseQueryLoaderLoadQueryOptions,
  graphql,
  useMutation,
  usePreloadedQuery,
} from 'react-relay';

type ModelCardNode = NonNullable<
  AdminModelCardQuery$data['scopedModelCards']['items'][number]
>;

/** One model card the bulk purge did not delete, for `BAIBulkErrorModal`. */
interface BulkDeleteFailure {
  key: string;
  name: string;
  message: string;
}

// The v2 order input offers these three keys.
const availableModelCardSorterKeys = [
  'name',
  'createdAt',
  'updatedAt',
] as const;

/**
 * `order` is `[-]<camelCaseKey>`; a key the table cannot sort by is dropped.
 * Shared with `AdminDeploymentPage`, which sanitizes URL-supplied `order`
 * before the tab's first query runs.
 */
export const sanitizeModelCardOrder = (
  order: string | null | undefined,
): string | null => {
  if (!order) return null;
  const key = order.startsWith('-') ? order.slice(1) : order;
  return _.includes(availableModelCardSorterKeys, key) ? order : null;
};

export const AdminModelCardQuery = graphql`
  query AdminModelCardQuery(
    $filter: ScopedModelCardFilter
    $orderBy: [ModelCardOrderBy!]
    $limit: Int
    $offset: Int
    $domainId: UUID!
  ) {
    scopedModelCards(
      scope: { domainIds: [$domainId] }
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
        vfolderId
        vfolder {
          id
          name
          ...VFolderNodeIdenticonV2Fragment
        }
        projectId
        project {
          id
          name
        }
        accessLevel
        createdAt
        updatedAt
        title
        category
        task
        ...AdminModelCardSettingModalFragment
      }
    }
    scopedProjects(
      scope: { domainIds: [$domainId] }
      filter: { type: { equals: MODEL_STORE } }
      limit: 1
    ) {
      items {
        id
        entityId
        name
      }
    }
  }
`;

export interface AdminModelCardProps {
  queryRef: PreloadedQuery<AdminModelCardQueryType>;
  /** The user's conditions, without the page's domain scoping. */
  filter?: ScopedModelCardFilter;
  onReload: (
    variables: AdminModelCardQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
  tableSettings: BAITableSettings;
}

const AdminModelCard: React.FC<AdminModelCardProps> = ({
  queryRef,
  filter,
  onReload,
  tableSettings,
}) => {
  'use memo';

  const { t } = useTranslation();
  const { message } = App.useApp();
  const { token } = useTheme();
  const { logger } = useBAILogger();
  const { upsertNotification } = useSetBAINotification();
  const { generateFolderPath } = useFolderExplorerOpener();

  const [isSettingModalOpen, setIsSettingModalOpen] = useState(false);
  const [editingModelCardId, setEditingModelCardId] = useState<string | null>(
    null,
  );
  const [selectedModelCards, setSelectedModelCards] = useState<ModelCardNode[]>(
    [],
  );
  const [deletingModelCard, setDeletingModelCard] =
    useState<ModelCardNode | null>(null);
  const [alsoDeleteFolder, setAlsoDeleteFolder] = useState(false);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);
  const [alsoDeleteFoldersBulk, setAlsoDeleteFoldersBulk] = useState(false);
  const [bulkDeleteFailures, setBulkDeleteFailures] = useState<
    BulkDeleteFailure[]
  >([]);

  const order = convertFirstV2OrderByToString(queryRef.variables.orderBy);
  const pageSize = queryRef.variables.limit ?? 10;
  const offset = queryRef.variables.offset ?? 0;
  const current = pageSize ? Math.floor(offset / pageSize) + 1 : 1;

  const deferredQueryRef = useDeferredValue(queryRef);
  const isRefetching = deferredQueryRef !== queryRef;

  const { scopedModelCards, scopedProjects } =
    usePreloadedQuery<AdminModelCardQueryType>(
      AdminModelCardQuery,
      deferredQueryRef,
    );
  const modelStoreProject = scopedProjects.items[0];

  const [commitDeleteModelCard] = useMutation<AdminModelCardDeleteMutation>(
    graphql`
      mutation AdminModelCardDeleteMutation($id: UUID!) {
        purgeModelCard(id: $id) {
          entityId
        }
      }
    `,
  );

  // With the folder: soft delete it, then purge it together with the cards
  // that point to it.
  const [commitDeleteFolder] = useMutation<AdminModelCardDeleteFolderMutation>(
    graphql`
      mutation AdminModelCardDeleteFolderMutation($vfolderId: UUID!) {
        deleteVFolder(id: $vfolderId) {
          entityId
          state
          desiredState
        }
      }
    `,
  );

  const [commitPurgeWithFolder] =
    useMutation<AdminModelCardPurgeWithFolderMutation>(graphql`
      mutation AdminModelCardPurgeWithFolderMutation(
        $vfolderId: UUID!
        $input: PurgeVFolderInput
      ) {
        purgeVFolder(id: $vfolderId, input: $input) {
          entityId
          state
          desiredState
        }
      }
    `);

  const [commitBulkDeleteModelCards, isBulkDeleteInFlight] =
    useMutation<AdminModelCardBulkDeleteMutation>(graphql`
      mutation AdminModelCardBulkDeleteMutation(
        $input: PartialBulkPurgeModelCardInput!
      ) {
        partialBulkPurgeModelCard(input: $input) {
          successes {
            entityId
          }
          failed {
            id
            message
          }
        }
      }
    `);

  const [commitBulkDeleteFolders, isBulkDeleteFoldersInFlight] =
    useMutation<AdminModelCardBulkDeleteFolderMutation>(graphql`
      mutation AdminModelCardBulkDeleteFolderMutation(
        $input: PartialBulkDeleteVFolderInput!
      ) {
        partialBulkDeleteVFolder(input: $input) {
          successes {
            entityId
            state
            desiredState
          }
          failed {
            id
            message
          }
        }
      }
    `);

  const [commitBulkPurgeWithFolders, isBulkPurgeWithFoldersInFlight] =
    useMutation<AdminModelCardBulkPurgeWithFolderMutation>(graphql`
      mutation AdminModelCardBulkPurgeWithFolderMutation(
        $input: PartialBulkPurgeVFolderInput!
      ) {
        partialBulkPurgeVFolder(input: $input) {
          successes {
            entityId
            state
            desiredState
          }
          failed {
            id
            message
          }
        }
      }
    `);

  const isBulkDeleteBusy =
    isBulkDeleteInFlight ||
    isBulkDeleteFoldersInFlight ||
    isBulkPurgeWithFoldersInFlight;

  // A response with GraphQL errors rejects with the first message.
  const rejectOnErrors = (
    errors: ReadonlyArray<{ message?: string }> | null | undefined,
    reject: (reason: Error) => void,
  ) => {
    if (errors && errors.length > 0) {
      reject(new Error(errors[0]?.message || t('general.ErrorOccurred')));
      return true;
    }
    return false;
  };

  const deleteFolderAndPurge = (vfolderId: string) =>
    new Promise<void>((resolve, reject) => {
      commitDeleteFolder({
        variables: { vfolderId },
        onCompleted: (_data, errors) => {
          if (rejectOnErrors(errors, reject)) return;
          commitPurgeWithFolder({
            variables: { vfolderId, input: { cascadeModelCard: true } },
            onCompleted: (_purged, purgeErrors) => {
              if (rejectOnErrors(purgeErrors, reject)) return;
              resolve();
            },
            onError: reject,
          });
        },
        onError: reject,
      });
    });

  const bulkDeleteFolders = (vfolderIds: string[]) =>
    new Promise<AdminModelCardBulkDeleteFolderMutation['response']>(
      (resolve, reject) => {
        commitBulkDeleteFolders({
          variables: { input: { ids: vfolderIds } },
          onCompleted: (data, errors) => {
            if (!rejectOnErrors(errors, reject)) resolve(data);
          },
          onError: reject,
        });
      },
    );

  const bulkPurgeFolders = (vfolderIds: string[]) =>
    new Promise<AdminModelCardBulkPurgeWithFolderMutation['response']>(
      (resolve, reject) => {
        commitBulkPurgeWithFolders({
          variables: { input: { ids: vfolderIds, cascadeModelCard: true } },
          onCompleted: (data, errors) => {
            if (!rejectOnErrors(errors, reject)) resolve(data);
          },
          onError: reject,
        });
      },
    );

  const handleDeleteModelCard = (modelCard: ModelCardNode) => {
    setDeletingModelCard(modelCard);
  };

  const handleBulkDelete = () => {
    if (selectedModelCards.length === 0) return;
    setIsBulkDeleteOpen(true);
  };

  // Keeps the failed cards selected for a retry and lists them with their reasons.
  const reportBulkDeleteFailures = (
    failures: BulkDeleteFailure[],
    successCount: number,
  ) => {
    const failedIds = new Set(failures.map((f) => f.key));
    message.error(
      t('adminModelCard.BulkDeletePartiallyCompleted', {
        successCount,
        failureCount: failures.length,
      }),
    );
    setSelectedModelCards(
      selectedModelCards.filter((mc) => failedIds.has(mc.entityId)),
    );
    setBulkDeleteFailures(failures);
  };

  // A rejected request deleted nothing, so every selected card counts as failed.
  const reportBulkDeleteRejected = (errorMessage?: string) => {
    reportBulkDeleteFailures(
      selectedModelCards.map((mc) => ({
        key: mc.entityId,
        name: mc.name,
        message: errorMessage || t('general.ErrorOccurred'),
      })),
      0,
    );
  };

  const handleOpenEditModal = (modelCard: ModelCardNode) => {
    setEditingModelCardId(modelCard.id);
    setIsSettingModalOpen(true);
  };

  const handleOpenCreateModal = () => {
    setEditingModelCardId(null);
    setIsSettingModalOpen(true);
  };

  const modelCards = scopedModelCards.items;

  const editingModelCard = editingModelCardId
    ? modelCards.find((mc) => mc.id === editingModelCardId)
    : null;

  const columns: BAIColumnType<ModelCardNode>[] = filterOutEmpty([
    {
      key: 'name',
      title: t('adminModelCard.Name'),
      dataIndex: 'name',
      sorter: true,
      fixed: 'left' as const,
      render: (name, modelCard) => (
        <BAINameActionCell
          title={name}
          showActions="always"
          actions={[
            {
              key: 'edit',
              title: t('button.Edit'),
              icon: <SquarePenIcon />,
              onClick: () => handleOpenEditModal(modelCard),
            },
            {
              key: 'delete',
              title: t('button.Delete'),
              icon: <Trash2 size="1em" />,
              type: 'danger' as const,
              onClick: () => handleDeleteModelCard(modelCard),
            },
          ]}
        />
      ),
    },
    {
      key: 'title',
      title: t('adminModelCard.Title'),
      render: (_, record) =>
        record.title ? (
          <Text maxLines={1} style={{ maxWidth: 200 }}>
            {record.title}
          </Text>
        ) : (
          '-'
        ),
    },
    {
      key: 'category',
      title: t('modelStore.Category'),
      render: (_, record) => record.category || '-',
    },
    {
      key: 'task',
      title: t('modelStore.Task'),
      render: (_, record) => record.task || '-',
    },
    {
      key: 'accessLevel',
      title: t('adminModelCard.AccessLevel'),
      dataIndex: 'accessLevel',
      render: (accessLevel) => (
        <Token
          color={tokenColorForTagColor(
            accessLevel === 'PUBLIC' ? 'green' : 'default',
          )}
          label={
            accessLevel === 'PUBLIC'
              ? t('adminModelCard.Public')
              : t('adminModelCard.Private')
          }
        />
      ),
    },
    {
      key: 'projectId',
      title: t('adminModelCard.Project'),
      dataIndex: 'projectId',
      // Fall back to the raw UUID when the project name does not resolve.
      render: (projectId, record) => {
        const projectName = record.project?.name;
        if (!projectName) {
          return (
            <BAIText
              copyable
              ellipsis={{ tooltip: true }}
              style={{ maxWidth: 150 }}
            >
              {projectId}
            </BAIText>
          );
        }
        return (
          <BAIText
            ellipsis={{ tooltip: projectName }}
            style={{ maxWidth: 150 }}
          >
            {projectName}
          </BAIText>
        );
      },
    },
    {
      key: 'createdAt',
      title: t('general.CreatedAt'),
      dataIndex: 'createdAt',
      sorter: true,
      render: (createdAt) =>
        createdAt ? dayjs(createdAt).format('YYYY-MM-DD HH:mm') : '-',
    },
    {
      key: 'updatedAt',
      title: t('general.ModifiedAt'),
      dataIndex: 'updatedAt',
      sorter: true,
      defaultHidden: true,
      render: (updatedAt) =>
        updatedAt ? dayjs(updatedAt).format('YYYY-MM-DD HH:mm') : '-',
    },
  ]);

  return (
    <BAIFlex direction="column" align="stretch" gap={'sm'}>
      <BAIFlex justify="between" wrap="wrap" gap={'sm'}>
        <BAIFlex gap={'sm'} align="start" wrap="wrap" style={{ flexShrink: 1 }}>
          <BAIGraphQLPropertyFilter<ScopedModelCardFilter>
            filterProperties={[
              {
                key: 'name',
                propertyLabel: t('adminModelCard.Name'),
                type: 'string',
              },
              {
                key: 'title',
                propertyLabel: t('adminModelCard.Title'),
                type: 'string',
              },
              {
                key: 'category',
                propertyLabel: t('modelStore.Category'),
                type: 'string',
              },
              {
                key: 'task',
                propertyLabel: t('modelStore.Task'),
                type: 'string',
              },
              {
                key: 'projectId',
                propertyLabel: t('adminModelCard.Project'),
                type: 'uuid' as const,
                rule: {
                  message: t('project.ProjectIDFilterRuleMessage'),
                  validate: (value) => isValidUUID(value),
                },
                renderInput: ({ onAddCondition, value, isDisabled }) => (
                  <BAIAdminProjectSelect
                    label={t('adminModelCard.Project')}
                    isLabelHidden
                    // A model card belongs to a MODEL_STORE project.
                    filter={{ type: { equals: 'MODEL_STORE' } }}
                    value={value}
                    isDisabled={isDisabled}
                    onChange={(next, option) =>
                      onAddCondition(
                        next as string | undefined,
                        Array.isArray(option)
                          ? option[0]?.label
                          : option?.label,
                      )
                    }
                  />
                ),
              },
              // TODO(needs-backend): the model card filter has no storage
              // volume key, so the storage host filter is gone.
              {
                key: 'accessLevel',
                propertyLabel: t('adminModelCard.AccessLevel'),
                type: 'enum',
                strictSelection: true,
                options: [
                  { label: t('adminModelCard.Public'), value: 'PUBLIC' },
                  { label: t('adminModelCard.Private'), value: 'INTERNAL' },
                ],
              },
              {
                key: 'createdAt',
                propertyLabel: t('general.CreatedAt'),
                type: 'datetime',
                defaultOperator: 'after',
              },
            ]}
            value={filter}
            onChange={(value) => {
              onReload(
                {
                  ...queryRef.variables,
                  filter: value ?? undefined,
                  offset: 0,
                },
                { fetchPolicy: 'network-only' },
              );
            }}
          />
        </BAIFlex>
        <BAIFlex gap={'xs'}>
          {selectedModelCards.length > 0 && (
            <>
              <BAISelectionLabel
                count={selectedModelCards.length}
                onClearSelection={() => setSelectedModelCards([])}
              />
              <BAIButton
                icon={
                  <Trash2
                    style={{ color: token('--color-error') }}
                    size="1em"
                  />
                }
                onClick={handleBulkDelete}
                loading={isBulkDeleteBusy}
              />
            </>
          )}
          <BAIFetchKeyButton
            loading={isRefetching}
            onChange={() =>
              onReload(queryRef.variables, { fetchPolicy: 'network-only' })
            }
          />
          <BAIButton
            type="primary"
            icon={<PlusIcon />}
            onClick={handleOpenCreateModal}
          >
            {t('adminModelCard.CreateModelCard')}
          </BAIButton>
        </BAIFlex>
      </BAIFlex>
      <BAITable<ModelCardNode>
        scroll={{ x: 'max-content' }}
        rowKey="id"
        dataSource={modelCards as ModelCardNode[]}
        columns={columns}
        loading={isRefetching}
        order={order}
        rowSelection={{
          type: 'checkbox',
          preserveSelectedRowKeys: true,
          onChange: (selectedRowKeys) => {
            handleRowSelectionChange(
              selectedRowKeys,
              filterOutNullAndUndefined(modelCards),
              setSelectedModelCards,
            );
          },
          selectedRowKeys: _.map(selectedModelCards, (i) => i.id),
        }}
        onChangeOrder={(order) => {
          onReload(
            {
              ...queryRef.variables,
              orderBy: convertToV2OrderBy<ModelCardOrderBy>(order),
              offset: 0,
            },
            { fetchPolicy: 'network-only' },
          );
        }}
        tableSettings={tableSettings}
        pagination={{
          pageSize,
          current,
          total: scopedModelCards.totalCount,
          onChange: (nextCurrent, nextPageSize) => {
            onReload(
              {
                ...queryRef.variables,
                limit: nextPageSize,
                offset: nextCurrent > 1 ? (nextCurrent - 1) * nextPageSize : 0,
              },
              { fetchPolicy: 'network-only' },
            );
          },
        }}
      />
      <BAIUnmountAfterClose>
        <AdminModelCardSettingModal
          open={isSettingModalOpen}
          modelCardFrgmt={editingModelCard ?? null}
          modelStoreProject={
            modelStoreProject
              ? { id: modelStoreProject.entityId, name: modelStoreProject.name }
              : null
          }
          onRequestClose={(success) => {
            setIsSettingModalOpen(false);
            setEditingModelCardId(null);
            // A create adds a new row the offset query can't know about, so it
            // needs a refetch. An update returns every field, so Relay merges
            // the record by id into the store and the list reflects it
            // without one.
            if (success && editingModelCard === null) {
              onReload(queryRef.variables, { fetchPolicy: 'network-only' });
            }
          }}
        />
      </BAIUnmountAfterClose>
      <BAIDeleteConfirmModal
        open={!!deletingModelCard}
        items={
          deletingModelCard
            ? [{ key: deletingModelCard.id, label: deletingModelCard.name }]
            : []
        }
        title={t('adminModelCard.DeleteModelCard')}
        description={t('adminModelCard.ConfirmDelete', {
          name: deletingModelCard?.name,
        })}
        requireConfirmInput
        extraContent={
          <BAIFlex direction="column" align="stretch" gap="xs">
            <BAIFlex align="start" gap="xs">
              <Tooltip
                content={t('adminModelCard.AlsoDeleteModelFolderTooltip')}
              >
                <BAICheckboxInput
                  value={alsoDeleteFolder}
                  onChange={(checked) => setAlsoDeleteFolder(checked)}
                >
                  {t('adminModelCard.AlsoDeleteModelFolder')}
                </BAICheckboxInput>
              </Tooltip>
              {deletingModelCard?.vfolder && (
                <span>
                  {'('}
                  <VFolderNodeIdenticonV2
                    vfolderNodeIdenticonFrgmt={deletingModelCard.vfolder}
                    style={{
                      display: 'inline-block',
                      verticalAlign: 'middle',
                      marginInline: token('--spacing-1'),
                    }}
                  />
                  <BAILink
                    to={generateFolderPath(deletingModelCard.vfolderId)}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {deletingModelCard.vfolder.name}
                  </BAILink>
                  {')'}
                </span>
              )}
            </BAIFlex>
            {alsoDeleteFolder && (
              <BAIAlert
                type="error"
                icon={<CircleAlert size="1em" />}
                showIcon
                description={t(
                  'adminModelCard.AlsoDeleteModelFolderCascadeWarning',
                )}
              />
            )}
          </BAIFlex>
        }
        onOk={async () => {
          if (!deletingModelCard) return;
          const vfolderId = deletingModelCard.vfolderId;
          const folderName = deletingModelCard.vfolder?.name;
          const folderTrashSearch = new URLSearchParams({
            statusCategory: 'deleted',
            filter: folderName
              ? `name == "${folderName}"`
              : `id == "${vfolderId}"`,
          }).toString();

          try {
            if (alsoDeleteFolder) {
              await deleteFolderAndPurge(vfolderId);
            } else {
              await new Promise<void>((resolve, reject) => {
                commitDeleteModelCard({
                  variables: { id: deletingModelCard.entityId },
                  onCompleted: (_data, errors) => {
                    if (!rejectOnErrors(errors, reject)) resolve();
                  },
                  onError: reject,
                });
              });
            }
          } catch (error) {
            logger.error(error);
            message.error(
              (error as Error)?.message || t('general.ErrorOccurred'),
            );
            // Keeps the modal open for a retry.
            throw error;
          }

          if (alsoDeleteFolder) {
            upsertNotification({
              type: 'success',
              message: t('adminModelCard.ModelCardAndFolderDeleted'),
              to: {
                pathname: buildPath('admin', 'data'),
                search: folderTrashSearch,
              },
              toText: t('adminModelCard.GoToTrash'),
              open: true,
              extraData: null,
            });
          } else {
            message.success(t('adminModelCard.ModelCardDeletedFolderKept'));
          }

          setDeletingModelCard(null);
          setAlsoDeleteFolder(false);
          onReload(queryRef.variables, { fetchPolicy: 'network-only' });
        }}
        onCancel={() => {
          setDeletingModelCard(null);
          setAlsoDeleteFolder(false);
        }}
      />
      <BAIDeleteConfirmModal
        open={isBulkDeleteOpen}
        confirmLoading={isBulkDeleteBusy}
        items={selectedModelCards.map((mc) => ({
          key: mc.id,
          label: mc.name,
        }))}
        title={t('adminModelCard.BulkDeleteModelCards')}
        description={t('adminModelCard.ConfirmBulkDelete', {
          count: selectedModelCards.length,
        })}
        extraContent={
          <BAIFlex direction="column" align="stretch" gap="xs">
            <BAIFlex align="center" gap="xs">
              <Tooltip
                content={t('adminModelCard.AlsoDeleteModelFolderTooltip')}
              >
                <BAICheckboxInput
                  value={alsoDeleteFoldersBulk}
                  onChange={(checked) => setAlsoDeleteFoldersBulk(checked)}
                >
                  {t('adminModelCard.AlsoDeleteModelFolders')}
                </BAICheckboxInput>
              </Tooltip>
            </BAIFlex>
            {alsoDeleteFoldersBulk && (
              <BAIAlert
                type="error"
                icon={<CircleAlert size="1em" />}
                showIcon
                description={t(
                  'adminModelCard.AlsoDeleteModelFoldersCascadeWarning',
                )}
              />
            )}
          </BAIFlex>
        }
        onOk={async () => {
          const closeBulkDelete = () => {
            setAlsoDeleteFoldersBulk(false);
            setIsBulkDeleteOpen(false);
          };
          let successCount = 0;
          let failures: BulkDeleteFailure[] = [];
          try {
            if (alsoDeleteFoldersBulk) {
              // Soft delete the folders, then purge the ones that went through
              // together with the cards that point to them. A folder may back
              // several selected cards.
              const cardsByFolder = _.groupBy(
                selectedModelCards,
                (mc) => mc.vfolderId,
              );
              const failuresOf = (
                failed: ReadonlyArray<{ id: string; message: string }>,
              ) =>
                _.flatMap(failed, (f) =>
                  (cardsByFolder[f.id] ?? []).map((mc) => ({
                    key: mc.entityId,
                    name: mc.name,
                    message: f.message,
                  })),
                );
              const deleted = await bulkDeleteFolders(_.keys(cardsByFolder));
              failures = failuresOf(deleted.partialBulkDeleteVFolder.failed);
              const deletedIds = deleted.partialBulkDeleteVFolder.successes.map(
                (v) => v.entityId,
              );
              if (deletedIds.length > 0) {
                const purged = await bulkPurgeFolders(deletedIds);
                failures = [
                  ...failures,
                  ...failuresOf(purged.partialBulkPurgeVFolder.failed),
                ];
                successCount = _.sumBy(
                  purged.partialBulkPurgeVFolder.successes,
                  (v) => cardsByFolder[v.entityId]?.length ?? 0,
                );
              }
            } else {
              const purged = await new Promise<
                AdminModelCardBulkDeleteMutation['response']
              >((resolve, reject) => {
                commitBulkDeleteModelCards({
                  variables: {
                    input: { ids: selectedModelCards.map((mc) => mc.entityId) },
                  },
                  onCompleted: (data, errors) => {
                    if (!rejectOnErrors(errors, reject)) resolve(data);
                  },
                  onError: reject,
                });
              });
              const { successes, failed } = purged.partialBulkPurgeModelCard;
              successCount = successes.length;
              failures = failed.map((f) => ({
                key: f.id,
                name:
                  selectedModelCards.find((mc) => mc.entityId === f.id)?.name ??
                  f.id,
                message: f.message,
              }));
            }
          } catch (error) {
            logger.error(error);
            // The cards the earlier step did not report stay with this error.
            if (successCount === 0 && failures.length === 0) {
              reportBulkDeleteRejected((error as Error)?.message);
            } else {
              const failedKeys = new Set(failures.map((f) => f.key));
              reportBulkDeleteFailures(
                [
                  ...failures,
                  ...selectedModelCards
                    .filter((mc) => !failedKeys.has(mc.entityId))
                    .map((mc) => ({
                      key: mc.entityId,
                      name: mc.name,
                      message:
                        (error as Error)?.message || t('general.ErrorOccurred'),
                    })),
                ],
                0,
              );
            }
            closeBulkDelete();
            return;
          }

          if (failures.length > 0) {
            reportBulkDeleteFailures(failures, successCount);
          } else if (alsoDeleteFoldersBulk) {
            upsertNotification({
              type: 'success',
              message: t(
                'adminModelCard.BulkDeleteModelCardsAndFoldersCompleted',
                { count: successCount },
              ),
              to: {
                pathname: buildPath('admin', 'data'),
                search: new URLSearchParams({
                  statusCategory: 'deleted',
                }).toString(),
              },
              toText: t('adminModelCard.GoToTrash'),
              open: true,
              extraData: null,
            });
            setSelectedModelCards([]);
          } else {
            message.success(
              t('adminModelCard.BulkDeleteCompleted', { count: successCount }),
            );
            setSelectedModelCards([]);
          }
          closeBulkDelete();
          // Only a deleted card changes the list.
          if (successCount > 0) {
            onReload(queryRef.variables, { fetchPolicy: 'network-only' });
          }
        }}
        onCancel={() => {
          setIsBulkDeleteOpen(false);
          setAlsoDeleteFoldersBulk(false);
        }}
      />
      <BAIBulkErrorModal<BulkDeleteFailure>
        open={bulkDeleteFailures.length > 0}
        columns={[
          { key: 'name', title: t('adminModelCard.Name'), dataIndex: 'name' },
          {
            key: 'message',
            title: t('data.folders.ErrorMessage'),
            dataIndex: 'message',
          },
        ]}
        dataSource={bulkDeleteFailures}
        onRequestClose={() => setBulkDeleteFailures([])}
      />
    </BAIFlex>
  );
};

export default AdminModelCard;
