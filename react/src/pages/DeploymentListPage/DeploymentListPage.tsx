/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  DeploymentListPageQuery,
  DeploymentOrderBy,
  ModelDeploymentOrderBy,
  ScopedDeploymentFilter,
  ScopedModelDeploymentFilter,
} from '../../__generated__/DeploymentListPageQuery.graphql';
import type { DeploymentListPageTerminateMutation } from '../../__generated__/DeploymentListPageTerminateMutation.graphql';
import type { DeploymentRevisionDetail_modelRevision$key } from '../../__generated__/DeploymentRevisionDetail_modelRevision.graphql';
import type { DeploymentRevisionDetail_revision$key } from '../../__generated__/DeploymentRevisionDetail_revision.graphql';
import { App } from '../../app-shim';
import AutoUpdateFetchKeyButton from '../../components/AutoUpdateFetchKeyButton';
import { DeploymentFirstRevisionModal } from '../../components/DeploymentAddRevisionModal';
import DeploymentRevisionDetailDrawer from '../../components/DeploymentRevisionDetailDrawer';
import DeploymentSettingModal from '../../components/DeploymentSettingModal';
import DeploymentStatusCategoryControl from '../../components/DeploymentStatusCategoryControl';
import {
  deploymentKindParser,
  type DeploymentKind,
} from '../../helper/deploymentKind';
import {
  DEPLOYMENT_STATUS_CATEGORIES,
  deploymentStatusCategoryFilter,
  isDeploymentTerminationRequested,
  sanitizeDeploymentFilter,
  DEPLOYMENT_FILTER_KEYS,
  MODEL_DEPLOYMENT_FILTER_KEYS,
} from '../../helper/deploymentStatusCategory';
import {
  useTabQuerySnapshot,
  useWebUILocation,
  useWebUINavigate,
} from '../../hooks';
import { useBAIOffsetPageStateOnSearchParam } from '../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import { useCreateActionArrival } from '../../hooks/useCreateActionArrival';
import {
  useCurrentProjectValue,
  useCurrentScope,
} from '../../hooks/useCurrentProject';
import { useDeploymentStatusPolling } from '../../hooks/useDeploymentStatusPolling';
import { useProjectPath } from '../../hooks/useRouteScope';
import { toProjectContext } from '../../types/projectContext';
import GeneralDeploymentModal from './components/GeneralDeploymentModal';
import WebMCPDeploymentListTools from './components/WebMCPDeploymentTools';
import { Button } from '@lablup/ui-common/Button';
import { Link } from '@lablup/ui-common/Link';
import { Text } from '@lablup/ui-common/Text';
import {
  BAISkeleton,
  BAICard,
  combineFilters,
  BAIDeleteConfirmModal,
  BAIFlex,
  BAIGraphQLFilterProperty,
  BAIGraphQLPropertyFilter,
  BAIModelDeploymentNodes,
  BAINameActionCell,
  BAIUnmountAfterClose,
  availableDeploymentSorterKeys,
  filterOutNullAndUndefined,
  isDeploymentInStoppedCategory,
  useBAILogger,
  useToggle,
  BAIEntityLabelSettingModal,
  toEntityLabelFilter,
  useIsLabelableEntityType,
  type ModelDeploymentNodeInList,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Trash2, SquarePenIcon } from 'lucide-react';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import React, { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery, useMutation } from 'react-relay';

interface DeploymentListPageContentProps {
  kind: DeploymentKind;
  /** Owned by the page so the trigger can live in the card's `extra` slot. */
  isCreating: boolean;
  onCloseCreate: () => void;
}

