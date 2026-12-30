/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RBACManagementPageActivateRoleMutation } from '../../__generated__/RBACManagementPageActivateRoleMutation.graphql';
import { RBACManagementPageDeactivateRoleMutation } from '../../__generated__/RBACManagementPageDeactivateRoleMutation.graphql';
import { RBACManagementPagePurgeRoleMutation } from '../../__generated__/RBACManagementPagePurgeRoleMutation.graphql';
import {
  RBACManagementPageQuery as RBACManagementPageQueryType,
  RoleFilter,
  RoleOrderBy,
} from '../../__generated__/RBACManagementPageQuery.graphql';
import { RBACManagementPageScopeTypesQuery } from '../../__generated__/RBACManagementPageScopeTypesQuery.graphql';
import type { RoleFormModalPermissionMatrixQuery } from '../../__generated__/RoleFormModalPermissionMatrixQuery.graphql';
import {
  RolePresetFilter,
  RolePresetListTabQuery as RolePresetListTabQueryType,
  RolePresetOrderBy,
} from '../../__generated__/RolePresetListTabQuery.graphql';
import { App } from '../../app-shim';
import { convertFirstOrderByToString, convertToOrderBy } from '../../helper';
import { rbacTypeI18nKey } from '../../helper/rbacElementTypes';
import { useEventWhileMounted, useLoadOnNavigation } from '../../hooks';
import RoleDetailDrawerV2 from './components/RoleDetailDrawerV2';
import RoleFormModal, {
  RoleFormPermissionMatrixQuery,
} from './components/RoleFormModal';
import RoleNodes, {
  type RoleNodeInList,
  availableRoleSorterValues,
} from './components/RoleNodes';
import RolePresetListTab, {
  RBAC_LIST_DEFAULT_PAGE_SIZE,
  RolePresetListTabQuery,
  type RolePresetListTabProps,
} from './components/RolePresetListTab';
import { availableRolePresetSorterValues } from './components/RolePresetNodes';
import WebMCPRoleListTools from './components/WebMCPRoleListTools';
import {
  BAIButton,
  BAICard,
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAINameActionCell,
  BAISelect,
  type BAISelectProps,
  BAISkeleton,
  BAIUnmountAfterClose,
  BAIAdminUserV2Select,
  filterOutEmpty,
  filterOutNullAndUndefined,
  useBAILogger,
  useMutationWithPromise,
  BAISegmentedControl,
  BAISegmentedControlItem,
  toEntityLabelFilter,
  entityLabelFilterProperties,
  useIsLabelableEntityType,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Trash2, BanIcon, PlusIcon, UndoIcon } from 'lucide-react';
