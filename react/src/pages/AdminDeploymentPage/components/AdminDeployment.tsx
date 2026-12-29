/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AdminDeploymentFilter,
  AdminDeploymentQuery as AdminDeploymentQueryType,
  DeploymentOrderBy,
  ModelDeploymentOrderBy,
  AdminModelDeploymentFilter,
} from '../../../__generated__/AdminDeploymentQuery.graphql';
import type { AdminDeploymentTerminateMutation } from '../../../__generated__/AdminDeploymentTerminateMutation.graphql';
import { App } from '../../../app-shim';
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import DeploymentRevisionDetailDrawer from '../../../components/DeploymentRevisionDetailDrawer';
import DeploymentSettingModal from '../../../components/DeploymentSettingModal';
import DeploymentStatusCategoryControl from '../../../components/DeploymentStatusCategoryControl';
import type { DeploymentKind } from '../../../helper/deploymentKind';
import {
  type DeploymentStatusCategory,
  deploymentStatusCategoryFilter,
  isDeploymentTerminationRequested,
  splitDeploymentFilter,
  ADMIN_DEPLOYMENT_FILTER_KEYS,
  ADMIN_MODEL_DEPLOYMENT_FILTER_KEYS,
} from '../../../helper/deploymentStatusCategory';
import { buildPath } from '../../../helper/pathBuilder';
import { useWebUILocation, useWebUINavigate } from '../../../hooks';
import { useCurrentUserInfo } from '../../../hooks/backendai';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import { useDeploymentStatusPolling } from '../../../hooks/useDeploymentStatusPolling';
import { Link } from '@lablup/ui-common/Link';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIAdminProjectSelect,
  BAIAdminResourceGroupSelect,
  BAIDeleteConfirmModal,
  BAIFlex,
  BAIGraphQLFilterProperty,
  BAIGraphQLPropertyFilter,
  BAIModelDeploymentNodes,
  BAINameActionCell,
  type BAITableSettings,
  BAIUnmountAfterClose,
  BAIScopedUserSelect,
  availableDeploymentSorterKeys,
  combineFilters,
  filterOutNullAndUndefined,
  isDeploymentInStoppedCategory,
  isValidUUID,
  useBAILogger,
  BAIEntityLabelSettingModal,
  toEntityLabelFilter,
  useIsLabelableEntityType,
  type ModelDeploymentNodeInList,
  BAISelect,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Trash2, SquarePenIcon } from 'lucide-react';
import { useDeferredValue, useState, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery, useMutation } from 'react-relay';

export interface AdminDeploymentProps {
  kind: DeploymentKind;
  tableSettings: BAITableSettings;
}