const DeploymentListPageContent: React.FC<DeploymentListPageContentProps> = ({
  kind,
  isCreating,
  onCloseCreate,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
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
  const [drawerRevision, setDrawerRevision] = useState<{
    frgmt: DeploymentRevisionDetail_revision$key;
    // Kept with the revision, so a list refresh cannot mix two revisions.
    modelRevisionFrgmt?: DeploymentRevisionDetail_modelRevision$key | null;
  } | null>(null);

  const currentProject = useCurrentProjectValue();
  const pageProject = toProjectContext(currentProject);
  const { user: userScope } = useCurrentScope();

  const [statusCategory, setStatusCategory] = useQueryState(
    'statusCategory',
    parseAsStringLiteral(DEPLOYMENT_STATUS_CATEGORIES).withDefault('serving'),
  );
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
    ScopedDeploymentFilter,
    DeploymentOrderBy
  >({
    pageSize: 10,
    order: '-createdAt',
    orderFields: availableDeploymentSorterKeys,
  });

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    isModel
      ? 'table_column_overrides.DeploymentListPage'
      : 'table_column_overrides.DeploymentListPageGeneral',
  );

  const filter = sanitizeDeploymentFilter(
    rawFilter,
    isModel ? MODEL_DEPLOYMENT_FILTER_KEYS : DEPLOYMENT_FILTER_KEYS,
  );
  const scopedFilter =
    combineFilters<ScopedDeploymentFilter>([
      filter,
      deploymentStatusCategoryFilter(statusCategory),
      currentProject.id ? { projectId: { equals: currentProject.id } } : null,
      // Also matches a deployment nothing manages.
      isModel ? null : { managedBy: { notEquals: 'MODEL_DEPLOYMENT' } },
    ]) ?? undefined;
  const queryVariables = {
    isModel,
    scope: userScope,
    modelScope: userScope,
    filter: isModel ? undefined : scopedFilter,
    // The keys left on the model tab are ones both filters have.
    modelFilter: isModel
      ? (scopedFilter as ScopedModelDeploymentFilter | undefined)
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

  const data = useLazyLoadQuery<DeploymentListPageQuery>(
    graphql`
      query DeploymentListPageQuery(
        $isModel: Boolean!
        $scope: DeploymentScope!
        $modelScope: ModelDeploymentScope!
        $filter: ScopedDeploymentFilter
        $modelFilter: ScopedModelDeploymentFilter
        $orderBy: [DeploymentOrderBy!]
        $modelOrderBy: [ModelDeploymentOrderBy!]
        $limit: Int
        $offset: Int
      ) {
        scopedModelDeployments(
          scope: $modelScope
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
            ...WebMCPDeploymentTools_modelDeployments
            deployment {
              id
              entityId
              name
              state
              desiredState
              targetRevisionId
              ...BAIModelDeploymentNodesFragment
              ...DeploymentSettingModal_deployment
              ...WebMCPDeploymentTools_deployments
              currentRevision {
                id
                revisionNumber
                ...DeploymentRevisionDetail_revision
              }
            }
          }
        }
        scopedDeployments(
          scope: $scope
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
            ...WebMCPDeploymentTools_deployments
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
    data.scopedModelDeployments?.items,
  );
  const deploymentNodes = filterOutNullAndUndefined(
    isModel
      ? modelDeployments.map((item) => item.deployment)
      : data.scopedDeployments?.items,
  );
  useDeploymentStatusPolling(deploymentNodes, updateFetchKey);
  const total =
    (isModel ? data.scopedModelDeployments : data.scopedDeployments)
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

  const isPending =
    deferredQueryVariables !== queryVariables || deferredFetchKey !== fetchKey;

  const [commitTerminateMutation, isInFlightTerminateMutation] =
    useMutation<DeploymentListPageTerminateMutation>(graphql`
      mutation DeploymentListPageTerminateMutation(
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
              onChange={(nextCategory) => {
                setStatusCategory(nextCategory);
                setTablePaginationOption({ current: 1 });
              }}
            />
            <BAIGraphQLPropertyFilter<ScopedDeploymentFilter>
              filterProperties={filterProperties}
              value={filter}
              onChange={(value) => setFilter(value)}
            />
          </BAIFlex>
          <BAIFlex gap="xs" align="center">
            <AutoUpdateFetchKeyButton
              settingId="deployment-list"
              defaultAutoUpdateDelay={15_000}
              value={fetchKey}
              onChange={updateFetchKey}
              loading={isPending}
            />
          </BAIFlex>
        </BAIFlex>
        <WebMCPDeploymentListTools
          deploymentsFrgmt={deploymentNodes}
          modelDeploymentsFrgmt={isModel ? modelDeployments : undefined}
          columnOverrides={columnOverrides}
          page={tablePaginationOption.current}
          pageSize={tablePaginationOption.pageSize}
          total={total}
          pending={deferredQueryVariables !== queryVariables}
          viewParams={{
            tab: kind,
            statusCategory,
            filter: _.isEmpty(filter) ? null : JSON.stringify(filter),
            order,
          }}
          editingDeploymentId={pageProject ? editingDeployment?.entityId : null}
        />
        <BAIModelDeploymentNodes
          onEditLabels={isLabelable ? setLabelingDeployment : undefined}
          onLabelClick={
            isModel
              ? undefined
              : (label) => setFilter(toEntityLabelFilter(label))
          }
          deploymentsFrgmt={deploymentNodes}
          modelDeploymentsFrgmt={isModel ? modelDeployments : undefined}
          showImageColumns={!isModel}
          loading={isPending}
          order={order}
          onChangeOrder={(nextOrder) => setOrder(nextOrder)}
          pagination={{
            current: tablePaginationOption.current,
            pageSize: tablePaginationOption.pageSize,
            total,
            onChange: (current, pageSize) => {
              setTablePaginationOption({ current, pageSize });
            },
          }}
          tableSettings={{
            columnOverrides,
            onColumnOverridesChange: setColumnOverrides,
          }}
          // Drop admin-only and newer keys, and order the rest by what a
          // deployer checks first: status, endpoint, visibility (#11759).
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
              'labels',
              'id',
              'updatedAt',
              'resourceGroup',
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
            ]);
            return allowedKeys
              .flatMap((key) => base.filter((col) => col.key === key))
              .map((col) => {
                let next = col;
                if (col.key === 'name') {
                  next = {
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
                            webuiNavigate(
                              `${buildProjectPath('deployments')}/${record.entityId}`,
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
                } else if (col.key === 'currentRevisionNumber') {
                  next = {
                    ...col,
                    render: (_value, record) => {
                      const wider = deploymentNodes.find(
                        (n) => n.id === record.id,
                      );
                      const revision = wider?.currentRevision;
                      if (revision?.revisionNumber == null) {
                        return <Text color="secondary">-</Text>;
                      }
                      return (
                        <Link
                          onClick={() =>
                            setDrawerRevision({
                              frgmt: revision,
                              modelRevisionFrgmt: modelDeployments.find(
                                (item) => item.deployment?.id === record.id,
                              )?.currentRevision,
                            })
                          }
                        >{`#${revision.revisionNumber}`}</Link>
                      );
                    },
                  };
                }
                // `name` is required + fixed:left in the base column; leave
                // its visibility flags untouched. For every other key,
                // restore the main visibility default explicitly.
                if (col.key === 'name') return next;
                return {
                  ...next,
                  defaultHidden: !defaultVisibleKeys.has(col.key as string),
                };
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
      {/* ADR-0001: general page — the page is the only reader of the ambient
          current project and passes it explicitly. Creation is offered only
          here, from this project-scoped menu, so the modal's props union
          requires a non-null project on this call site. */}
      {pageProject != null && (
        <Suspense fallback={null}>
          <BAIUnmountAfterClose>
            <DeploymentSettingModal
              open={(isModel && isCreating) || !!editingDeployment}
              deploymentFrgmt={editingDeployment ?? null}
              project={pageProject}
              FirstRevisionModal={DeploymentFirstRevisionModal}
              onRequestClose={(success) => {
                onCloseCreate();
                setEditingDeploymentId(null);
                if (success && !editingDeployment) updateFetchKey();
              }}
            />
          </BAIUnmountAfterClose>
        </Suspense>
      )}
      {pageProject != null && !isModel && (
        <Suspense fallback={null}>
          <BAIUnmountAfterClose>
            <GeneralDeploymentModal
              open={isCreating}
              project={pageProject}
              onRequestClose={(success) => {
                onCloseCreate();
                if (success) updateFetchKey();
              }}
            />
          </BAIUnmountAfterClose>
        </Suspense>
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
              // The terminate request moves the row to the Terminated tab,
              // where polling shows TERMINATING turn into TERMINATED.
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
          revisionFrgmt={drawerRevision?.frgmt}
          modelRevisionFrgmt={drawerRevision?.modelRevisionFrgmt}
          isModelDeployment={isModel}
          onClose={() => setDrawerRevision(null)}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

const DeploymentListPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  // The create trigger is CARD-SCOPED, so it lives in `extra` like every other
  // list page's primary action (`use-bai-card.md` §5); only the modal's open
  // flag has to be owned here, above the Suspense boundary.
  const [isCreating, { setLeft: closeCreate, setRight: openCreate }] =
    useToggle(false);
  useCreateActionArrival(openCreate);
  // Above the Suspense boundary, so the stored tab addresses outlive a switch.
  const { currentTab: kind, onTabChange } =
    useTabQuerySnapshot(deploymentKindParser);
  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <BAICard
        variant="borderless"
        title={t('webui.menu.Deployments')}
        extra={
          <Button
            variant="primary"
            label={
              kind === 'model'
                ? t('deployment.CreateDeployment')
                : t('deployment.CreateGeneralDeployment')
            }
            onClick={openCreate}
          />
        }
        activeTabKey={kind}
        onTabChange={onTabChange}
        tabList={[
          { key: 'model', label: t('deployment.ModelDeployments') },
          { key: 'general', label: t('deployment.GeneralDeployments') },
        ]}
      >
        <Suspense key={kind} fallback={<BAISkeleton />}>
          <DeploymentListPageContent
            kind={kind}
            isCreating={isCreating}
            onCloseCreate={closeCreate}
          />
        </Suspense>
      </BAICard>
    </BAIFlex>
  );
};

export default DeploymentListPage;
