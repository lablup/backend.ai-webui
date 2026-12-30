/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ProjectAdminSettingModalQuery } from '../../__generated__/ProjectAdminSettingModalQuery.graphql';
import { ProjectPageDeactivateMutation } from '../../__generated__/ProjectPageDeactivateMutation.graphql';
import { ProjectPagePurgeMutation } from '../../__generated__/ProjectPagePurgeMutation.graphql';
import {
  AdminProjectFilter,
  ProjectOrderBy,
  ProjectPageQuery,
  ProjectPageQuery$data,
} from '../../__generated__/ProjectPageQuery.graphql';
import { ProjectPageRestoreMutation } from '../../__generated__/ProjectPageRestoreMutation.graphql';
import { App } from '../../app-shim';
import { useBAIOffsetPageStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import { useCSVExport } from '../../hooks/useCSVExport';
import { useLastPageFallback } from '../../hooks/useLastPageFallback';
import ProjectAdminSettingModal, {
  ProjectAdminSettingQuery,
  buildProjectAdminRoleFilter,
  selectProjectAdminRoles,
} from './components/ProjectAdminSettingModal';
import ProjectMembersModal from './components/ProjectMembersModal';
import { Badge } from '@lablup/ui-common/Badge';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIButton,
  BAICard,
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAINameActionCell,
  BAIProjectBulkEditModal,
  BAIProjectSettingModal,
  BAIProjectTable,
  BAISelectionLabel,
  BAIUnmountAfterClose,
  combineFilters,
  isValidUUID,
  type ProjectInList,
  useBAILogger,
  useErrorMessageResolver,
  useMutationWithPromise,
  useToggle,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAIText,
  useStatusPolling,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  Trash2,
  BanIcon,
  PlusIcon,
  ShieldUserIcon,
  SquarePenIcon,
  UndoIcon,
  UsersIcon,
} from 'lucide-react';
import { parseAsStringLiteral, useQueryStates } from 'nuqs';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useLazyLoadQuery,
  useQueryLoader,
  useRelayEnvironment,
} from 'react-relay';

type ProjectNode = ProjectPageQuery$data['adminProjects']['items'][number];

const PROJECT_TYPES = ['GENERAL', 'MODEL_STORE', 'PERSONAL'] as const;
// Every user owns a PERSONAL project (BA-7659); the list hides them until the
// filter names a `type`.
const DEFAULT_TYPE_FILTER: AdminProjectFilter = {
  type: { notEquals: 'PERSONAL' },
};

const hasTypeCondition = (filter: AdminProjectFilter | undefined): boolean =>
  !!filter &&
  (!!filter.type ||
    _.some(
      [...(filter.AND ?? []), ...(filter.OR ?? []), ...(filter.NOT ?? [])],
      hasTypeCondition,
    ));