const AdminDeployment = ({ kind, tableSettings }: AdminDeploymentProps) => {
  'use memo';
  const [{ domainId }] = useCurrentUserInfo();
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const webUINavigate = useWebUINavigate();
  const location = useWebUILocation();
  const isModel = kind === 'model';

  const [editingDeploymentId, setEditingDeploymentId] = useState<string | null>(
    null,
  );
  const [deletingDeploymentId, setDeletingDeploymentId] = useState<
    string | null
  >(null);
  const isLabelable = useIsLabelableEntityType('deployment');
  const [labelingDeployment, setLabelingDeployment] =
    useState<ModelDeploymentNodeInList | null>(null);
  const [drawerRevisionId, setDrawerRevisionId] = useState<string | null>(null);

  const {
    variables,
    queryOptions,
    order,
    setOrder,
    filter: rawFilter,
    setFilter,
    tablePaginationOption,
    setTablePaginationOption,
    fetchKey,
    updateFetchKey,
  } = useBAIOffsetPageStateOnSearchParam<
    AdminDeploymentFilter,
    DeploymentOrderBy
  >({
    pageSize: 10,
    order: '-createdAt',
    orderFields: availableDeploymentSorterKeys,
  });

  // The status scope sits beside the user's conditions at the top level.
  const { statusCategory, userFilter } = splitDeploymentFilter(
    rawFilter,
    isModel ? ADMIN_MODEL_DEPLOYMENT_FILTER_KEYS : ADMIN_DEPLOYMENT_FILTER_KEYS,
  );
  const scopedFilter =
    combineFilters<AdminDeploymentFilter>([
      { ...userFilter, ...deploymentStatusCategoryFilter(statusCategory) },
      // Also matches a deployment nothing manages.
      isModel ? null : { managedBy: { notEquals: 'MODEL_DEPLOYMENT' } },
    ]) ?? undefined;
  const queryVariables = {
    isModel,
    filter: isModel ? undefined : scopedFilter,
    // The keys left on the model tab are ones both filters have.
    modelFilter: isModel
      ? (scopedFilter as AdminModelDeploymentFilter | undefined)
      : undefined,
    orderBy: isModel ? undefined : variables.orderBy,
    modelOrderBy: isModel
      ? (variables.orderBy as ReadonlyArray<ModelDeploymentOrderBy> | undefined)
      : undefined,
    limit: variables.limit,
    offset: variables.offset,
  };

  const deferredQueryVariables = useDeferredValue(queryVariables);
  const deferredFetchKey = useDeferredValue(fetchKey);
  const isRefetching =
    deferredQueryVariables !== queryVariables || deferredFetchKey !== fetchKey;

  const data = useLazyLoadQuery<AdminDeploymentQueryType>(
    graphql`
      query AdminDeploymentQuery(
        $isModel: Boolean!
        $filter: AdminDeploymentFilter
        $modelFilter: AdminModelDeploymentFilter
        $orderBy: [DeploymentOrderBy!]
        $modelOrderBy: [ModelDeploymentOrderBy!]
        $limit: Int
        $offset: Int
      ) {
        adminModelDeployments(
          filter: $modelFilter
          orderBy: $modelOrderBy
          limit: $limit
          offset: $offset
        ) @include(if: $isModel) {
          totalCount
          items {
            ...BAIModelDeploymentNodes_modelDeployments
            currentRevision {
              ...DeploymentRevisionDetail_modelRevision
            }
            deployment {
              id
              entityId
              name
              state
              desiredState
              targetRevisionId
              ...BAIModelDeploymentNodesFragment
              ...DeploymentSettingModal_deployment
              currentRevision {
                id
                revisionNumber
                ...DeploymentRevisionDetail_revision
              }
            }
          }
        }
        adminDeployments(
          filter: $filter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) @skip(if: $isModel) {
          totalCount
          items {
            id
            entityId
            name
            state
            desiredState
            targetRevisionId
            ...BAIModelDeploymentNodesFragment @arguments(withImage: true)
            ...DeploymentSettingModal_deployment
            currentRevision {
              id
              revisionNumber
              ...DeploymentRevisionDetail_revision
            }
          }
        }
      }
    `,
    deferredQueryVariables,
    queryOptions,
  );

  const modelDeployments = filterOutNullAndUndefined(
    data.adminModelDeployments?.items,
  );
  const deploymentNodes = filterOutNullAndUndefined(
    isModel
      ? modelDeployments.map((item) => item.deployment)
      : data.adminDeployments?.items,
  );
  useDeploymentStatusPolling(deploymentNodes, updateFetchKey);
  const total =
    (isModel ? data.adminModelDeployments : data.adminDeployments)
      ?.totalCount ?? 0;
  const editingDeployment =
    editingDeploymentId == null
      ? null
      : (deploymentNodes.find((n) => n.entityId === editingDeploymentId) ??
        null);
  const deletingDeployment =
    deletingDeploymentId == null
      ? null
      : (deploymentNodes.find((n) => n.entityId === deletingDeploymentId) ??
        null);
  const drawerRevision =
    drawerRevisionId == null
      ? null
      : (deploymentNodes.find((n) => n.id === drawerRevisionId)
          ?.currentRevision ?? null);

  const [commitTerminateMutation, isInFlightTerminateMutation] =
    useMutation<AdminDeploymentTerminateMutation>(graphql`
      mutation AdminDeploymentTerminateMutation(
        $id: UUID!
        $isModel: Boolean!
      ) {
        terminateModelDeployment(id: $id) @include(if: $isModel) {
          id
          deployment {
            id
            state
            desiredState
          }
        }
        terminateDeployment(id: $id) @skip(if: $isModel) {
          id
          state
          desiredState
        }
      }
    `);

  const uuidRule = {
    message: t('general.InvalidUUID'),
    validate: (value: string) => isValidUUID(value.toLowerCase()),
  };

  const filterProperties: Array<BAIGraphQLFilterProperty> = [
    {
      key: 'name',
      propertyLabel: t('deployment.filter.Name'),
      type: 'string',
    },
    {
      key: 'url',
      propertyLabel: t('deployment.filter.EndpointUrl'),
      type: 'string',
    },
    {
      key: 'openToPublic',
      propertyLabel: t('deployment.filter.OpenToPublic'),
      type: 'boolean',
    },
    {
      key: 'resourceGroupId',
      propertyLabel: t('deployment.filter.ResourceGroup'),
      type: 'uuid' as const,
      fixedOperator: 'equals' as const,
      rule: uuidRule,
      renderInput: ({ onAddCondition, value, isDisabled }) => (
        <BAIAdminResourceGroupSelect
          label={t('deployment.filter.ResourceGroup')}
          isLabelHidden
          value={value}
          isDisabled={isDisabled}
          onChange={(next) =>
            onAddCondition(
              next as string | undefined,
              // The picker emits the UUID; no label is handed back.
              undefined,
            )
          }
        />
      ),
    },
    {
      key: 'projectId',
      propertyLabel: t('deployment.Project'),
      type: 'uuid' as const,
      fixedOperator: 'equals' as const,
      rule: uuidRule,
      renderInput: ({ onAddCondition, value, isDisabled }) => (
        <BAIAdminProjectSelect
          label={t('deployment.Project')}
          isLabelHidden
          value={value}
          isDisabled={isDisabled}
          onChange={(next, option) =>
            onAddCondition(
              next as string | undefined,
              Array.isArray(option) ? option[0]?.label : option?.label,
            )
          }
        />
      ),
    },
    {
      key: 'createdAt',
      propertyLabel: t('deployment.filter.CreatedAt'),
      type: 'datetime' as const,
      operators: ['after' as const, 'before' as const],
      defaultOperator: 'after' as const,
    },
    {
      key: 'terminatedAt',
      propertyLabel: t('deployment.filter.DestroyedAt'),
      type: 'datetime' as const,
      operators: ['after' as const, 'before' as const],
      defaultOperator: 'after' as const,
    },
    {
      key: 'creatorId',
      propertyLabel: t('deployment.Owner'),
      type: 'uuid' as const,
      fixedOperator: 'equals' as const,
      rule: uuidRule,
      renderInput: ({ onAddCondition, value, isDisabled }) => (
        <Suspense fallback={<BAISelect disabled loading />}>
          <BAIScopedUserSelect
            scope={{ domainIds: [domainId] }}
            valuePropName="id"
            label={t('deployment.Owner')}
            isLabelHidden
            value={value}
            isDisabled={isDisabled}
            onChange={(next, option) =>
              // The picker emits the user UUID; forward the option label
              // (email) so the condition tag stays readable.
              onAddCondition(
                next as string | undefined,
                Array.isArray(option) ? option[0]?.label : option?.label,
              )
            }
          />
        </Suspense>
      ),
    },
    // `replicas.some.X` nests as ReplicaRelationFilter -> ReplicaFilter -> the
    // per-field filter, which is what `buildNestedFilter` emits from the key.
    ...(isModel
      ? []
      : [
          {
            key: 'replicas.some.state',
            propertyLabel: t('deployment.filter.ReplicaStatus'),
            type: 'enum' as const,
            fixedOperator: 'equals' as const,
            strictSelection: true,
            options: [
              { label: t('replicaStatus.Provisioning'), value: 'CREATING' },
              { label: t('replicaStatus.Running'), value: 'RUNNING' },
              { label: t('replicaStatus.Terminating'), value: 'TERMINATING' },
              { label: t('replicaStatus.Terminated'), value: 'TERMINATED' },
            ],
          },
          // TODO(needs-backend): `Replica.healthState` is free text with no
          // documented values, so the health filter is hidden.
          {
            key: 'replicas.some.traffic',
            propertyLabel: t('deployment.filter.ReplicaTrafficStatus'),
            type: 'enum' as const,
            fixedOperator: 'equals' as const,
            strictSelection: true,
            options: [
              { label: t('replicaStatus.Active'), value: 'ACTIVE' },
              { label: t('replicaStatus.Inactive'), value: 'INACTIVE' },
            ],
          },
        ]),
    ...(isLabelable && !isModel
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
  ];

  return (
    <>
      <BAIFlex direction="column" align="stretch" gap="sm">
        <BAIFlex justify="between" wrap="wrap" gap="sm">
          <BAIFlex gap="sm" align="start" wrap="wrap" style={{ flexShrink: 1 }}>
            <DeploymentStatusCategoryControl
              value={statusCategory}
              onChange={(nextCategory: DeploymentStatusCategory) => {
                setFilter({
                  ...userFilter,
                  ...deploymentStatusCategoryFilter(nextCategory),
                });
              }}
            />
            <BAIGraphQLPropertyFilter<AdminDeploymentFilter>
              filterProperties={filterProperties}
              value={userFilter}
              onChange={(value) =>
                setFilter({
                  ...(value ?? {}),
                  ...deploymentStatusCategoryFilter(statusCategory),
                })
              }
            />
          </BAIFlex>
          <AutoUpdateFetchKeyButton
            settingId="admin-deployment-list"
            defaultAutoUpdateDelay={15_000}
            value={fetchKey}
            onChange={updateFetchKey}
            loading={isRefetching}
          />
        </BAIFlex>
        <BAIModelDeploymentNodes
          onEditLabels={isLabelable ? setLabelingDeployment : undefined}
          showLabelsByDefault
          onLabelClick={
            isModel
              ? undefined
              : (label) =>
                  setFilter({
                    ...toEntityLabelFilter(label),
                    ...deploymentStatusCategoryFilter(statusCategory),
                  })
          }
          deploymentsFrgmt={deploymentNodes}
          modelDeploymentsFrgmt={isModel ? modelDeployments : undefined}
          showImageColumns={!isModel}
          loading={isRefetching}
          order={order}
          onChangeOrder={(nextOrder) => setOrder(nextOrder)}
          pagination={{
            current: tablePaginationOption.current,
            pageSize: tablePaginationOption.pageSize,
            total,
            onChange: (current, pageSize) =>
              setTablePaginationOption({ current, pageSize }),
          }}
          tableSettings={tableSettings}
          // Same order as the user deployment list, plus owner and the admin
          // columns (#11759).
          customizeColumns={(base) => {
            const allowedKeys = [
              'name',
              ...(isModel ? ['model', 'runtimeVariant'] : ['image', 'port']),
              'status',
              'replicaSummary',
              'endpointUrl',
              'openToPublic',
              'currentRevisionNumber',
              'createdAt',
              'owner',
              'labels',
              'id',
              'updatedAt',
              'resourceGroup',
              'domainName',
              'projectId',
            ];
            const defaultVisibleKeys = new Set([
              'name',
              'status',
              'endpointUrl',
              'openToPublic',
              'replicaSummary',
              'model',
              'runtimeVariant',
              'image',
              'port',
              'currentRevisionNumber',
              'createdAt',
              'owner',
              'labels',
            ]);
            return allowedKeys
              .flatMap((key) => base.filter((col) => col.key === key))
              .map((col) => {
                if (col.key === 'name') {
                  return {
                    ...col,
                    render: (_value, record) => {
                      const destroying =
                        isDeploymentInStoppedCategory(record.state) ||
                        isDeploymentTerminationRequested(
                          deploymentNodes.find(
                            (n) => n.entityId === record.entityId,
                          ),
                        );
                      return (
                        <BAINameActionCell
                          title={record.name}
                          onTitleClick={() =>
                            webUINavigate(
                              buildPath(
                                'admin',
                                `deployments/${record.entityId}`,
                              ),
                              {
                                state: {
                                  listHref: `${location.pathname}${location.search}`,
                                },
                              },
                            )
                          }
                          copyable
                          showActions="always"
                          actions={[
                            {
                              key: 'edit',
                              title: t('deployment.EditDeployment'),
                              icon: <SquarePenIcon />,
                              disabled: destroying,
                              onClick: () =>
                                setEditingDeploymentId(record.entityId),
                            },
                            {
                              key: 'delete',
                              title: t('deployment.DeleteDeployment'),
                              icon: <Trash2 size="1em" />,
                              type: 'danger',
                              disabled: destroying,
                              onClick: () =>
                                setDeletingDeploymentId(record.entityId),
                            },
                          ]}
                        />
                      );
                    },
                  };
                }
                const defaultHidden = !defaultVisibleKeys.has(
                  col.key as string,
                );
                if (col.key === 'currentRevisionNumber') {
                  return {
                    ...col,
                    defaultHidden,
                    render: (_value, record) => {
                      const revisionNumber = deploymentNodes.find(
                        (n) => n.id === record.id,
                      )?.currentRevision?.revisionNumber;
                      if (revisionNumber == null) {
                        return <Text color="secondary">-</Text>;
                      }
                      return (
                        <Link
                          onClick={() => setDrawerRevisionId(record.id)}
                        >{`#${revisionNumber}`}</Link>
                      );
                    },
                  };
                }
                return { ...col, defaultHidden };
              });
          }}
        />
      </BAIFlex>
      <BAIEntityLabelSettingModal
        open={!!labelingDeployment}
        entityType="deployment"
        targets={
          labelingDeployment
            ? [
                {
                  entityId: labelingDeployment.entityId,
                  name: labelingDeployment.name,
                },
              ]
            : []
        }
        entityLabelsFrgmt={labelingDeployment?.entityLabels}
        onRequestClose={(success) => {
          setLabelingDeployment(null);
          if (success) updateFetchKey();
        }}
      />
      {/* Edit-only call site: the deployment already belongs to a project, so
          the props union rejects a `project` here entirely (ADR-0001). That
          member requires a non-null fragment, hence the guard. */}
      {editingDeployment != null && (
        <DeploymentSettingModal
          open
          deploymentFrgmt={editingDeployment}
          onRequestClose={() => {
            setEditingDeploymentId(null);
          }}
        />
      )}
      <BAIDeleteConfirmModal
        open={!!deletingDeployment}
        title={t('deployment.DeleteDeployment')}
        target={t('deployment.Deployment')}
        items={
          deletingDeployment
            ? [
                {
                  key: deletingDeployment.id,
                  label: deletingDeployment.name,
                },
              ]
            : []
        }
        confirmText={deletingDeployment?.name ?? ''}
        requireConfirmInput
        inputProps={{
          placeholder: deletingDeployment?.name ?? '',
        }}
        okButtonProps={{ loading: isInFlightTerminateMutation }}
        onOk={() => {
          if (!deletingDeployment) return;
          commitTerminateMutation({
            variables: { id: deletingDeployment.entityId, isModel },
            onCompleted: (_response, errors) => {
              if (errors && errors.length > 0) {
                logger.error('Failed to terminate deployment', errors);
                message.error(t('deployment.FailedToDeleteDeployment'));
                return;
              }
              message.success(t('deployment.DeploymentTerminating'));
              setDeletingDeploymentId(null);
              updateFetchKey();
            },
            onError: (error) => {
              logger.error('Failed to terminate deployment', error);
              message.error(t('deployment.FailedToDeleteDeployment'));
            },
          });
        }}
        onCancel={() => setDeletingDeploymentId(null)}
      />
      <BAIUnmountAfterClose>
        <DeploymentRevisionDetailDrawer
          open={!!drawerRevision}
          revisionFrgmt={drawerRevision}
          modelRevisionFrgmt={
            modelDeployments.find(
              (item) => item.deployment?.id === drawerRevisionId,
            )?.currentRevision
          }
          isModelDeployment={isModel}
          onClose={() => setDrawerRevisionId(null)}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default AdminDeployment;
