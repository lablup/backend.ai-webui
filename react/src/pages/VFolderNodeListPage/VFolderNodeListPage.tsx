/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  ScopedVFolderFilter,
  VFolderNodeListPageQuery,
  VFolderOrderBy,
} from '../../__generated__/VFolderNodeListPageQuery.graphql';
import {
  VFolderNodeListPageRowsFragment$data,
  VFolderNodeListPageRowsFragment$key,
} from '../../__generated__/VFolderNodeListPageRowsFragment.graphql';
import AutoUpdateFetchKeyButton from '../../components/AutoUpdateFetchKeyButton';
import BAITabs from '../../components/BAITabs';
import DeleteForeverVFolderModalV2 from '../../components/DeleteForeverVFolderModalV2';
import DeleteVFolderModalV2 from '../../components/DeleteVFolderModalV2';
import FolderCreateModal from '../../components/FolderCreateModal';
import RestoreVFolderModalV2 from '../../components/RestoreVFolderModalV2';
import VFolderNodesV2, {
  VFOLDER_ORDER_FIELDS,
  VFOLDER_ORDER_FIELD_NAME_MAP,
  VFolderNodeInList,
} from '../../components/VFolderNodesV2';
import { handleRowSelectionChange } from '../../helper';
import {
  VFOLDER_STATE_FILTER_ACTIVE,
  VFOLDER_STATE_FILTER_TRASH,
  isDeletedCategory,
} from '../../helper/vfolderStatus';
import { useCurrentUserInfo } from '../../hooks/backendai';
import { useBAIOffsetPageStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import { useAccessibleProjects } from '../../hooks/useAccessibleProjects';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import { useCreateActionArrival } from '../../hooks/useCreateActionArrival';
import { useCurrentProjectValue } from '../../hooks/useCurrentProject';
import { useVFolderInvitations } from '../../hooks/useVFolderInvitations';
import { useVFolderStatePolling } from '../../hooks/useVFolderStatePolling';
import { useEffectiveLoginConfig } from '../../hooks/useWebUIConfig';
import { toProjectContext } from '../../types/projectContext';
import WebMCPVFolderListTools from './components/WebMCPVFolderListTools';
import { Button } from '@lablup/ui-common/Button';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Link } from '@lablup/ui-common/Link';
import { HStack, VStack } from '@lablup/ui-common/Stack';
import {
  BAICard,
  BAISkeleton,
  BAIGraphQLPropertyFilter,
  BAIEntityLabelBulkEditButton,
  BAISelectionLabel,
  BAITabCountBadge,
  filterOutEmpty,
  useToggle,
  toEntityLabelFilter,
  useIsLabelableEntityType,
  BAISegmentedControl,
  BAISegmentedControlItem,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { RotateCcwIcon, Trash2Icon, TrashIcon } from 'lucide-react';
import {
  parseAsString,
  parseAsStringLiteral,
  useQueryState,
  useQueryStates,
} from 'nuqs';
import React, {
  Suspense,
  useDeferredValue,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

type VFolderNodesType = VFolderNodeListPageRowsFragment$data['items'][number];

interface VFolderNodeListPageProps {}

const DEFAULT_ORDER = '-created_at';
const statusCategoryValues = ['active', 'deleted'] as const;
const modeValues = ['all', 'general', 'data', 'model'] as const;

const VFOLDER_STATES = [
  'CREATING',
  'READY',
  'FAILED',
  'DELETED',
  'PURGING',
] as const;

// Module constants so each mode's filter keeps a stable identity; a fresh object
// re-fires the deferred-value loading flash every render (FR-3594).
const USAGE_MODE_FILTERS: Partial<
  Record<(typeof modeValues)[number], ScopedVFolderFilter>
> = {
  general: { usageMode: { equals: 'GENERAL' } },
  data: { usageMode: { equals: 'DATA' } },
  model: { usageMode: { equals: 'MODEL' } },
};

const VFolderNodeListPage: React.FC<VFolderNodeListPageProps> = ({
  ...props
}) => {
  'use memo';

  const { t } = useTranslation();
  const isLabelable = useIsLabelableEntityType('vfolder');
  const currentProject = useCurrentProjectValue();
  const projectContext = toProjectContext(currentProject);
  const { personalProject } = useAccessibleProjects();
  const [currentUser] = useCurrentUserInfo();
  const loginConfig = useEffectiveLoginConfig();
  // Deferred, so a project's first invitation read does not suspend the page.
  const invitationProjectId = useDeferredValue(projectContext?.id ?? null);
  const [invitations] = useVFolderInvitations(
    invitationProjectId ? { id: invitationProjectId } : null,
  );
  const [, setInvitationOpen] = useQueryState(
    'invitation',
    parseAsString.withOptions({ history: 'replace' }),
  );

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.VFolderNodeListPage',
  );

  const [selectedFolderList, setSelectedFolderList] = useState<
    Array<VFolderNodesType>
  >([]);

  // Reset selectedRowKeys when currentProject changes
  const [prevProjectId, setPrevProjectId] = useState(currentProject.id);
  if (prevProjectId !== currentProject.id) {
    setPrevProjectId(currentProject.id);
    setSelectedFolderList([]);
  }

  const [
    isOpenCreateModal,
    { toggle: toggleCreateModal, setRight: openCreateModal },
  ] = useToggle(false);
  const [isOpenDeleteModal, { toggle: toggleDeleteModal }] = useToggle(false);
  const [isOpenRestoreModal, { toggle: toggleRestoreModal }] = useToggle(false);
  const [isOpenDeleteForeverModal, { toggle: toggleDeleteForeverModal }] =
    useToggle(false);

  // `current`, `pageSize`, `order` and `filter` live in the URL.
  const page = useBAIOffsetPageStateOnSearchParam<
    ScopedVFolderFilter,
    VFolderOrderBy
  >({
    pageSize: 10,
    order: DEFAULT_ORDER,
    orderFields: VFOLDER_ORDER_FIELDS,
    orderFieldNameMap: VFOLDER_ORDER_FIELD_NAME_MAP,
  });
  const {
    variables,
    queryOptions,
    tablePaginationOption,
    setTablePaginationOption,
    fetchKey,
    updateFetchKey,
  } = page;

  const [queryParams, setQuery] = useQueryStates(
    {
      statusCategory:
        parseAsStringLiteral(statusCategoryValues).withDefault('active'),
      mode: parseAsStringLiteral(modeValues).withDefault('all'),
    },
    { history: 'replace' },
  );

  // Each tab keeps its own mode, order, filter and page.
  const queryMapRef = useRef<
    Record<
      string,
      {
        mode: (typeof modeValues)[number];
        order?: string;
        filter?: ScopedVFolderFilter;
        tablePaginationOption: typeof tablePaginationOption;
      }
    >
  >({});
  useEffect(() => {
    queryMapRef.current[queryParams.statusCategory] = {
      mode: queryParams.mode,
      order: page.order,
      filter: page.filter,
      tablePaginationOption,
    };
  }, [
    queryParams.statusCategory,
    queryParams.mode,
    page.order,
    page.filter,
    tablePaginationOption,
  ]);

  const usageModeFilter = USAGE_MODE_FILTERS[queryParams.mode];

  const statusFilter =
    queryParams.statusCategory === 'deleted'
      ? VFOLDER_STATE_FILTER_TRASH
      : VFOLDER_STATE_FILTER_ACTIVE;

  // Built from literals and stable references only (no helper call): the
  // compiler keeps unknown calls with mutable arguments un-memoized.
  const combinedFilter: ScopedVFolderFilter = {
    AND: [
      statusFilter,
      ...(usageModeFilter ? [usageModeFilter] : []),
      ...(page.filter ? [page.filter] : []),
    ],
  };

  const refetchOnInvitationChange = useEffectEvent(() => {
    updateFetchKey();
  });
  useEffect(() => {
    refetchOnInvitationChange();
  }, [invitations.length]);

  useCreateActionArrival(openCreateModal);

  // The personal project lists the caller's own folders and those shared to
  // them (`myVFolders`); `scopedVFolders` reads the `project_id` column only, so
  // it never returns a shared folder. Another project lists its own folders.
  // TODO(needs-backend): a folder shared to a project is in no v2 list.
  const isMine = !projectContext || projectContext.id === personalProject?.id;
  const vfolderScope = projectContext
    ? { projectIds: [projectContext.id] }
    : { userIds: [currentUser.uuid] };

  const queryVariables = {
    isMine,
    scope: vfolderScope,
    limit: variables.limit,
    offset: variables.offset,
    filter: combinedFilter,
    orderBy: variables.orderBy,
    filterForActiveCount: VFOLDER_STATE_FILTER_ACTIVE,
    filterForDeletedCount: VFOLDER_STATE_FILTER_TRASH,
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const queryData = useLazyLoadQuery<VFolderNodeListPageQuery>(
    graphql`
      query VFolderNodeListPageQuery(
        $isMine: Boolean!
        $scope: VFolderScope!
        $limit: Int!
        $offset: Int!
        $filter: ScopedVFolderFilter
        $orderBy: [VFolderOrderBy!]
        $filterForActiveCount: ScopedVFolderFilter
        $filterForDeletedCount: ScopedVFolderFilter
      ) {
        scoped: scopedVFolders(
          scope: $scope
          limit: $limit
          offset: $offset
          filter: $filter
          orderBy: $orderBy
        ) @skip(if: $isMine) {
          ...VFolderNodeListPageRowsFragment
        }
        mine: myVFolders(
          limit: $limit
          offset: $offset
          filter: $filter
          orderBy: $orderBy
        ) @include(if: $isMine) {
          ...VFolderNodeListPageRowsFragment
        }
        active: scopedVFolders(scope: $scope, filter: $filterForActiveCount)
          @skip(if: $isMine) {
          totalCount
        }
        deleted: scopedVFolders(scope: $scope, filter: $filterForDeletedCount)
          @skip(if: $isMine) {
          totalCount
        }
        myActive: myVFolders(filter: $filterForActiveCount)
          @include(if: $isMine) {
          totalCount
        }
        myDeleted: myVFolders(filter: $filterForDeletedCount)
          @include(if: $isMine) {
          totalCount
        }
      }
    `,
    deferredQueryVariables,
    queryOptions,
  );
  const scopedVFolders = useFragment<VFolderNodeListPageRowsFragment$key>(
    graphql`
      fragment VFolderNodeListPageRowsFragment on VFolderPage {
        items {
          id @required(action: THROW)
          entityId
          name
          vfolderState: state
          vfolderDesiredState: desiredState
          ...VFolderNodesV2Fragment
          ...WebMCPVFolderListToolsFragment
          ...DeleteVFolderModalV2Fragment
          ...DeleteForeverVFolderModalV2Fragment
          ...RestoreVFolderModalV2Fragment
        }
        totalCount
      }
    `,
    (deferredQueryVariables.isMine ? queryData.mine : queryData.scoped) ?? null,
  ) ?? { items: [], totalCount: 0 };
  const folderCounts = deferredQueryVariables.isMine
    ? { active: queryData.myActive, deleted: queryData.myDeleted }
    : { active: queryData.active, deleted: queryData.deleted };

  const vfolderNodes = scopedVFolders.items;

  // A folder being created or purged reaches its next state without a click.
  useVFolderStatePolling(vfolderNodes, () => updateFetchKey());

  return (
    <VStack align="stretch" gap={5} {...props}>
      <BAICard
        title={t('data.Folders')}
        extra={
          <Button
            variant="primary"
            label={t('data.CreateFolder')}
            onClick={() => {
              toggleCreateModal();
            }}
          />
        }
      >
        <BAITabs
          activeKey={queryParams.statusCategory}
          onChange={(key: string) => {
            const storedQuery = queryMapRef.current[key];
            setQuery({
              statusCategory: key as 'active' | 'deleted',
              mode: storedQuery?.mode ?? 'all',
            });
            page.setOrder(storedQuery?.order);
            page.setFilter(storedQuery?.filter);
            setTablePaginationOption(
              storedQuery?.tablePaginationOption ?? { current: 1 },
            );
            setSelectedFolderList([]);
          }}
          tabBarExtraContent={
            invitations.length > 0 ? (
              <Link
                href="#"
                onClick={(e: React.MouseEvent) => {
                  e.preventDefault();
                  setInvitationOpen('true');
                }}
              >
                {`${t('data.invitation.PendingInvitations')} (${invitations.length})`}
              </Link>
            ) : undefined
          }
          items={(
            [
              ['active', t('data.Active')],
              ['deleted', t('data.folders.TrashBin')],
            ] as const
          ).map(([key, label]) => ({
            key,
            label,
            endContent: (
              <BAITabCountBadge
                count={folderCounts[key]?.totalCount}
                selected={queryParams.statusCategory === key}
              />
            ),
          }))}
        />
        <VStack align="stretch" gap={3}>
          <HStack justify="between" wrap="wrap" gap={3}>
            <HStack gap={3} align="start" style={{ flexShrink: 1 }} wrap="wrap">
              <BAISegmentedControl
                value={queryParams.mode}
                onChange={(value) => {
                  setQuery({ mode: value as typeof queryParams.mode });
                  setTablePaginationOption({ current: 1 });
                  setSelectedFolderList([]);
                }}
              >
                {filterOutEmpty([
                  { label: t('data.All'), value: 'all' },
                  { label: t('data.General'), value: 'general' },
                  loginConfig.fasttrackEndpoint && {
                    label: t('data.Pipeline'),
                    value: 'data',
                  },
                  loginConfig.enableModelFolders && {
                    label: t('data.Models'),
                    value: 'model',
                  },
                ]).map((option) => (
                  <BAISegmentedControlItem
                    key={option.value}
                    value={option.value}
                    label={option.label}
                  />
                ))}
              </BAISegmentedControl>
              <BAIGraphQLPropertyFilter<ScopedVFolderFilter>
                data-testid="vfolder-filter"
                // TODO(needs-backend): `ScopedVFolderFilter` has no ownership_type,
                // permission, quota_scope_id or storage volume name filter.
                filterProperties={[
                  {
                    key: 'name',
                    propertyLabel: t('data.folders.Name'),
                    type: 'string',
                  },
                  {
                    key: 'state',
                    propertyLabel: t('data.folders.Status'),
                    type: 'enum',
                    strictSelection: true,
                    defaultOperator: 'equals',
                    options: _.map([...VFOLDER_STATES], (state) => ({
                      label: state,
                      value: state,
                    })),
                  },
                  {
                    key: 'cloneable',
                    propertyLabel: t('data.folders.Cloneable'),
                    type: 'boolean',
                  },
                  {
                    key: 'autoMounts.exists',
                    propertyLabel: t('autoMount.AutoMount'),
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
                value={page.filter}
                onChange={(value) => {
                  page.setFilter(value);
                  setSelectedFolderList([]);
                }}
              />
            </HStack>
            <HStack gap={2}>
              {selectedFolderList.length > 0 &&
                queryParams.statusCategory === 'active' && (
                  <HStack gap={1} align="center">
                    <BAISelectionLabel
                      count={selectedFolderList.length}
                      onClearSelection={() => setSelectedFolderList([])}
                    />
                    <BAIEntityLabelBulkEditButton
                      entityType="vfolder"
                      targets={selectedFolderList.map((folder) => ({
                        entityId: folder.entityId,
                        name: folder.name,
                      }))}
                      onLabelsChanged={() => updateFetchKey()}
                    />
                    <IconButton
                      label={t('data.folders.MoveToTrash')}
                      tooltip={t('data.folders.MoveToTrash')}
                      icon={<TrashIcon color="var(--color-error)" />}
                      variant="ghost"
                      onClick={() => {
                        toggleDeleteModal();
                      }}
                    />
                  </HStack>
                )}
              {selectedFolderList.length > 0 &&
                queryParams.statusCategory === 'deleted' && (
                  <HStack gap={1} align="center">
                    <BAISelectionLabel
                      count={selectedFolderList.length}
                      onClearSelection={() => setSelectedFolderList([])}
                    />
                    <IconButton
                      label={t('data.folders.Restore')}
                      tooltip={t('data.folders.Restore')}
                      icon={<RotateCcwIcon />}
                      variant="ghost"
                      onClick={() => {
                        toggleRestoreModal();
                      }}
                    />
                    <IconButton
                      label={t('data.folders.Delete')}
                      tooltip={t('data.folders.Delete')}
                      icon={<Trash2Icon color="var(--color-error)" />}
                      variant="ghost"
                      onClick={() => {
                        toggleDeleteForeverModal();
                      }}
                    />
                  </HStack>
                )}
              <AutoUpdateFetchKeyButton
                settingId="vfolder-list"
                loading={
                  deferredQueryVariables !== queryVariables ||
                  queryOptions.fetchKey !== fetchKey
                }
                value={fetchKey}
                onChange={(newFetchKey) => {
                  updateFetchKey(newFetchKey);
                }}
              />
            </HStack>
          </HStack>
          <WebMCPVFolderListTools
            vfoldersFrgmt={vfolderNodes}
            columnOverrides={columnOverrides}
            page={tablePaginationOption.current}
            pageSize={tablePaginationOption.pageSize}
            total={scopedVFolders.totalCount}
            pending={deferredQueryVariables !== queryVariables}
            viewParams={{
              ...queryParams,
              order: page.order ?? null,
              filter: page.filter ? JSON.stringify(page.filter) : null,
            }}
          />
          {/* FR-4009: a query suspending inside the table (useCurrentUserProjectRoles
              refetches after a folder mutation) must not blank the whole page. */}
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <VFolderNodesV2
              order={page.order}
              loading={deferredQueryVariables !== queryVariables}
              project={projectContext}
              vfoldersFrgmt={vfolderNodes}
              rowSelection={{
                type: 'checkbox',
                preserveSelectedRowKeys: true,
                getCheckboxProps(record: VFolderNodeInList) {
                  return {
                    disabled:
                      isDeletedCategory(record.vfolderState) &&
                      (record.vfolderState !== 'DELETED' ||
                        record.vfolderDesiredState != null),
                  };
                },
                onChange: (selectedRowKeys) => {
                  handleRowSelectionChange(
                    selectedRowKeys,
                    vfolderNodes,
                    setSelectedFolderList,
                  );
                },
                selectedRowKeys: _.map(selectedFolderList, (i) => i.id),
              }}
              pagination={{
                pageSize: tablePaginationOption.pageSize,
                current: tablePaginationOption.current,
                total: scopedVFolders.totalCount,
                onChange(current, pageSize) {
                  if (_.isNumber(current) && _.isNumber(pageSize)) {
                    setTablePaginationOption({ current, pageSize });
                  }
                },
              }}
              onChangeOrder={(order) => {
                page.setOrder(order);
              }}
              onLabelsChanged={() => updateFetchKey()}
              onLabelClick={(label) => {
                page.setFilter(toEntityLabelFilter(label));
                setSelectedFolderList([]);
              }}
              onRemoveRow={(removedId) => {
                setSelectedFolderList((prevSelected) =>
                  _.filter(prevSelected, (folder) => folder.id !== removedId),
                );
                updateFetchKey();
              }}
              tableSettings={{
                columnOverrides: columnOverrides,
                onColumnOverridesChange: setColumnOverrides,
              }}
            />
          </Suspense>
        </VStack>
      </BAICard>
      <FolderCreateModal
        open={isOpenCreateModal}
        project={projectContext}
        autoMountScopeType={
          currentProject.id === personalProject?.id ? 'USER' : 'PROJECT'
        }
        initialValues={{
          usage_mode: queryParams.mode === 'model' ? 'model' : 'general',
        }}
        onRequestClose={(success) => {
          if (success) {
            updateFetchKey();
          }
          toggleCreateModal();
        }}
      />
      <DeleteVFolderModalV2
        vfolderFrgmts={selectedFolderList}
        open={isOpenDeleteModal}
        onRequestClose={(success, failedIds) => {
          if (success) {
            updateFetchKey();
          }
          // Keep only the failed folders selected so the next delete retries them.
          if (failedIds) {
            setSelectedFolderList((prev) =>
              _.filter(prev, (folder) => _.includes(failedIds, folder.id)),
            );
          }
          toggleDeleteModal();
        }}
      />
      <RestoreVFolderModalV2
        vfolderFrgmts={selectedFolderList}
        open={isOpenRestoreModal}
        onRequestClose={(success) => {
          if (success) {
            updateFetchKey();
            setSelectedFolderList([]);
          }
          toggleRestoreModal();
        }}
      />
      <DeleteForeverVFolderModalV2
        vfolderFrgmts={selectedFolderList}
        open={isOpenDeleteForeverModal}
        onRequestClose={(success) => {
          if (success) {
            updateFetchKey();
            setSelectedFolderList([]);
          }
          toggleDeleteForeverModal();
        }}
      />
    </VStack>
  );
};

export default VFolderNodeListPage;
