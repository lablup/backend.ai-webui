/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AdminDeploymentFilter,
  AdminDeploymentQuery as AdminDeploymentQueryType,
  DeploymentOrderBy,
} from '../../../__generated__/AdminDeploymentQuery.graphql';
import type { AdminDeploymentTerminateMutation } from '../../../__generated__/AdminDeploymentTerminateMutation.graphql';
import { App } from '../../../app-shim';
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import DeploymentRevisionDetailDrawer from '../../../components/DeploymentRevisionDetailDrawer';
import DeploymentSettingModal from '../../../components/DeploymentSettingModal';
import DeploymentStatusCategoryControl, {
  type DeploymentStatusCategory,
  deploymentStatusCategoryFilter,
  isDeploymentTerminationRequested,
  splitDeploymentFilter,
  ADMIN_DEPLOYMENT_FILTER_KEYS,
} from '../../../components/DeploymentStatusCategoryControl';
import {
  convertFirstV2OrderByToString,
  convertToV2OrderBy,
} from '../../../helper';
import { buildPath } from '../../../helper/pathBuilder';
import { useWebUINavigate } from '../../../hooks';
import { useCurrentScope } from '../../../hooks/useCurrentProject';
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
  DeploymentOrderValue,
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
import {
  graphql,
  PreloadedQuery,
  useMutation,
  usePreloadedQuery,
  UseQueryLoaderLoadQueryOptions,
} from 'react-relay';

export const AdminDeploymentQuery = graphql`
  query AdminDeploymentQuery(
    $filter: AdminDeploymentFilter
    $orderBy: [DeploymentOrderBy!]
    $limit: Int
    $offset: Int
  ) {
    adminDeployments(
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
`;

export interface AdminDeploymentProps {
  queryRef: PreloadedQuery<AdminDeploymentQueryType>;
  onReload: (
    variables: AdminDeploymentQueryType['variables'],
    options?: UseQueryLoaderLoadQueryOptions,
  ) => void;
  tableSettings: BAITableSettings;
}

/**
 * `order` is `[-]<camelCaseKey>`; a key the table cannot sort by is dropped.
 * Shared with `AdminDeploymentPage`, which sanitizes URL-supplied `order`
 * before the tab's first query runs.
 */
export const sanitizeDeploymentOrder = (
  order: string | null | undefined,
): string | null => {
  if (!order) return null;
  const key = order.startsWith('-') ? order.slice(1) : order;
  return _.includes(availableDeploymentSorterKeys, key) ? order : null;
};

const AdminDeployment = ({
  queryRef,
  onReload,
  tableSettings,
}: AdminDeploymentProps) => {
  'use memo';
  const { domain: domainScope } = useCurrentScope();
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const webUINavigate = useWebUINavigate();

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

  // The tab scope sits beside the user's conditions at the top level.
  const { statusCategory, userFilter } = splitDeploymentFilter(
    queryRef.variables.filter,
    ADMIN_DEPLOYMENT_FILTER_KEYS,
  );

  const order =
    (convertFirstV2OrderByToString(
      queryRef.variables.orderBy,
    ) as DeploymentOrderValue | null) ?? undefined;

  const pageSize = queryRef.variables.limit ?? 10;
  const offset = queryRef.variables.offset ?? 0;
  const current = pageSize ? Math.floor(offset / pageSize) + 1 : 1;

  const deferredQueryRef = useDeferredValue(queryRef);
  const isRefetching = deferredQueryRef !== queryRef;

  const { adminDeployments } = usePreloadedQuery<AdminDeploymentQueryType>(
    AdminDeploymentQuery,
    deferredQueryRef,
  );

  const deploymentNodes = filterOutNullAndUndefined(adminDeployments.items);
  useDeploymentStatusPolling(deploymentNodes, () =>
    onReload(queryRef.variables, { fetchPolicy: 'network-only' }),
  );
  const total = adminDeployments.totalCount;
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
      mutation AdminDeploymentTerminateMutation($id: UUID!) {
        terminateDeployment(id: $id) {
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
            scope={domainScope}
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
  ];

  return (
    <>
      <BAIFlex direction="column" align="stretch" gap="sm">
        <BAIFlex justify="between" wrap="wrap" gap="sm">
          <BAIFlex gap="sm" align="start" wrap="wrap" style={{ flexShrink: 1 }}>
            <DeploymentStatusCategoryControl
              value={statusCategory}
              onChange={(nextCategory: DeploymentStatusCategory) => {
                onReload(
                  {
                    ...queryRef.variables,
                    filter: {
                      ...userFilter,
                      ...deploymentStatusCategoryFilter(nextCategory),
                    },
                    offset: 0,
                  },
                  { fetchPolicy: 'network-only' },
                );
              }}
            />
            <BAIGraphQLPropertyFilter<AdminDeploymentFilter>
              filterProperties={filterProperties}
              value={userFilter ?? undefined}
              onChange={(value) => {
                onReload(
                  {
                    ...queryRef.variables,
                    filter: {
                      ...(value ?? {}),
                      ...deploymentStatusCategoryFilter(statusCategory),
                    },
                    offset: 0,
                  },
                  { fetchPolicy: 'network-only' },
                );
              }}
            />
          </BAIFlex>
          <AutoUpdateFetchKeyButton
            settingId="admin-deployment-list"
            defaultAutoUpdateDelay={15_000}
            onChange={() =>
              onReload(queryRef.variables, { fetchPolicy: 'network-only' })
            }
            loading={isRefetching}
          />
        </BAIFlex>
        <BAIModelDeploymentNodes
          onEditLabels={isLabelable ? setLabelingDeployment : undefined}
          showLabelsByDefault
          onLabelClick={(label) => {
            onReload(
              {
                ...queryRef.variables,
                filter: {
                  ...toEntityLabelFilter(label),
                  ...deploymentStatusCategoryFilter(statusCategory),
                },
                offset: 0,
              },
              { fetchPolicy: 'network-only' },
            );
          }}
          deploymentsFrgmt={deploymentNodes}
          loading={isRefetching}
          order={order}
          onChangeOrder={(nextOrder) => {
            onReload(
              {
                ...queryRef.variables,
                orderBy: convertToV2OrderBy<DeploymentOrderBy>(
                  nextOrder ?? undefined,
                ),
                offset: 0,
              },
              { fetchPolicy: 'network-only' },
            );
          }}
          pagination={{
            current,
            pageSize,
            total,
            onChange: (nextCurrent, nextPageSize) =>
              onReload(
                {
                  ...queryRef.variables,
                  limit: nextPageSize,
                  offset:
                    nextCurrent > 1 ? (nextCurrent - 1) * nextPageSize : 0,
                },
                { fetchPolicy: 'network-only' },
              ),
          }}
          tableSettings={tableSettings}
          // Same order as the user deployment list, plus owner and the admin
          // columns (#11759).
          customizeColumns={(base) => {
            const allowedKeys = [
              'name',
              'status',
              'endpointUrl',
              'openToPublic',
              'replicaSummary',
              'model',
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
          if (success)
            onReload(queryRef.variables, { fetchPolicy: 'network-only' });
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
            variables: { id: deletingDeployment.entityId },
            onCompleted: (_response, errors) => {
              if (errors && errors.length > 0) {
                logger.error('Failed to terminate deployment', errors);
                message.error(t('deployment.FailedToDeleteDeployment'));
                return;
              }
              message.success(t('deployment.DeploymentTerminating'));
              setDeletingDeploymentId(null);
              onReload(queryRef.variables, { fetchPolicy: 'network-only' });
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
          onClose={() => setDrawerRevisionId(null)}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default AdminDeployment;