import {
  createLoader,
  parseAsInteger,
  parseAsJson,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';
import { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useLazyLoadQuery,
  useMutation,
  usePreloadedQuery,
  useQueryLoader,
  type PreloadedQuery,
  type UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

const statusFilterValues = ['ACTIVE', 'DELETED'] as const;
const tabValues = ['roles', 'presets'] as const;

// Since 26.9.0 scope types are lowercase names the manager lists, not an enum
// the client could enumerate.
const ScopeTypeSelect: React.FC<Omit<BAISelectProps, 'options'>> = (props) => {
  const { t } = useTranslation();
  const { rbacScopeEntityCombinations } =
    useLazyLoadQuery<RBACManagementPageScopeTypesQuery>(
      graphql`
        query RBACManagementPageScopeTypesQuery {
          rbacScopeEntityCombinations {
            scopeType
          }
        }
      `,
      {},
      { fetchPolicy: 'store-or-network' },
    );

  return (
    <BAISelect
      showSearch
      label={t('rbac.ScopeType')}
      isLabelHidden
      style={{ width: '100%' }}
      options={(rbacScopeEntityCombinations ?? []).map(({ scopeType }) => ({
        label: t(rbacTypeI18nKey(scopeType), { defaultValue: scopeType }),
        value: scopeType,
      }))}
      {...props}
    />
  );
};

const roleListQuery = graphql`
  query RBACManagementPageQuery(
    $filter: RoleFilter
    $orderBy: [RoleOrderBy!]
    $limit: Int
    $offset: Int
  ) {
    adminRoles(
      filter: $filter
      orderBy: $orderBy
      limit: $limit
      offset: $offset
    ) {
      count
      edges {
        node {
          id
          ...RoleNodesFragment
          ...WebMCPRoleListToolsFragment
          ...RoleDetailDrawerV2Fragment
        }
      }
    }
  }
`;

interface RoleListTabProps {
  queryRef: PreloadedQuery<RBACManagementPageQueryType>;
  onReload: (
    variables: RBACManagementPageQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
}

const RoleListTab: React.FC<RoleListTabProps> = ({ queryRef, onReload }) => {
  const { t } = useTranslation();
  const isLabelable = useIsLabelableEntityType('role');
  const variables = queryRef.variables;
  const status = variables.filter?.status?.in?.[0] ?? 'ACTIVE';
  const propertyFilterValue = _.omit(variables.filter ?? {}, 'status');
  const order = convertFirstOrderByToString(variables.orderBy);
  const pageSize = variables.limit ?? RBAC_LIST_DEFAULT_PAGE_SIZE;
  const current = Math.floor((variables.offset ?? 0) / pageSize) + 1;

  // The property filter and a label-token click both land here.
  const applyFilter = (value: RoleFilter | undefined) => {
    onReload({
      ...variables,
      filter: { ...value, status: variables.filter?.status },
      offset: 0,
    });
  };

  const deferredQueryRef = useDeferredValue(queryRef);
  const isPending = deferredQueryRef !== queryRef;
  const refreshList = useEventWhileMounted(() =>
    onReload(queryRef.variables, { fetchPolicy: 'network-only' }),
  );

  const { adminRoles } = usePreloadedQuery<RBACManagementPageQueryType>(
    roleListQuery,
    deferredQueryRef,
  );

  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { logger } = useBAILogger();

  const [commitDeactivateRole] =
    useMutation<RBACManagementPageDeactivateRoleMutation>(graphql`
      mutation RBACManagementPageDeactivateRoleMutation($id: UUID!) {
        deleteRole(id: $id) {
          role {
            id
            status
          }
        }
      }
    `);

  const [commitActivateRole] =
    useMutation<RBACManagementPageActivateRoleMutation>(graphql`
      mutation RBACManagementPageActivateRoleMutation($id: UUID!) {
        restoreRole(id: $id) {
          role {
            id
            status
          }
        }
      }
    `);

  const mutatePurgeRole =
    useMutationWithPromise<RBACManagementPagePurgeRoleMutation>(graphql`
      mutation RBACManagementPagePurgeRoleMutation($id: UUID!) {
        purgeRole(id: $id) {
          purgedId
        }
      }
    `);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [roleFormQueryRef, loadRoleFormQuery, disposeRoleFormQuery] =
    useQueryLoader<RoleFormModalPermissionMatrixQuery>(
      RoleFormPermissionMatrixQuery,
    );
  const [purgingRole, setPurgingRole] = useState<RoleNodeInList | null>(null);
  const [{ roleDetail: selectedRoleId }, setRoleDetailParam] = useQueryStates(
    {
      roleDetail: parseAsString,
    },
    {
      history: 'push',
    },
  );
  const handleDeactivateRole = (role: RoleNodeInList) => {
    commitDeactivateRole({
      variables: { id: role.entityId },
      onCompleted: (_data, errors) => {
        if (errors && errors.length > 0) {
          logger.error(errors[0]);
          message.error(errors[0]?.message || t('general.ErrorOccurred'));
          return;
        }
        message.success(t('rbac.RoleDeactivated'));
        refreshList();
      },
      onError: (error) => {
        logger.error(error);
        message.error(getErrorMessage(error, t('general.ErrorOccurred')));
      },
    });
  };

  const handleActivateRole = (role: RoleNodeInList) => {
    commitActivateRole({
      variables: { id: role.entityId },
      onCompleted: (_data, errors) => {
        if (errors && errors.length > 0) {
          logger.error(errors[0]);
          message.error(errors[0]?.message || t('general.ErrorOccurred'));
          return;
        }
        message.success(t('rbac.RoleActivated'));
        refreshList();
      },
      onError: (error) => {
        logger.error(error);
        message.error(getErrorMessage(error, t('general.ErrorOccurred')));
      },
    });
  };

  const handlePurgeRole = (role: RoleNodeInList) => {
    setPurgingRole(role);
  };

  const roleNodes = adminRoles?.edges?.map((edge) => edge?.node) ?? [];
  // The drawer renders from the selected node's fragment ref — no id-based
  // fetch of its own. If the node has drifted off the current page (rare:
  // reload after list churn), the drawer simply stays closed.
  const selectedRole = roleNodes.find((role) => role?.id === selectedRoleId);

  return (
    <>
      <BAIFlex direction="column" align="stretch" gap={'sm'}>
        <BAIFlex justify="between" wrap="wrap" gap={'sm'}>
          <BAIFlex
            gap={'sm'}
            align="start"
            wrap="wrap"
            style={{ flexShrink: 1 }}
          >
            <BAISegmentedControl
              value={status}
              onChange={(value) => {
                onReload({
                  ...variables,
                  filter: {
                    ...variables.filter,
                    status: {
                      in: [value === 'DELETED' ? 'DELETED' : 'ACTIVE'],
                    },
                  },
                  offset: 0,
                });
              }}
            >
              <BAISegmentedControlItem
                value="ACTIVE"
                label={t('rbac.Active')}
              />
              <BAISegmentedControlItem
                value="DELETED"
                label={t('rbac.Inactive')}
              />
            </BAISegmentedControl>
            <BAIGraphQLPropertyFilter<RoleFilter>
              filterProperties={filterOutEmpty([
                {
                  key: 'name',
                  propertyLabel: t('rbac.RoleName'),
                  type: 'string',
                },
                {
                  key: 'source',
                  propertyLabel: t('rbac.Source'),
                  type: 'enum',
                  fixedOperator: 'equals',
                  options: [
                    { label: t('rbac.System'), value: 'SYSTEM' },
                    { label: t('rbac.Custom'), value: 'CUSTOM' },
                  ],
                  strictSelection: true,
                },
                {
                  key: 'assignedUser.userId',
                  propertyLabel: t('rbac.AssignedUser'),
                  type: 'uuid',
                  fixedOperator: 'equals',
                  renderInput: ({ onAddCondition, value, isDisabled }) => (
                    <Suspense fallback={<BAISelect disabled loading />}>
                      <BAIAdminUserV2Select
                        valuePropName="id"
                        value={value}
                        isDisabled={isDisabled}
                        label={t('rbac.AssignedUser')}
                        isLabelHidden
                        onChange={(value, option) =>
                          // The picker emits the user UUID; forward the option
                          // label (email) so the condition tag stays readable
                          // (P3C-1 keeps the 2nd argument on this sibling).
                          onAddCondition(
                            value as string | undefined,
                            Array.isArray(option)
                              ? option[0]?.label
                              : option?.label,
                          )
                        }
                      />
                    </Suspense>
                  ),
                },
                {
                  key: 'mappedScope.scopeType',
                  propertyLabel: t('rbac.ScopeType'),
                  type: 'enum',
                  fixedOperator: 'equals',
                  // The select owns its query and suspends on first open.
                  renderInput: ({ onAddCondition, value, isDisabled }) => (
                    <Suspense
                      fallback={
                        <BAISelect
                          loading
                          disabled
                          label={t('rbac.ScopeType')}
                          isLabelHidden
                          style={{ width: '100%' }}
                        />
                      }
                    >
                      <ScopeTypeSelect
                        value={value}
                        disabled={isDisabled}
                        onChange={(next, option) =>
                          onAddCondition(next, option?.label)
                        }
                      />
                    </Suspense>
                  ),
                },
                {
                  key: 'mappedScope.scopeId',
                  propertyLabel: t('rbac.ScopeRawId'),
                  type: 'uuid',
                  fixedOperator: 'equals',
                },
                ...(isLabelable
                  ? entityLabelFilterProperties({
                      key: t('entityLabel.LabelKey'),
                      value: t('entityLabel.LabelValue'),
                    })
                  : []),
              ])}
              value={
                _.isEmpty(propertyFilterValue) ? undefined : propertyFilterValue
              }
              onChange={applyFilter}
            />
          </BAIFlex>
          <BAIFlex gap={'xs'}>
            <BAIFetchKeyButton
              loading={isPending}
              value=""
              onChange={() => {
                refreshList();
              }}
            />
            <BAIButton
              type="primary"
              icon={<PlusIcon />}
              action={async () => {
                loadRoleFormQuery({}, { fetchPolicy: 'network-only' });
                setIsCreateModalOpen(true);
              }}
            >
              {t('rbac.CreateRole')}
            </BAIButton>
          </BAIFlex>
        </BAIFlex>
        <WebMCPRoleListTools
          rolesFrgmt={filterOutNullAndUndefined(roleNodes)}
          page={current}
          pageSize={pageSize}
          total={adminRoles?.count}
          pending={isPending}
          viewParams={{
            status,
            filter: _.isEmpty(propertyFilterValue)
              ? null
              : JSON.stringify(propertyFilterValue),
            order,
          }}
          selectedRoleId={selectedRole?.id}
        />
        <RoleNodes
          onLabelClick={(label) => applyFilter(toEntityLabelFilter(label))}
          rolesFrgmt={roleNodes}
          loading={isPending}
          order={order}
          onChangeOrder={(order) => {
            onReload({
              ...variables,
              orderBy: convertToOrderBy<RoleOrderBy>(order),
            });
          }}
          customizeColumns={(columns) => {
            const isDeletedFilter =
              deferredQueryRef.variables.filter?.status?.in?.[0] === 'DELETED';
            return columns.map((col) =>
              col.key === 'name'
                ? {
                    ...col,
                    render: (name: string, role: RoleNodeInList) => (
                      <BAINameActionCell
                        title={name}
                        showActions="always"
                        onTitleClick={() =>
                          setRoleDetailParam({ roleDetail: role.id })
                        }
                        actions={filterOutEmpty(
                          isDeletedFilter
                            ? [
                                {
                                  key: 'activate',
                                  title: t('rbac.Activate'),
                                  icon: <UndoIcon />,
                                  popConfirm: {
                                    title: t('rbac.ActivateRole'),
                                    description: role.name,
                                    okText: t('rbac.Activate'),
                                    cancelText: t('button.Cancel'),
                                    onConfirm: () => {
                                      return new Promise<void>((resolve) => {
                                        handleActivateRole(role);
                                        resolve();
                                      });
                                    },
                                  },
                                },
                                {
                                  key: 'purge',
                                  title: t('rbac.PurgeRole'),
                                  icon: <Trash2 size="1em" />,
                                  type: 'danger' as const,
                                  onClick: () => handlePurgeRole(role),
                                },
                              ]
                            : [
                                {
                                  key: 'deactivate',
                                  title: t('rbac.Deactivate'),
                                  icon: <BanIcon />,
                                  type: 'danger' as const,
                                  popConfirm: {
                                    title: t('rbac.DeactivateRole'),
                                    description: role.name,
                                    okText: t('rbac.Deactivate'),
                                    cancelText: t('button.Cancel'),
                                    okButtonProps: { danger: true },
                                    onConfirm: () => {
                                      return new Promise<void>((resolve) => {
                                        handleDeactivateRole(role);
                                        resolve();
                                      });
                                    },
                                  },
                                },
                              ],
                        )}
                      />
                    ),
                  }
                : col,
            );
          }}
          pagination={{
            pageSize,
            current,
            total: adminRoles?.count ?? 0,
            onChange: (current, pageSize) => {
              onReload({
                ...variables,
                limit: pageSize,
                offset: (current - 1) * pageSize,
              });
            },
          }}
        />
      </BAIFlex>
      {roleFormQueryRef != null && (
        <RoleFormModal
          queryRef={roleFormQueryRef}
          open={isCreateModalOpen}
          onRequestClose={(success) => {
            setIsCreateModalOpen(false);
            disposeRoleFormQuery();
            if (success) {
              refreshList();
            }
          }}
        />
      )}
      <BAIUnmountAfterClose>
        <RoleDetailDrawerV2
          open={!!selectedRole}
          roleFrgmt={selectedRole}
          onClose={() => setRoleDetailParam({ roleDetail: null })}
        />
      </BAIUnmountAfterClose>
      <BAIDeleteConfirmModal
        open={!!purgingRole}
        items={
          purgingRole
            ? [{ key: purgingRole.id, label: purgingRole.name ?? '' }]
            : []
        }
        title={t('rbac.PurgeRole')}
        target={t('general.Role')}
        confirmText={purgingRole?.name ?? ''}
        requireConfirmInput
        onOk={() => {
          if (purgingRole) {
            return mutatePurgeRole({ id: purgingRole.entityId })
              .then(() => {
                message.success(t('rbac.RolePurged'));
                refreshList();
                setPurgingRole(null);
              })
              .catch((error) => {
                logger.error('Failed to purge role', error);
                message.error(
                  getErrorMessage(error, t('general.ErrorOccurred')),
                );
                setPurgingRole(null);
              });
          }
        }}
        onCancel={() => setPurgingRole(null)}
      />
    </>
  );
};

type TabKey = (typeof tabValues)[number];
type ListState = {
  status: (typeof statusFilterValues)[number];
  order: string | null;
  filter: RoleFilter | RolePresetFilter | null;
  current: number;
  pageSize: number;
};

const defaultListState: ListState = {
  status: 'ACTIVE',
  order: null,
  filter: null,
  current: 1,
  pageSize: RBAC_LIST_DEFAULT_PAGE_SIZE,
};

const queryParsers = {
  tab: parseAsStringLiteral(tabValues).withDefault('roles'),
  status: parseAsStringLiteral(statusFilterValues).withDefault('ACTIVE'),
  order: parseAsString,
  filter: parseAsJson<RoleFilter | RolePresetFilter>(
    (value) => value as RoleFilter | RolePresetFilter,
  ),
  current: parseAsInteger.withDefault(defaultListState.current),
  pageSize: parseAsInteger.withDefault(defaultListState.pageSize),
  roleDetail: parseAsString,
  presetDetail: parseAsString,
};
const loadSearch = createLoader(queryParsers);

const paginationVariablesOf = ({ current, pageSize }: ListState) => ({
  limit: pageSize,
  offset: current > 1 ? (current - 1) * pageSize : 0,
});

const RBACManagementPage: React.FC = () => {
  const { t } = useTranslation();
  const [queryParams, setQueryParams] = useQueryStates(queryParsers, {
    history: 'replace',
  });

  const [rolesQueryRef, loadRolesQuery] =
    useQueryLoader<RBACManagementPageQueryType>(roleListQuery);
  const [presetsQueryRef, loadPresetsQuery] =
    useQueryLoader<RolePresetListTabQueryType>(RolePresetListTabQuery);

  const loadTabQuery = (tab: TabKey, listState: ListState) => {
    const options = { fetchPolicy: 'store-and-network' } as const;
    if (tab === 'roles') {
      loadRolesQuery(
        {
          filter: {
            status: { in: [listState.status] },
            ...(listState.filter as RoleFilter | null),
          },
          orderBy: convertToOrderBy<RoleOrderBy>(
            _.includes(availableRoleSorterValues, listState.order)
              ? listState.order
              : null,
          ),
          ...paginationVariablesOf(listState),
        },
        options,
      );
    } else {
      loadPresetsQuery(
        {
          filter: {
            ...(listState.filter as RolePresetFilter | null),
            // Soft-deleted presets are excluded unless `deleted` is set explicitly.
            deleted: listState.status === 'DELETED',
          },
          orderBy: convertToOrderBy<RolePresetOrderBy>(
            _.includes(availableRolePresetSorterValues, listState.order)
              ? listState.order
              : null,
          ),
          ...paginationVariablesOf(listState),
        },
        options,
      );
    }
  };

  const mirrorToUrl = (
    status: ListState['status'],
    filter: ListState['filter'],
    variables:
      | Pick<
          RBACManagementPageQueryType['variables'],
          'orderBy' | 'limit' | 'offset'
        >
      | Pick<
          RolePresetListTabQueryType['variables'],
          'orderBy' | 'limit' | 'offset'
        >,
  ) => {
    const pageSize = variables.limit ?? defaultListState.pageSize;
    setQueryParams({
      status,
      filter: _.isEmpty(filter) ? null : filter,
      order: convertFirstOrderByToString(variables.orderBy),
      current: Math.floor((variables.offset ?? 0) / pageSize) + 1,
      pageSize,
    });
  };

  const handleRolesReload: RoleListTabProps['onReload'] = (
    variables,
    options,
  ) => {
    loadRolesQuery(variables, { fetchPolicy: 'store-and-network', ...options });
    if (variables === rolesQueryRef?.variables) return;
    mirrorToUrl(
      variables.filter?.status?.in?.[0] === 'DELETED' ? 'DELETED' : 'ACTIVE',
      _.omit(variables.filter ?? {}, 'status'),
      variables,
    );
  };

  const handlePresetsReload: RolePresetListTabProps['onReload'] = (
    variables,
    options,
  ) => {
    loadPresetsQuery(variables, {
      fetchPolicy: 'store-and-network',
      ...options,
    });
    if (variables === presetsQueryRef?.variables) return;
    mirrorToUrl(
      variables.filter?.deleted ? 'DELETED' : 'ACTIVE',
      _.omit(variables.filter ?? {}, 'deleted'),
      variables,
    );
  };

  useLoadOnNavigation((search) => {
    const listState = loadSearch(search);
    loadTabQuery(listState.tab, listState);
  });

  return (
    <BAICard
      activeTabKey={queryParams.tab}
      onTabChange={(key) => {
        const tab = key as TabKey;
        if (tab === queryParams.tab) return;
        loadTabQuery(tab, defaultListState);
        setQueryParams(
          {
            tab,
            status: null,
            order: null,
            filter: null,
            current: null,
            pageSize: null,
            roleDetail: null,
            presetDetail: null,
          },
          { history: 'push' },
        );
      }}
      tabList={[
        { key: 'roles', label: t('rbac.Roles') },
        { key: 'presets', label: t('rbac.Presets') },
      ]}
    >
      <Suspense fallback={<BAISkeleton rows={4} />}>
        {queryParams.tab === 'roles' &&
          (rolesQueryRef ? (
            <RoleListTab
              queryRef={rolesQueryRef}
              onReload={handleRolesReload}
            />
          ) : (
            <BAISkeleton rows={4} />
          ))}
        {queryParams.tab === 'presets' &&
          (presetsQueryRef ? (
            <RolePresetListTab
              queryRef={presetsQueryRef}
              onReload={handlePresetsReload}
            />
          ) : (
            <BAISkeleton rows={4} />
          ))}
      </Suspense>
    </BAICard>
  );
};

export default RBACManagementPage;
