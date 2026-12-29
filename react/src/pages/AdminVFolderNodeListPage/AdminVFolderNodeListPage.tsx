/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AdminVFolderFilter,
  AdminVFolderNodeListPageQuery,
  AdminVFolderNodeListPageQuery$data,
  VFolderOrderBy,
} from '../../__generated__/AdminVFolderNodeListPageQuery.graphql';
import { useWebUIThemes, WebUIThemeProvider } from '../../astryx-theme';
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
import { useBAIOffsetPageStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import { useEffectiveLoginConfig } from '../../hooks/useWebUIConfig';
import { useVFolderStatePolling } from '../VFolderNodeListPage/hooks/useVFolderStatePolling';
import { Badge } from '@lablup/ui-common/Badge';
import { Button } from '@lablup/ui-common/Button';
import { IconButton } from '@lablup/ui-common/IconButton';
import { HStack, VStack } from '@lablup/ui-common/Stack';
import {
  BAISkeleton,
  BAICard,
  BAIGraphQLPropertyFilter,
  BAIEntityLabelBulkEditButton,
  BAISelectionLabel,
  filterOutEmpty,
  useToggle,
  toEntityLabelFilter,
  useIsLabelableEntityType,
  BAISegmentedControl,
  BAISegmentedControlItem,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { PlusIcon, RotateCcwIcon, Trash2Icon, TrashIcon } from 'lucide-react';
import { parseAsStringLiteral, useQueryStates } from 'nuqs';
import React, {
  Suspense,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

type VFolderNodesType =
  AdminVFolderNodeListPageQuery$data['adminVFolders']['items'][number];

const DEFAULT_ORDER = '-created_at';
const statusCategoryValues = ['active', 'deleted'] as const;
type StatusCategory = (typeof statusCategoryValues)[number];
const STATE_FILTERS: Record<StatusCategory, AdminVFolderFilter> = {
  active: VFOLDER_STATE_FILTER_ACTIVE,
  deleted: VFOLDER_STATE_FILTER_TRASH,
};
// The tab counts group every state; without a `state` condition only the
// `READY` folders are counted.
const ALL_STATES_FILTER: AdminVFolderFilter = {
  state: {
    in: ['CREATING', 'READY', 'FAILED', 'DELETED', 'PURGING'],
  },
};
const TAB_STATES: Record<StatusCategory, ReadonlyArray<string>> = {
  active: ['CREATING', 'READY', 'FAILED'],
  deleted: ['DELETED', 'PURGING'],
};
const modeValues = ['all', 'general', 'data', 'automount', 'model'] as const;

// Module constants so each mode's filter keeps a stable identity; a fresh object
// re-fires the deferred-value loading flash every render (FR-3594).
const USAGE_MODE_FILTERS: Partial<
  Record<(typeof modeValues)[number], AdminVFolderFilter>
> = {
  general: { usageMode: { equals: 'GENERAL' } },
  data: { usageMode: { equals: 'DATA' } },
  model: { usageMode: { equals: 'MODEL' } },
};

const VFOLDER_STATES = [
  'CREATING',
  'READY',
  'FAILED',
  'DELETED',
  'PURGING',
] as const;

const AdminVFolderNodeListPage: React.FC = (props) => {
  'use memo';

  const { t } = useTranslation();
  const { admin } = useWebUIThemes();
  const isLabelable = useIsLabelableEntityType('vfolder');
  const loginConfig = useEffectiveLoginConfig();

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.AdminVFolderNodeListPage',
  );

  const [selectedFolderList, setSelectedFolderList] = useState<
    Array<VFolderNodesType>
  >([]);

  const [isOpenDeleteModal, { toggle: toggleDeleteModal }] = useToggle(false);
  const [isOpenRestoreModal, { toggle: toggleRestoreModal }] = useToggle(false);
  const [isOpenCreateModal, { toggle: toggleCreateModal }] = useToggle(false);
  const [isOpenDeleteForeverModal, { toggle: toggleDeleteForeverModal }] =
    useToggle(false);

  // `current`, `pageSize`, `order` and `filter` live in the URL.
  const page = useBAIOffsetPageStateOnSearchParam<
    AdminVFolderFilter,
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
        filter?: AdminVFolderFilter;
        tablePaginationOption: typeof tablePaginationOption;
      }
    >
  >({});

  // Written in an effect: a render-phase ref write is a react-hooks/refs
  // violation that made the React Compiler bail out of this component, which
  // re-created `queryVariables` every render and flashed the deferred-value
  // loading states on unrelated re-renders (same symptom as FR-3510).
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

  const statusFilter = STATE_FILTERS[queryParams.statusCategory];

  // Built from literals and stable references only (no helper call): the
  // compiler keeps unknown calls with mutable arguments un-memoized, and any
  // per-render identity here re-fires the deferred-value loading flash.
  const combinedFilter: AdminVFolderFilter = {
    AND: [
      statusFilter,
      ...(usageModeFilter ? [usageModeFilter] : []),
      ...(page.filter ? [page.filter] : []),
    ],
  };

  // No scope: `adminVFolders` (superadmin only) always sees every vfolder.
  const queryVariables = {
    limit: variables.limit,
    offset: variables.offset,
    filter: combinedFilter,
    orderBy: variables.orderBy,
    filterForCounts: ALL_STATES_FILTER,
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const { adminVFolders, adminVFolderAggregate } =
    useLazyLoadQuery<AdminVFolderNodeListPageQuery>(
      graphql`
        query AdminVFolderNodeListPageQuery(
          $limit: Int!
          $offset: Int!
          $filter: AdminVFolderFilter
          $orderBy: [VFolderOrderBy!]
          $filterForCounts: AdminVFolderFilter
        ) {
          adminVFolders(
            limit: $limit
            offset: $offset
            filter: $filter
            orderBy: $orderBy
          ) {
            items {
              id @required(action: THROW)
              entityId
              name
              vfolderState: state
              vfolderDesiredState: desiredState
              ...VFolderNodesV2Fragment
              ...DeleteVFolderModalV2Fragment
              ...DeleteForeverVFolderModalV2Fragment
              ...RestoreVFolderModalV2Fragment
            }
            totalCount
          }
          adminVFolderAggregate(
            filter: $filterForCounts
            groupBy: { state: {} }
          ) {
            groups {
              key {
                state
              }
              count
            }
          }
        }
      `,
      deferredQueryVariables,
      queryOptions,
    );

  const vfolderNodes = adminVFolders.items;
  const folderCounts = _.mapValues(TAB_STATES, (states) =>
    _.sumBy(adminVFolderAggregate.groups, (group) =>
      group.key.state && _.includes(states, group.key.state) ? group.count : 0,
    ),
  );

  // A folder being created or purged reaches its next state without a click.
  useVFolderStatePolling(vfolderNodes, () => updateFetchKey());

  return (
    <WebUIThemeProvider theme={admin}>
      <VStack align="stretch" gap={5} {...props}>
        <BAICard
          // ORIGINAL FIDELITY: the card header carries only the title on
          // `main` for this page — the refresh + create buttons live at the
          // right edge of the action row above the table.
          title={t('data.Folders')}
        >
          <BAITabs
            activeKey={queryParams.statusCategory}
            onChange={(key: string) => {
              const storedQuery = queryMapRef.current[key];
              setQuery({
                statusCategory: key as StatusCategory,
                mode: storedQuery?.mode ?? 'all',
              });
              page.setOrder(storedQuery?.order);
              page.setFilter(storedQuery?.filter);
              setTablePaginationOption(
                storedQuery?.tablePaginationOption ?? { current: 1 },
              );
              setSelectedFolderList([]);
            }}
            items={_.map(
              {
                active: t('data.Active'),
                deleted: t('data.folders.TrashBin'),
              },
              (label, key) => {
                const count = folderCounts[key as StatusCategory];
                return {
                  key,
                  // Astryx `Tab` takes a STRING label plus a native `endContent`
                  // slot, so the original's BAIFlex-wrapped JSX label is split in
                  // two. This also restores a correct `aria-label` on the tab.
                  label,
                  endContent:
                    count > 0 ? (
                      // PILOT-DECISION: antd's Badge took an arbitrary `color`
                      // (brand accent when selected, disabled grey otherwise).
                      // Astryx's Badge exposes only a closed `variant` set.
                      <Badge
                        label={count}
                        variant={
                          queryParams.statusCategory === key
                            ? 'info'
                            : 'neutral'
                        }
                      />
                    ) : undefined,
                };
              },
            )}
          />
          <VStack align="stretch" gap={3}>
            <HStack justify="between" wrap="wrap" gap={3}>
              <HStack
                gap={3}
                align="start"
                style={{ flexShrink: 1 }}
                wrap="wrap"
              >
                <BAISegmentedControl
                  value={queryParams.mode}
                  onChange={(value) => {
                    setQuery({ mode: value as typeof queryParams.mode });
                    setTablePaginationOption({ current: 1 });
                    setSelectedFolderList([]);
                  }}
                >
                  {filterOutEmpty([
                    {
                      label: t('data.All'),
                      value: 'all',
                    },
                    {
                      label: t('data.General'),
                      value: 'general',
                    },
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
                <BAIGraphQLPropertyFilter<AdminVFolderFilter>
                  data-testid="vfolder-filter"
                  // TODO(needs-backend): `AdminVFolderFilter` has no ownership_type,
                  // permission or storage volume name filter.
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
                      options: _.map([...VFOLDER_STATES], (state) => ({
                        label: state,
                        value: state,
                      })),
                    },
                    {
                      key: 'createdAt',
                      propertyLabel: t('data.folders.CreatedAt'),
                      type: 'datetime',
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
                  settingId="admin-vfolder-list"
                  loading={
                    deferredQueryVariables !== queryVariables ||
                    queryOptions.fetchKey !== fetchKey
                  }
                  value={fetchKey}
                  onChange={(newFetchKey) => {
                    updateFetchKey(newFetchKey);
                  }}
                />
                <Button
                  variant="primary"
                  icon={<PlusIcon />}
                  label={t('data.CreateFolder')}
                  onClick={() => {
                    toggleCreateModal();
                  }}
                />
              </HStack>
            </HStack>
            {/* FR-4009: a query suspending inside the table (useCurrentUserProjectRoles
                refetches after a folder mutation) must not blank the whole page. */}
            <Suspense fallback={<BAISkeleton rows={4} />}>
              <VFolderNodesV2
                order={page.order}
                loading={deferredQueryVariables !== queryVariables}
                // ADR-0001: super-admin page — no ambient project context. The
                // deployment-creation escalation modal embeds its own required
                // project selector.
                project={null}
                // FR-3423: deployments are project-scoped, and this page is an
                // oversight surface across every project — deploying from here
                // would create an endpoint in a project the admin may not
                // belong to and can't afterwards see or clean up. Mirrors the
                // FileBrowser/SFTP disabled-with-tooltip treatment already
                // applied to this page (FR-3412).
                noDeployTooltip={t('data.folders.CannotDeployFromAdminMenu')}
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
                  total: adminVFolders.totalCount,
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
                showLabelsByDefault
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
                  // Storage oversight is this page's job, so the creation
                  // column starts visible here but stays hidden on /data.
                  defaultColumnOverrides: {
                    created_at: { hidden: false },
                  },
                  onColumnOverridesChange: setColumnOverrides,
                }}
              />
            </Suspense>
          </VStack>
        </BAICard>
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
        <FolderCreateModal
          open={isOpenCreateModal}
          autoMountScopeType="PROJECT"
          // ADR-0001: no ambient project context on the admin Data page — the
          // modal renders its own required project selector.
          project={null}
          alertMessage={t('data.folders.AdminDataPageAlert')}
          onRequestClose={(result) => {
            toggleCreateModal();
            if (result) {
              updateFetchKey();
            }
          }}
        />
      </VStack>
    </WebUIThemeProvider>
  );
};

export default AdminVFolderNodeListPage;
