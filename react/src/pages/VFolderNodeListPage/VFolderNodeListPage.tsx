/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  VFolderFilter,
  VFolderNodeListPageQuery,
  VFolderNodeListPageQuery$data,
  VFolderOrderBy,
} from '../../__generated__/VFolderNodeListPageQuery.graphql';
import AutoUpdateFetchKeyButton from '../../components/AutoUpdateFetchKeyButton';
import BAITabs from '../../components/BAITabs';
import DeleteForeverVFolderModalV2 from '../../components/DeleteForeverVFolderModalV2';
import DeleteVFolderModalV2 from '../../components/DeleteVFolderModalV2';
import FolderCreateModal from '../../components/FolderCreateModal';
import RestoreVFolderModalV2 from '../../components/RestoreVFolderModalV2';
import VFolderNodesV2, {
  VFolderNodeInList,
  availableVFolderSorterValues,
} from '../../components/VFolderNodesV2';
import { convertToOrderBy, handleRowSelectionChange } from '../../helper';
import {
  VFOLDER_STATUS_FILTER_ACTIVE,
  VFOLDER_STATUS_FILTER_TRASH,
  isDeletedCategory,
} from '../../helper/vfolderStatus';
import { useCurrentUserInfo } from '../../hooks/backendai';
import { useBAIPaginationOptionStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import { useAccessibleProjects } from '../../hooks/useAccessibleProjects';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import { useCreateActionArrival } from '../../hooks/useCreateActionArrival';
import {
  useCurrentProjectValue,
  useResourceGroupStatusForCurrentProject,
} from '../../hooks/useCurrentProject';
import { useVFolderInvitations } from '../../hooks/useVFolderInvitations';
import { useEffectiveLoginConfig } from '../../hooks/useWebUIConfig';
import { toProjectContext } from '../../types/projectContext';
import WebMCPVFolderListTools from './components/WebMCPVFolderListTools';
import { Button } from '@lablup/ui-common/Button';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Link } from '@lablup/ui-common/Link';
import { HStack, VStack } from '@lablup/ui-common/Stack';
import { VisuallyHidden } from '@lablup/ui-common/VisuallyHidden';
import {
  BAICard,
  BAISkeleton,
  BAIGraphQLPropertyFilter,
  BAIEntityLabelBulkEditButton,
  BAISelectionLabel,
  BAITabCountBadge,
  INITIAL_FETCH_KEY,
  filterOutEmpty,
  filterOutNullAndUndefined,
  useFetchKey,
  useToggle,
  toEntityLabelFilter,
  useIsLabelableEntityType,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAIQuestionIconWithTooltip,
  BAIFlex,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { RotateCcwIcon, Trash2Icon, TrashIcon } from 'lucide-react';
import {
  parseAsJson,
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
  useId,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

type VFolderNodesType = NonNullableNodeOnEdges<
  VFolderNodeListPageQuery$data['scopedVFoldersV2']
>;

interface VFolderNodeListPageProps {}

const DEFAULT_ORDER = '-created_at';
const statusCategoryValues = ['active', 'deleted'] as const;
const projectScopeValues = ['all', 'current', 'personal'] as const;
const legacyUsageModes = {
  general: 'GENERAL',
  data: 'DATA',
  model: 'MODEL',
} as const;

// V2 `VFolderOperationStatus` has no PERFORMING / MOUNTED / ERROR values
// (unlike V1's `VirtualFolderNode.status`), so the status filter property
// below only offers the subset the schema actually supports.
const VFOLDER_STATUSES_V2 = [
  'READY',
  'CLONING',
  'DELETE_PENDING',
  'DELETE_ONGOING',
  'DELETE_COMPLETE',
  'DELETE_ERROR',
] as const;

const VFolderNodeListPage: React.FC<VFolderNodeListPageProps> = ({
  ...props
}) => {
  'use memo';

  const { t } = useTranslation();
  const isLabelable = useIsLabelableEntityType('vfolder');
  const currentProject = useCurrentProjectValue();
  const isResourceGroupMissing =
    useResourceGroupStatusForCurrentProject().isMissing;
  const projectContext = toProjectContext(currentProject);
  const { personalProject } = useAccessibleProjects();
  const [currentUser] = useCurrentUserInfo();
  const loginConfig = useEffectiveLoginConfig();
  const scopeHelpId = useId();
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

  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionStateOnSearchParam({
    current: 1,
    pageSize: 10,
  });

  const [queryParams, setQuery] = useQueryStates(
    {
      order: parseAsStringLiteral(availableVFolderSorterValues),
      filter: parseAsJson<VFolderFilter>((value) => value as VFolderFilter),
      statusCategory:
        parseAsStringLiteral(statusCategoryValues).withDefault('active'),
      scope: parseAsStringLiteral(projectScopeValues).withDefault('all'),
    },
    { history: 'replace' },
  );

  const queryMapRef = useRef({
    [queryParams.statusCategory]: { queryParams, tablePaginationOption },
  });
  useEffect(() => {
    queryMapRef.current[queryParams.statusCategory] = {
      queryParams,
      tablePaginationOption,
    };
  }, [queryParams, tablePaginationOption]);

  // Links from before the scope switch carry the usage mode as `mode`.
  const [legacyMode, setLegacyMode] = useQueryState(
    'mode',
    parseAsStringLiteral(['all', 'general', 'data', 'model'] as const),
  );
  const legacyUsageMode =
    legacyMode === 'general' ||
    (legacyMode === 'data' && loginConfig.fasttrackEndpoint) ||
    (legacyMode === 'model' && loginConfig.enableModelFolders)
      ? legacyUsageModes[legacyMode]
      : undefined;
  // A usage mode already in `filter` wins over the legacy one.
  const filterHasUsageMode =
    !!queryParams.filter?.usageMode ||
    _.some(queryParams.filter?.AND, (condition) => !!condition.usageMode);
  const legacyUsageModeFilter: VFolderFilter | undefined =
    legacyUsageMode && !filterHasUsageMode
      ? { usageMode: { equals: legacyUsageMode } }
      : undefined;
  const migrateLegacyMode = useEffectEvent(() => {
    if (!legacyMode) return;
    if (legacyUsageModeFilter) {
      setQuery({
        filter: queryParams.filter
          ? { AND: [queryParams.filter, legacyUsageModeFilter] }
          : legacyUsageModeFilter,
      });
    }
    setLegacyMode(null);
  });
  useEffect(() => {
    migrateLegacyMode();
  }, [legacyMode]);

  const [fetchKey, updateFetchKey] = useFetchKey();

  const statusFilter =
    queryParams.statusCategory === 'deleted'
      ? VFOLDER_STATUS_FILTER_TRASH
      : VFOLDER_STATUS_FILTER_ACTIVE;

  // Built from literals and stable references only (no helper call): the
  // compiler keeps unknown calls with mutable arguments un-memoized.
  const combinedFilter: VFolderFilter = {
    AND: [
      statusFilter,
      ...(queryParams.filter ? [queryParams.filter] : []),
      // Until the effect above moves it into `filter`, so the first request is narrowed too.
      ...(legacyUsageModeFilter ? [legacyUsageModeFilter] : []),
    ],
  };

  const refetchOnInvitationChange = useEffectEvent(() => {
    updateFetchKey();
  });
  useEffect(() => {
    refetchOnInvitationChange();
  }, [invitations.length]);

  useCreateActionArrival(openCreateModal);

  // The switch only means something in a project other than the personal one.
  const hasScopeSwitch =
    !!projectContext &&
    !!personalProject &&
    projectContext.id !== personalProject.id;
  const projectScope = hasScopeSwitch ? queryParams.scope : 'current';

  // Each project scope lists the project's own folders and those shared to it;
  // the user scope is only the fallback when no project is set.
  const vfolderScope = !projectContext
    ? { user: [{ value: currentUser.uuid }] }
    : projectScope === 'personal' && personalProject
      ? { project: [{ value: personalProject.id }] }
      : projectScope === 'all' && personalProject
        ? {
            project: [
              { value: projectContext.id },
              { value: personalProject.id },
            ],
          }
        : { project: [{ value: projectContext.id }] };

  const queryVariables = {
    scope: vfolderScope,
    offset: baiPaginationOption.offset,
    limit: baiPaginationOption.limit,
    filter: combinedFilter,
    orderBy: convertToOrderBy<VFolderOrderBy>(
      queryParams.order || DEFAULT_ORDER,
    ),
    filterForActiveCount: VFOLDER_STATUS_FILTER_ACTIVE,
    filterForDeletedCount: VFOLDER_STATUS_FILTER_TRASH,
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);
  const deferredFetchKey = useDeferredValue(fetchKey);

  const { scopedVFoldersV2, ...folderCounts } =
    useLazyLoadQuery<VFolderNodeListPageQuery>(
      graphql`
        query VFolderNodeListPageQuery(
          $scope: VFolderScope!
          $offset: Int
          $limit: Int
          $filter: VFolderFilter
          $orderBy: [VFolderOrderBy!]
          $filterForActiveCount: VFolderFilter
          $filterForDeletedCount: VFolderFilter
        ) {
          scopedVFoldersV2(
            scope: $scope
            offset: $offset
            limit: $limit
            filter: $filter
            orderBy: $orderBy
          ) {
            edges @required(action: THROW) {
              node @required(action: THROW) {
                id @required(action: THROW)
                entityId
                vfolderStatus: status
                metadata {
                  name
                }
                ...VFolderNodesV2Fragment
                ...WebMCPVFolderListToolsFragment
                ...DeleteVFolderModalV2Fragment
                ...DeleteForeverVFolderModalV2Fragment
                ...RestoreVFolderModalV2Fragment
              }
            }
            count
          }
          active: scopedVFoldersV2(
            scope: $scope
            filter: $filterForActiveCount
          ) {
            count
          }
          deleted: scopedVFoldersV2(
            scope: $scope
            filter: $filterForDeletedCount
          ) {
            count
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

  const vfolderNodes = filterOutNullAndUndefined(
    _.map(scopedVFoldersV2?.edges, 'node'),
  );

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
            const storedQuery = queryMapRef.current[key] || {
              scope: 'all',
            };
            setQuery(null);
            // The tab counts are taken under the current scope, so it carries over.
            setQuery({
              ...storedQuery.queryParams,
              scope: queryParams.scope,
              statusCategory: key as 'active' | 'deleted',
            });
            setTablePaginationOption(
              storedQuery.tablePaginationOption || { current: 1 },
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
                count={folderCounts[key]?.count}
                selected={queryParams.statusCategory === key}
              />
            ),
          }))}
        />
        <VStack align="stretch" gap={3}>
          <HStack justify="between" wrap="wrap" gap={3}>
            <HStack gap={3} align="start" style={{ flexShrink: 1 }} wrap="wrap">
              {hasScopeSwitch && (
                <BAISegmentedControl
                  data-testid="vfolder-project-scope"
                  value={projectScope}
                  onChange={(value) => {
                    setQuery({ scope: value as typeof queryParams.scope });
                    setTablePaginationOption({ current: 1 });
                    setSelectedFolderList([]);
                  }}
                >
                  <BAISegmentedControlItem value="all" label={t('data.All')} />
                  {/* The segment is named by its label and described by the help
                      sentence; the icon inside its button is not focusable. */}
                  <BAISegmentedControlItem
                    value="current"
                    aria-labelledby={`${scopeHelpId}-current-label`}
                    aria-describedby={`${scopeHelpId}-current-help`}
                    label={
                      <BAIFlex gap="xxs" align="center">
                        <BAIFlex id={`${scopeHelpId}-current-label`}>
                          {t('data.CurrentProject')}
                        </BAIFlex>
                        <BAIQuestionIconWithTooltip
                          title={t('data.ProjectScopeHelpCurrent')}
                          focusable={false}
                        />
                        <VisuallyHidden id={`${scopeHelpId}-current-help`}>
                          {t('data.ProjectScopeHelpCurrent')}
                        </VisuallyHidden>
                      </BAIFlex>
                    }
                  />
                  <BAISegmentedControlItem
                    value="personal"
                    aria-labelledby={`${scopeHelpId}-personal-label`}
                    aria-describedby={`${scopeHelpId}-personal-help`}
                    label={
                      <BAIFlex gap="xxs" align="center">
                        <BAIFlex id={`${scopeHelpId}-personal-label`}>
                          {t('projectSelect.MyProject')}
                        </BAIFlex>
                        <BAIQuestionIconWithTooltip
                          title={t('data.ProjectScopeHelpPersonal')}
                          focusable={false}
                        />
                        <VisuallyHidden id={`${scopeHelpId}-personal-help`}>
                          {t('data.ProjectScopeHelpPersonal')}
                        </VisuallyHidden>
                      </BAIFlex>
                    }
                  />
                </BAISegmentedControl>
              )}
              <BAIGraphQLPropertyFilter<VFolderFilter>
                data-testid="vfolder-filter"
                // TODO(needs-backend): V2 `VFolderFilter` has no ownership_type,
                // permission or quota_scope_id filter (FR-4142).
                filterProperties={[
                  {
                    key: 'name',
                    propertyLabel: t('data.folders.Name'),
                    type: 'string',
                  },
                  {
                    key: 'status',
                    propertyLabel: t('data.folders.Status'),
                    type: 'enum',
                    strictSelection: true,
                    defaultOperator: 'equals',
                    options: _.map([...VFOLDER_STATUSES_V2], (status) => ({
                      label: status,
                      value: status,
                    })),
                  },
                  {
                    key: 'host',
                    propertyLabel: t('data.folders.Location'),
                    type: 'string',
                  },
                  {
                    key: 'usageMode',
                    propertyLabel: t('data.UsageMode'),
                    type: 'enum',
                    strictSelection: true,
                    defaultOperator: 'equals',
                    options: filterOutEmpty([
                      { label: t('data.General'), value: 'GENERAL' },
                      loginConfig.fasttrackEndpoint && {
                        label: t('data.Pipeline'),
                        value: 'DATA',
                      },
                      loginConfig.enableModelFolders && {
                        label: t('data.Models'),
                        value: 'MODEL',
                      },
                    ]),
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
                value={queryParams.filter ?? undefined}
                onChange={(value) => {
                  setQuery({ filter: value ?? null });
                  setTablePaginationOption({ current: 1 });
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
                        name: folder.metadata?.name ?? undefined,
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
                  deferredFetchKey !== fetchKey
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
            total={scopedVFoldersV2?.count}
            pending={deferredQueryVariables !== queryVariables}
            viewParams={{
              ...queryParams,
              scope: hasScopeSwitch ? projectScope : null,
              filter: queryParams.filter
                ? JSON.stringify(queryParams.filter)
                : null,
            }}
          />
          {/* FR-4009: a query suspending inside the table (useCurrentUserProjectRoles
              refetches after a folder mutation) must not blank the whole page. */}
          <Suspense fallback={<BAISkeleton rows={4} />}>
            <VFolderNodesV2
              order={queryParams.order}
              loading={deferredQueryVariables !== queryVariables}
              project={projectContext}
              noDeployTooltip={
                isResourceGroupMissing
                  ? t('resourceGroup.UnavailableWithoutResourceGroup')
                  : undefined
              }
              personalProjectId={personalProject?.id}
              vfoldersFrgmt={vfolderNodes}
              rowSelection={{
                type: 'checkbox',
                preserveSelectedRowKeys: true,
                getCheckboxProps(record: VFolderNodeInList) {
                  return {
                    disabled:
                      isDeletedCategory(record.vfolderStatus) &&
                      record.vfolderStatus !== 'DELETE_PENDING',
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
                total: scopedVFoldersV2?.count ?? 0,
                onChange(current, pageSize) {
                  if (_.isNumber(current) && _.isNumber(pageSize)) {
                    setTablePaginationOption({ current, pageSize });
                  }
                },
              }}
              onChangeOrder={(order) => {
                setQuery({
                  order:
                    (order as (typeof availableVFolderSorterValues)[number]) ??
                    null,
                });
              }}
              onLabelsChanged={() => updateFetchKey()}
              onLabelClick={(label) => {
                setQuery({ filter: toEntityLabelFilter(label) });
                setTablePaginationOption({ current: 1 });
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
        // The switch picks the default target; "All" falls back to the current project.
        project={
          hasScopeSwitch && projectScope === 'personal'
            ? personalProject
            : projectContext
        }
        projectOptions={
          hasScopeSwitch && projectContext && personalProject
            ? [
                {
                  ...projectContext,
                  label: `${t('data.CurrentProject')} (${projectContext.name})`,
                },
                { ...personalProject, label: t('projectSelect.MyProject') },
              ]
            : undefined
        }
        autoMountScopeType={
          currentProject.id === personalProject?.id ||
          (hasScopeSwitch && projectScope === 'personal')
            ? 'USER'
            : 'PROJECT'
        }
        initialValues={{
          usage_mode:
            queryParams.filter?.usageMode?.equals === 'MODEL' ||
            _.some(
              queryParams.filter?.AND,
              (condition) => condition.usageMode?.equals === 'MODEL',
            )
              ? 'model'
              : 'general',
        }}
        onRequestClose={(created) => {
          if (created) {
            const createdProjectId = created.ownership?.projectId;
            const isHiddenByScope =
              hasScopeSwitch &&
              ((projectScope === 'current' &&
                createdProjectId === personalProject?.id) ||
                (projectScope === 'personal' &&
                  createdProjectId === projectContext?.id));
            // Show the new folder even when it lands outside the selected scope.
            if (isHiddenByScope) {
              setQuery({ scope: 'all' });
              setTablePaginationOption({ current: 1 });
            }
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