const ProjectPage = () => {
  'use memo';

  const { t } = useTranslation();
  const { logger } = useBAILogger();
  const { message } = App.useApp();
  const { token } = useTheme();
  const { getErrorMessage } = useErrorMessageResolver();
  const relayEnvironment = useRelayEnvironment();
  const [openSettingModal, { toggle: toggleSettingModal }] = useToggle(false);
  const [openBulkEditModal, { toggle: toggleBulkEditModal }] = useToggle(false);
  const [selectedProjectList, setSelectedProjectList] = useState<ProjectNode[]>(
    [],
  );
  const [selectedProject, setSelectedProject] = useState<ProjectNode | null>(
    null,
  );
  const [purgingProject, setPurgingProject] = useState<ProjectInList | null>(
    null,
  );
  const [membersProject, setMembersProject] = useState<ProjectInList | null>(
    null,
  );
  const [projectAdminModalProjectId, setProjectAdminModalProjectId] = useState<
    string | null
  >(null);
  const [projectAdminQueryRef, loadProjectAdminQuery] =
    useQueryLoader<ProjectAdminSettingModalQuery>(ProjectAdminSettingQuery);
  const [queryParams, setQueryParams] = useQueryStates(
    {
      status: parseAsStringLiteral(['active', 'inactive']).withDefault(
        'active',
      ),
    },
    {
      history: 'replace',
    },
  );
  const {
    variables,
    queryOptions,
    order,
    setOrder,
    filter,
    setFilter,
    tablePaginationOption,
    setTablePaginationOption,
    fetchKey,
    updateFetchKey,
  } = useBAIOffsetPageStateOnSearchParam<AdminProjectFilter, ProjectOrderBy>({
    pageSize: 10,
    order: '-createdAt',
    orderFields: ['name', 'createdAt', 'updatedAt'],
  });
  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.ProjectPage',
  );
  const deferredFetchKey = queryOptions.fetchKey;

  const { supportedFields, exportCSV } = useCSVExport('projects');

  // Without a condition on `state` the server lists only READY projects.
  const statusFilter: AdminProjectFilter =
    queryParams.status === 'active'
      ? { state: { equals: 'READY' } }
      : { state: { in: ['DELETED', 'PURGING'] } };

  const queryVariables = {
    ...variables,
    filter: combineFilters<AdminProjectFilter>([
      filter,
      statusFilter,
      hasTypeCondition(filter) ? null : DEFAULT_TYPE_FILTER,
    ]),
  };

  const deferredValueQueryVariables = useDeferredValue(queryVariables);

  const { adminProjects } = useLazyLoadQuery<ProjectPageQuery>(
    graphql`
      query ProjectPageQuery(
        $limit: Int!
        $offset: Int!
        $filter: AdminProjectFilter
        $orderBy: [ProjectOrderBy!]
      ) {
        adminProjects(
          limit: $limit
          offset: $offset
          filter: $filter
          orderBy: $orderBy
        ) {
          items {
            id
            entityId
            state
            desiredState
            ...BAIProjectSettingModalFragment
            ...BAIProjectTableFragment
            ...BAIProjectBulkEditModalFragment
          }
          totalCount
        }
      }
    `,
    deferredValueQueryVariables,
    queryOptions,
  );

  const mutateDeactivateProject =
    useMutationWithPromise<ProjectPageDeactivateMutation>(graphql`
      mutation ProjectPageDeactivateMutation($id: UUID!) {
        deleteProject(id: $id) {
          id
          state
        }
      }
    `);

  const mutateRestoreProject =
    useMutationWithPromise<ProjectPageRestoreMutation>(graphql`
      mutation ProjectPageRestoreMutation($id: UUID!) {
        restoreProject(id: $id) {
          id
          state
        }
      }
    `);

  const mutatePurgeProject = useMutationWithPromise<ProjectPagePurgeMutation>(
    graphql`
      mutation ProjectPagePurgeMutation($id: UUID!) {
        purgeProject(id: $id) {
          id
          state
          desiredState
        }
      }
    `,
  );

  useLastPageFallback({
    current: tablePaginationOption.current,
    pageSize: tablePaginationOption.pageSize,
    totalCount: adminProjects.totalCount,
    isStale:
      deferredFetchKey !== fetchKey ||
      deferredValueQueryVariables !== queryVariables,
    onChangePage: (current) => setTablePaginationOption({ current }),
  });

  // The worker purges later: the rows being purged are re-read until they go.
  useStatusPolling({
    nodesQuery: graphql`
      query ProjectPagePurgingQuery($ids: [ID!]!) {
        nodes(ids: $ids) {
          ... on Project {
            id
            state
            desiredState
          }
        }
      }
    `,
    transitionIds: _.map(
      _.filter(
        adminProjects.items,
        (project) =>
          project.state === 'PURGING' || project.desiredState != null,
      ),
      'id',
    ),
    onStableTick: _.noop,
    onVanished: (ids) => {
      setSelectedProjectList((prev) =>
        prev.filter((project) => !ids.includes(project.id)),
      );
      updateFetchKey();
    },
  });

  // Open the project admin setting modal with a preloaded query so the row
  // action button (not the modal) carries the initial loading state: the
  // click event awaits `fetchQuery` to warm the store, then `loadQuery`
  // resolves from it instantly.
  const openProjectAdminSettingModal = async (project: ProjectInList) => {
    const roleVariables: ProjectAdminSettingModalQuery['variables'] = {
      filter: buildProjectAdminRoleFilter(project.entityId),
      limit: 100,
      offset: 0,
    };
    let roleData: ProjectAdminSettingModalQuery['response'] | undefined;
    try {
      roleData = await fetchQuery<ProjectAdminSettingModalQuery>(
        relayEnvironment,
        ProjectAdminSettingQuery,
        roleVariables,
      ).toPromise();
    } catch (error) {
      logger.error(error);
      message.error(
        error instanceof Error ? error.message : t('general.ErrorOccurred'),
      );
      return;
    }
    // The project's admin roles are resolved here, before the modal opens; a
    // project without one only gets an error message.
    const adminRoles = selectProjectAdminRoles(roleData);
    if (_.isEmpty(adminRoles)) {
      message.error(
        t('project.ProjectAdminRoleNotFound', {
          project: project.name,
        }),
      );
      return;
    }
    loadProjectAdminQuery(roleVariables, { fetchPolicy: 'store-or-network' });
    setProjectAdminModalProjectId(project.entityId);
  };

  const removeFromSelection = (projectId: string) => {
    setSelectedProjectList((prev) =>
      prev.filter((project) => project.id !== projectId),
    );
  };

  const handleDeactivateProject = async (project: ProjectInList) => {
    try {
      await mutateDeactivateProject({ id: project.entityId });
      message.success(t('project.ProjectDeactivated'));
      removeFromSelection(project.id);
      updateFetchKey();
    } catch (error) {
      message.error(
        getErrorMessage(error, t('project.FailedToDeactivateProject')),
      );
      logger.error(error);
    }
  };

  const handleRestoreProject = async (project: ProjectInList) => {
    try {
      await mutateRestoreProject({ id: project.entityId });
      message.success(t('project.ProjectActivated'));
      removeFromSelection(project.id);
      updateFetchKey();
    } catch (error) {
      message.error(
        getErrorMessage(error, t('project.FailedToActivateProject')),
      );
      logger.error(error);
    }
  };

  const handlePurgeProject = async () => {
    if (!purgingProject) {
      return;
    }
    try {
      await mutatePurgeProject({ id: purgingProject.entityId });
      message.success(t('project.ProjectPurgeRequested'));
      removeFromSelection(purgingProject.id);
      setPurgingProject(null);
      updateFetchKey();
    } catch (error) {
      message.error(getErrorMessage(error, t('project.FailedToPurgeProject')));
      logger.error(error);
    }
  };

  return (
    <BAICard
      activeTabKey="projects"
      tabList={[{ key: 'projects', label: t('webui.menu.Projects') }]}
    >
      <BAIFlex direction="column" align="stretch" gap="sm">
        <BAIFlex justify="between" align="start" wrap="wrap" gap="xs">
          <BAIFlex
            direction="row"
            gap="sm"
            align="start"
            wrap="wrap"
            style={{ flexShrink: 1 }}
          >
            <BAISegmentedControl
              value={queryParams.status}
              onChange={(value) => {
                setQueryParams({ status: value as typeof queryParams.status });
                setTablePaginationOption({ current: 1 });
                setSelectedProjectList([]);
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
            <BAIGraphQLPropertyFilter
              filterProperties={[
                {
                  key: 'name',
                  propertyLabel: t('project.Name'),
                  type: 'string',
                },
                {
                  key: 'type',
                  propertyLabel: t('project.Type'),
                  type: 'enum',
                  strictSelection: true,
                  defaultOperator: 'equals',
                  options: PROJECT_TYPES.map((type) => ({
                    label: type,
                    value: type,
                  })),
                },
                {
                  key: 'entityId',
                  propertyLabel: t('project.ProjectID'),
                  type: 'uuid',
                  rule: {
                    message: t('project.ProjectIDFilterRuleMessage'),
                    validate: (value) => isValidUUID(value),
                  },
                },
                {
                  key: 'createdAt',
                  propertyLabel: t('general.CreatedAt'),
                  type: 'datetime',
                },
                {
                  key: 'updatedAt',
                  propertyLabel: t('general.ModifiedAt'),
                  type: 'datetime',
                },
              ]}
              value={filter}
              onChange={(nextFilter) => {
                setFilter(nextFilter as AdminProjectFilter | undefined);
                setSelectedProjectList([]);
              }}
            />
          </BAIFlex>
          <BAIFlex gap="xs">
            {selectedProjectList.length > 0 && (
              <>
                <BAISelectionLabel
                  count={selectedProjectList.length}
                  onClearSelection={() => setSelectedProjectList([])}
                />
                {/* antd `Tooltip title=` wrapper dropped: `BAIButton` now
                    forwards `title` to Astryx's own `tooltip` prop AND uses it
                    as the icon-only button's accessible name, so the wrapper
                    was a second, weaker channel for the same string. */}
                <BAIButton
                  title={t('project.BulkEdit')}
                  icon={
                    <SquarePenIcon style={{ color: token('--color-info') }} />
                  }
                  onClick={toggleBulkEditModal}
                />
              </>
            )}
            <BAIFetchKeyButton
              value={fetchKey}
              autoUpdateDelay={null}
              loading={deferredFetchKey !== fetchKey}
              onChange={() => {
                updateFetchKey();
              }}
            />
            <BAIButton
              type="primary"
              icon={<PlusIcon />}
              onClick={toggleSettingModal}
            >
              {t('project.CreateProject')}
            </BAIButton>
          </BAIFlex>
        </BAIFlex>
        <BAIProjectTable
          projectFragment={adminProjects.items}
          loading={
            deferredFetchKey !== fetchKey ||
            deferredValueQueryVariables !== queryVariables
          }
          pagination={{
            pageSize: tablePaginationOption.pageSize,
            current: tablePaginationOption.current,
            total: adminProjects.totalCount,
            onChange: (current, pageSize) => {
              if (_.isNumber(pageSize) && _.isNumber(current)) {
                setTablePaginationOption({ current, pageSize });
                setSelectedProjectList([]);
              }
            },
          }}
          order={order}
          onChangeOrder={(nextOrder) => {
            setOrder(nextOrder);
          }}
          tableSettings={{
            columnOverrides,
            onColumnOverridesChange: setColumnOverrides,
          }}
          customizeColumns={(columns) =>
            columns.map((col) =>
              col.key === 'name'
                ? {
                    ...col,
                    render: (_name: string, record: ProjectInList) => {
                      const isModelStore = record.type === 'MODEL_STORE';
                      const isPurging =
                        record.state === 'PURGING' ||
                        record.desiredState != null;
                      return (
                        <BAINameActionCell
                          title={
                            isPurging ? (
                              <BAIFlex gap="xs">
                                <BAIText ellipsis={{ tooltip: true }}>
                                  {record.name}
                                </BAIText>
                                <Badge
                                  variant="warning"
                                  label={t('general.Deleting')}
                                />
                              </BAIFlex>
                            ) : (
                              record.name
                            )
                          }
                          showActions="always"
                          actions={[
                            ...(record.state === 'READY'
                              ? [
                                  {
                                    key: 'members',
                                    title: t('project.Members'),
                                    icon: <UsersIcon />,
                                    disabled: isPurging,
                                    onClick: () => {
                                      setMembersProject(record);
                                    },
                                  },
                                ]
                              : []),
                            {
                              key: 'set-project-admin',
                              title: t('project.SetProjectAdmin'),
                              icon: <ShieldUserIcon />,
                              disabled: isModelStore || isPurging,
                              action: () =>
                                openProjectAdminSettingModal(record),
                            },
                            {
                              key: 'edit',
                              title: t('project.EditProject'),
                              icon: <SquarePenIcon />,
                              disabled: isModelStore || isPurging,
                              onClick: () => {
                                const node = _.find(adminProjects.items, {
                                  id: record.id,
                                });
                                if (node) {
                                  setSelectedProject(node);
                                  toggleSettingModal();
                                }
                              },
                            },
                            ...(record.state === 'READY'
                              ? [
                                  {
                                    key: 'deactivate',
                                    title: t('project.Deactivate'),
                                    icon: <BanIcon />,
                                    type: 'danger' as const,
                                    disabled: isModelStore || isPurging,
                                    popConfirm: {
                                      title: t('project.DeactivateProject'),
                                      description: record.name,
                                      okButtonProps: { danger: true },
                                      okText: t('project.Deactivate'),
                                      onConfirm: () =>
                                        handleDeactivateProject(record),
                                    },
                                  },
                                ]
                              : [
                                  {
                                    key: 'activate',
                                    title: t('project.Activate'),
                                    icon: <UndoIcon />,
                                    disabled: isModelStore || isPurging,
                                    popConfirm: {
                                      title: t('project.ActivateProject'),
                                      description: record.name,
                                      okText: t('project.Activate'),
                                      onConfirm: () =>
                                        handleRestoreProject(record),
                                    },
                                  },
                                  {
                                    key: 'purge',
                                    title: t('project.Purge'),
                                    icon: <Trash2 size="1em" />,
                                    type: 'danger' as const,
                                    disabled: isModelStore || isPurging,
                                    onClick: () => {
                                      setPurgingProject(record);
                                    },
                                  },
                                ]),
                          ]}
                        />
                      );
                    },
                  }
                : col,
            )
          }
          exportSettings={
            !_.isEmpty(supportedFields)
              ? {
                  supportedFields,
                  onExport: async (selectedExportKeys) => {
                    await exportCSV(selectedExportKeys).catch((err) => {
                      message.error(t('general.ErrorOccurred'));
                      logger.error(err);
                    });
                  },
                }
              : undefined
          }
          rowSelection={{
            type: 'checkbox',
            onChange: (keys) => {
              setSelectedProjectList(
                _.filter(adminProjects.items, (node) => keys.includes(node.id)),
              );
            },
            selectedRowKeys: _.map(selectedProjectList, 'id'),
            getCheckboxProps: (record) => ({
              disabled:
                record.type === 'MODEL_STORE' ||
                record.state === 'PURGING' ||
                record.desiredState != null,
            }),
          }}
        />
        <BAIProjectSettingModal
          open={openSettingModal}
          onOk={() => {
            updateFetchKey();
            toggleSettingModal();
            setSelectedProject(null);
          }}
          onCancel={() => {
            toggleSettingModal();
            setSelectedProject(null);
          }}
          projectFragment={selectedProject}
        />
        <BAIProjectBulkEditModal
          open={openBulkEditModal}
          selectedProjectFragments={selectedProjectList}
          onOk={() => {
            updateFetchKey();
            toggleBulkEditModal();
            setSelectedProjectList([]);
          }}
          onCancel={() => {
            toggleBulkEditModal();
          }}
        />
        <BAIUnmountAfterClose>
          <ProjectMembersModal
            open={!!membersProject}
            projectId={membersProject?.entityId ?? ''}
            projectName={membersProject?.name ?? ''}
            onCancel={() => setMembersProject(null)}
          />
        </BAIUnmountAfterClose>
        {projectAdminQueryRef != null && (
          <BAIUnmountAfterClose>
            <ProjectAdminSettingModal
              open={!!projectAdminModalProjectId}
              queryRef={projectAdminQueryRef}
              projectId={projectAdminModalProjectId ?? ''}
              onReload={loadProjectAdminQuery}
              onCancel={() => setProjectAdminModalProjectId(null)}
            />
          </BAIUnmountAfterClose>
        )}
        <BAIDeleteConfirmModal
          open={!!purgingProject}
          title={t('project.PurgeProject')}
          target={t('general.Project')}
          items={
            purgingProject
              ? [{ key: purgingProject.id, label: purgingProject.name ?? '' }]
              : []
          }
          confirmText={purgingProject?.name ?? ''}
          requireConfirmInput
          inputProps={{
            placeholder: purgingProject?.name ?? '',
          }}
          okText={t('project.Purge')}
          onOk={handlePurgeProject}
          onCancel={() => setPurgingProject(null)}
        />
      </BAIFlex>
    </BAICard>
  );
};

export default ProjectPage;
