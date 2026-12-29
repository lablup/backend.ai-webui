/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DeploymentRevisionHistoryTabActivateModelMutation } from '../../../__generated__/DeploymentRevisionHistoryTabActivateModelMutation.graphql';
import { DeploymentRevisionHistoryTabActivateMutation } from '../../../__generated__/DeploymentRevisionHistoryTabActivateMutation.graphql';
import { DeploymentRevisionHistoryTabComparePairQuery } from '../../../__generated__/DeploymentRevisionHistoryTabComparePairQuery.graphql';
import {
  DeploymentRevisionFilter,
  DeploymentRevisionHistoryTabListQuery,
  DeploymentRevisionOrderBy,
} from '../../../__generated__/DeploymentRevisionHistoryTabListQuery.graphql';
import type { DeploymentRevisionHistoryTab_deployment$key } from '../../../__generated__/DeploymentRevisionHistoryTab_deployment.graphql';
import { App } from '../../../app-shim';
import DeploymentAddRevisionModal from '../../../components/DeploymentAddRevisionModal';
import DeploymentRevisionDetailDrawer from '../../../components/DeploymentRevisionDetailDrawer';
import FolderLink from '../../../components/FolderLink';
import { convertToV2OrderBy } from '../../../helper';
import { deploymentKindOf } from '../../../helper/deploymentKind';
import { parseModelDefinition } from '../../../helper/deploymentRevisionJson';
import { isDeploymentTerminationRequested } from '../../../helper/deploymentStatusCategory';
import { buildPath } from '../../../helper/pathBuilder';
import { useCurrentDomain, useWebUINavigate } from '../../../hooks';
import { useCurrentUserRole } from '../../../hooks/backendai';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import GeneralDeploymentModal from '../../DeploymentListPage/components/GeneralDeploymentModal';
import { startCommandOf } from '../helper/revisionRun';
import { usesGeneralRevisionModal } from '../helper/revisionWindow';
import DeploymentRevisionCompareDrawer from './DeploymentRevisionCompareDrawer';
import { Badge } from '@lablup/ui-common/Badge';
import { Button } from '@lablup/ui-common/Button';
import { ButtonGroup } from '@lablup/ui-common/ButtonGroup';
import { DropdownMenu } from '@lablup/ui-common/DropdownMenu';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Link } from '@lablup/ui-common/Link';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIScopedImageSelect,
  BAIFetchKeyButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAIId,
  BAINameActionCell,
  BAIPopconfirm,
  BAIQuestionIconWithTooltip,
  BAISelectionLabel,
  BAITable,
  BAIText,
  BAIUnmountAfterClose,
  INITIAL_FETCH_KEY,
  isDeploymentInStoppedCategory,
  isValidUUID,
  toV2GraphQLFilter,
  useBAILogger,
  useFetchKey,
  type BAIColumnType,
  type BAIGraphQLFilterProperty,
  type GraphQLFilter,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import {
  BookmarkPlus,
  CirclePlay,
  CopyPlusIcon,
  GitCompareArrows,
  EllipsisVertical,
  LoaderCircle,
} from 'lucide-react';
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from 'nuqs';
import React, { Suspense, useEffect, useState, useTransition } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
} from 'react-relay';

type RevisionNode = NonNullable<
  NonNullable<
    NonNullable<
      DeploymentRevisionHistoryTabListQuery['response']['deployment']
    >['revisions']
  >['items'][number]
>;

type ModelRevisionNode = NonNullable<
  DeploymentRevisionHistoryTabListQuery['response']['modelDeployment']
>['revisions']['items'][number];

type RollbackTarget = Pick<RevisionNode, 'id' | 'fieldId' | 'revisionNumber'>;

const availableRevisionSorterKeys = ['revisionNumber', 'createdAt'] as const;
const availableRevisionSorterValues = [
  ...availableRevisionSorterKeys,
  ...availableRevisionSorterKeys.map((key) => `-${key}` as const),
] as const;

export interface DeploymentRevisionHistoryTabProps {
  deploymentFrgmt: DeploymentRevisionHistoryTab_deployment$key;
  deploymentId: string;
  fetchKey?: string;
}

interface RevisionCompareFromUrlProps {
  deploymentId: string;
  fieldIds: ReadonlyArray<string>;
  modelRevisions: ReadonlyArray<ModelRevisionNode>;
  isModelDeployment: boolean;
  currentRevisionId?: string | null;
  deployingRevisionId?: string | null;
  showsUnchanged: boolean;
  onShowsUnchangedChange: (showsUnchanged: boolean) => void;
  applyDisabledReasonOf: (fieldId: string, id: string) => string | undefined;
  onApply: (revision: RollbackTarget) => Promise<void>;
  onClose: () => void;
}

/** Reads the pair named in the URL, so it opens whether or not it is on the visible page. */
const RevisionCompareFromUrl: React.FC<RevisionCompareFromUrlProps> = ({
  deploymentId,
  fieldIds,
  modelRevisions,
  applyDisabledReasonOf,
  onApply,
  onClose,
  ...drawerProps
}) => {
  'use memo';
  const { deployment } =
    useLazyLoadQuery<DeploymentRevisionHistoryTabComparePairQuery>(
      graphql`
        query DeploymentRevisionHistoryTabComparePairQuery(
          $deploymentId: UUID!
          $filter: DeploymentRevisionFilter
        ) {
          deployment(id: $deploymentId) {
            revisions(filter: $filter, limit: 2) {
              items {
                id
                fieldId
                revisionNumber
                ...DeploymentRevisionCompareDrawer_revision
              }
            }
          }
        }
      `,
      { deploymentId, filter: { fieldId: { in: [...fieldIds] } } },
      { fetchPolicy: 'store-and-network' },
    );
  const revisions = deployment?.revisions.items ?? [];
  const left = _.find(revisions, { fieldId: fieldIds[0] });
  const right = _.find(revisions, { fieldId: fieldIds[1] });
  const isResolved = !!left && !!right;
  // A pair that no longer resolves leaves nothing on screen, so drop it from the URL.
  useEffect(() => {
    if (!isResolved) onClose();
  }, [isResolved, onClose]);
  if (!left || !right) return null;
  return (
    <DeploymentRevisionCompareDrawer
      {...drawerProps}
      open
      onClose={onClose}
      leftRevisionFrgmt={left}
      rightRevisionFrgmt={right}
      leftModelRevisionFrgmt={_.find(modelRevisions, {
        deploymentRevisionId: left.fieldId,
      })}
      rightModelRevisionFrgmt={_.find(modelRevisions, {
        deploymentRevisionId: right.fieldId,
      })}
      applyDisabledReason={applyDisabledReasonOf(right.fieldId, right.id)}
      // Apply replaces the current revision, so it is offered only when the diff starts there.
      onApply={
        left.fieldId === drawerProps.currentRevisionId
          ? () => onApply(right)
          : undefined
      }
    />
  );
};

/**
 * Revision history tab for a model deployment detail page.
 *
 * Lists all revisions of the deployment (current revision highlighted),
 * and lets operators roll back to any earlier revision. Rollback is
 * executed via the `updateModelDeployment` mutation with the target
 * `activeRevisionId` — there is no dedicated rollback mutation in the
 * schema; switching the active revision atomically replaces the current
 * one. See FR-2678 and spec.md §Flow 5.
 */
const DeploymentRevisionHistoryTab: React.FC<
  DeploymentRevisionHistoryTabProps
> = ({ deploymentFrgmt, deploymentId, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { token } = useTheme();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const webuiNavigate = useWebUINavigate();
  const currentUserRole = useCurrentUserRole();
  const [isPending, startTransition] = useTransition();
  const [rollingBackRevisionId, setRollingBackRevisionId] = useState<
    string | null
  >(null);
  const [drawerRevision, setDrawerRevision] = useState<{
    frgmt: RevisionNode;
    status: 'current' | 'deploying' | 'none';
  } | null>(null);
  // Source revision of "Add new revision from this"; non-null opens the modal.
  // A model deployment's modal reads the model revision made from it.
  const [sourceRevision, setSourceRevision] = useState<RevisionNode | null>(
    null,
  );
  const [selectedRevisions, setSelectedRevisions] = useState<RevisionNode[]>(
    [],
  );

  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.DeploymentRevisionHistoryTab',
  );

  const [queryParams, setQueryParams] = useQueryStates(
    {
      current: parseAsInteger.withDefault(1),
      pageSize: parseAsInteger.withDefault(10),
      order: parseAsStringLiteral(availableRevisionSorterValues),
      rvFilter: parseAsString,
      compare: parseAsArrayOf(parseAsString, ','),
      showUnchanged: parseAsBoolean.withDefault(false),
    },
    {
      history: 'replace',
      urlKeys: {
        // Use an `rv*` prefix distinct from the replica tab's `r*` keys
        // (rCurrent/rPageSize). Both tabs live on the same deployment
        // detail URL, so sharing pagination keys made switching tabs carry
        // over an out-of-range page index and render an empty table.
        current: 'rvCurrent',
        pageSize: 'rvPageSize',
        order: 'rvOrder',
        rvFilter: 'rvFilter',
        compare: 'rvCompare',
        showUnchanged: 'rvShowUnchanged',
      },
    },
  );

  const deployment = useFragment(
    graphql`
      fragment DeploymentRevisionHistoryTab_deployment on Deployment {
        id
        entityId
        state
        desiredState
        projectId
        managedBy
        ...DeploymentAddRevisionModal_deployment
        ...GeneralDeploymentModal_deployment
      }
    `,
    deploymentFrgmt,
  );

  // Derive the stopped-category guard from this component's own fragment
  // status rather than receiving it as a prop from the parent.
  const isDeploymentStopped =
    isDeploymentInStoppedCategory(deployment.state) ||
    isDeploymentTerminationRequested(deployment);

  const isModelDeployment = deploymentKindOf(deployment.managedBy) === 'model';

  // Images the deployment's project and public registries reach (ADR 0012).
  const { id: currentDomainId } = useCurrentDomain();
  const deploymentProjectId = deployment.projectId;
  const imageFilterScope = deploymentProjectId
    ? { projectIds: [deploymentProjectId] }
    : { domainIds: [currentDomainId] };

  const parseRevisionFilter = (filter: string | null) => {
    if (!filter) return null;
    try {
      // A link saved before may still name the removed model folder filter.
      const parsed = JSON.parse(filter, (key, value) =>
        key === 'modelVfolderId' ? undefined : value,
      );
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (toV2GraphQLFilter<DeploymentRevisionFilter>(parsed) ?? null)
        : null;
    } catch {
      return null;
    }
  };

  const stringifyRevisionFilter = (
    filter: GraphQLFilter | undefined,
  ): string => {
    if (!filter || Object.keys(filter).length === 0) return '';
    return JSON.stringify(filter);
  };

  const [queryVars, setQueryVars] = useState(() => ({
    filter: queryParams.rvFilter
      ? parseRevisionFilter(queryParams.rvFilter)
      : null,
    orderBy: convertToV2OrderBy<DeploymentRevisionOrderBy>(
      queryParams.order,
    ) ?? [{ revisionNumber: 'DESC' } as DeploymentRevisionOrderBy],
    limit: queryParams.pageSize,
    offset:
      queryParams.current > 1
        ? (queryParams.current - 1) * queryParams.pageSize
        : 0,
  }));

  const [internalFetchKey, updateInternalFetchKey] = useFetchKey();
  const combinedFetchKey = `${fetchKey ?? ''}${internalFetchKey}`;
  const isInitialFetch =
    (fetchKey === undefined || fetchKey === INITIAL_FETCH_KEY) &&
    internalFetchKey === INITIAL_FETCH_KEY;

  const { deployment: listData, modelDeployment } =
    useLazyLoadQuery<DeploymentRevisionHistoryTabListQuery>(
      graphql`
        query DeploymentRevisionHistoryTabListQuery(
          $deploymentId: UUID!
          $filter: DeploymentRevisionFilter
          $orderBy: [DeploymentRevisionOrderBy!]
          $limit: Int
          $offset: Int
          $isModelDeployment: Boolean!
        ) {
          deployment(id: $deploymentId) {
            currentRevisionId
            targetRevisionId
            currentRevision {
              fieldId
            }
            revisions(
              filter: $filter
              orderBy: $orderBy
              limit: $limit
              offset: $offset
            ) {
              totalCount
              items {
                id
                fieldId
                revisionNumber
                createdAt
                clusterMode
                clusterSize
                startupCommand
                image {
                  id
                  name
                  architecture
                }
                ...DeploymentRevisionDetail_revision
                ...GeneralDeploymentModal_revision
              }
            }
          }
          # The model values of a row. A revision past the 100 newest has none.
          modelDeployment(id: $deploymentId) @include(if: $isModelDeployment) {
            revisions(limit: 100) {
              items {
                fieldId
                deploymentRevisionId
                runtimeVariant {
                  name
                }
                revisionPreset {
                  name
                }
                modelDefinitionOverride
                modelMountConfig {
                  vfolderId
                  vfolder {
                    entityId
                    name
                  }
                }
                ...DeploymentRevisionDetail_modelRevision
                ...DeploymentRevisionCompareDrawer_modelRevision
                ...DeploymentAddRevisionModal_revisionSource
              }
            }
          }
        }
      `,
      { deploymentId, isModelDeployment, ...queryVars },
      {
        fetchKey: combinedFetchKey,
        fetchPolicy: isInitialFetch ? 'store-and-network' : 'network-only',
      },
    );

  const [commitActivate] =
    useMutation<DeploymentRevisionHistoryTabActivateMutation>(graphql`
      mutation DeploymentRevisionHistoryTabActivateMutation(
        $deploymentId: UUID!
        $input: ActivateDeploymentRevisionInput!
      ) {
        activateDeploymentRevision(id: $deploymentId, input: $input) {
          id
          currentRevisionId
          targetRevisionId
          desiredState
          currentRevision {
            id
            ...DeploymentRevisionDetail_revision
          }
          targetRevision {
            id
            ...DeploymentRevisionDetail_revision
          }
        }
      }
    `);

  const [commitActivateModel] =
    useMutation<DeploymentRevisionHistoryTabActivateModelMutation>(graphql`
      mutation DeploymentRevisionHistoryTabActivateModelMutation(
        $modelDeploymentId: UUID!
        $input: ActivateModelRevisionInput!
      ) {
        activateModelRevision(
          modelDeploymentId: $modelDeploymentId
          input: $input
        ) {
          id
          currentRevisionId
          currentRevision {
            id
            deploymentRevisionId
            ...DeploymentRevisionDetail_modelRevision
          }
          deployment {
            id
            currentRevisionId
            targetRevisionId
            desiredState
            currentRevision {
              id
              ...DeploymentRevisionDetail_revision
            }
            targetRevision {
              id
              ...DeploymentRevisionDetail_revision
            }
          }
        }
      }
    `);

  const modelRevisions = modelDeployment?.revisions.items ?? [];
  const modelRevisionOf = (deploymentRevisionId: string) =>
    _.find(modelRevisions, { deploymentRevisionId });

  const currentRevisionId = listData?.currentRevisionId;
  const deployingRevisionId = listData?.targetRevisionId;
  const revisionHistory = listData?.revisions;

  const revisions: RevisionNode[] = [...(revisionHistory?.items ?? [])];

  const doRefetch = (overrides?: {
    filter?: ReturnType<typeof parseRevisionFilter>;
    orderBy?: ReturnType<typeof convertToV2OrderBy<DeploymentRevisionOrderBy>>;
    limit?: number;
    offset?: number;
  }) => {
    startTransition(() => {
      setQueryVars((prev) => ({ ...prev, ...overrides }));
    });
  };

  const handleRefresh = () => {
    startTransition(() => updateInternalFetchKey());
  };

  const handleRollback = (revision: RollbackTarget): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setRollingBackRevisionId(revision.id);
      const callbacks = {
        onCompleted: (
          _res: unknown,
          errors: ReadonlyArray<{ message: string }> | null | undefined,
        ) => {
          setRollingBackRevisionId(null);
          if (errors && errors.length > 0) {
            logger.error(errors[0]);
            message.error(errors[0]?.message || t('general.ErrorOccurred'));
            resolve(false);
            return;
          }
          message.success(
            t('deployment.ApplySuccess', {
              revisionNumber: revision.revisionNumber,
            }),
          );
          handleRefresh();
          resolve(true);
        },
        onError: (error: Error) => {
          setRollingBackRevisionId(null);
          logger.error(error);
          message.error(getErrorMessage(error, t('general.ErrorOccurred')));
          resolve(false);
        },
      };
      if (isModelDeployment) {
        commitActivateModel({
          variables: {
            modelDeploymentId: deployment.entityId,
            // Apply is disabled for a row without a model revision.
            input: {
              revisionId: modelRevisionOf(revision.fieldId)?.fieldId ?? '',
            },
          },
          ...callbacks,
        });
        return;
      }
      commitActivate({
        variables: {
          deploymentId: deployment.entityId,
          input: { revisionId: revision.fieldId },
        },
        ...callbacks,
      });
    });
  };

  // A model deployment copies the model revision, read for the newest 100 only.
  const copyDisabledReason = (fieldId: string) =>
    isDeploymentStopped
      ? t('deployment.CopyDisabledDeploymentStopped')
      : isModelDeployment && !modelRevisionOf(fieldId)
        ? t('deployment.CopyDisabledRecentOnly')
        : undefined;

  // Every branch that blocks Apply names itself, so none of them can go silent.
  const applyDisabledReasonOf = (fieldId: string, recordId: string) =>
    fieldId === currentRevisionId || fieldId === deployingRevisionId
      ? t('deployment.ApplyDisabled')
      : isDeploymentStopped
        ? t('deployment.ApplyDisabledDeploymentStopped')
        : isModelDeployment && !modelRevisionOf(fieldId)
          ? t('deployment.ApplyDisabledRecentOnly')
          : rollingBackRevisionId === recordId
            ? t('deployment.ApplyDisabledWhileRollingBack')
            : undefined;

  // The drawer also blocks Apply while any rollback runs, not only this revision's.
  const drawerApplyDisabledReason = drawerRevision
    ? (applyDisabledReasonOf(
        drawerRevision.frgmt.fieldId,
        drawerRevision.frgmt.id,
      ) ??
      (rollingBackRevisionId
        ? t('deployment.ApplyDisabledWhileRollingBack')
        : undefined))
    : undefined;

  const currentRevision = listData?.currentRevision;

  // The compared pair lives in the URL (rvCompare=<left>,<right>), so a link reopens it.
  const comparedIds = _.filter(queryParams.compare, (id) => isValidUUID(id));
  const openCompare = (left: { fieldId: string }, right: { fieldId: string }) =>
    setQueryParams({ compare: [left.fieldId, right.fieldId] });
  const closeCompare = () =>
    setQueryParams({ compare: null, showUnchanged: null });

  // The baseline goes left: the current revision when it is one of the pair,
  // else the newer one. Apply is offered only when the current one is the baseline.
  const openCompareForSelection = () => {
    const [a, b] = selectedRevisions;
    if (!a || !b) return;
    const aIsBase =
      a.fieldId === currentRevisionId ||
      (b.fieldId !== currentRevisionId && a.revisionNumber > b.revisionNumber);
    if (aIsBase) openCompare(a, b);
    else openCompare(b, a);
  };

  const imageColumn: BAIColumnType<RevisionNode> = {
    title: t('deployment.Image'),
    key: 'image',
    render: (_value, record) => {
      const canonicalName = record.image?.name;
      const architecture = record.image?.architecture;
      const fullName =
        canonicalName && architecture
          ? `${canonicalName}@${architecture}`
          : canonicalName;
      if (!fullName) return '-';
      return (
        <BAIText
          copyable={{ text: fullName }}
          ellipsis={{ tooltip: fullName }}
          style={{ maxWidth: 180 }}
        >
          {fullName}
        </BAIText>
      );
    },
  };

  const columns: BAIColumnType<RevisionNode>[] = [
    {
      title: (
        <BAIFlex gap="xxs" align="center">
          {t('deployment.RevisionNumberWithID')}
          <BAIQuestionIconWithTooltip
            title={t('deployment.RevisionNumberTooltip')}
          />
        </BAIFlex>
      ),
      dataIndex: 'revisionNumber',
      key: 'revisionNumber',
      fixed: 'left',
      sorter: true,
      render: (_value, record) => {
        const isCurrent = record.fieldId === currentRevisionId;
        const isDeploying = record.fieldId === deployingRevisionId;
        const deployDisabledReason = applyDisabledReasonOf(
          record.fieldId,
          record.id,
        );
        return (
          <BAINameActionCell
            title={
              <BAIFlex gap="xs" align="center" wrap="nowrap">
                <Link
                  onClick={() =>
                    setDrawerRevision({
                      frgmt: record,
                      status: isCurrent
                        ? 'current'
                        : isDeploying
                          ? 'deploying'
                          : 'none',
                    })
                  }
                >
                  {record.revisionNumber != null
                    ? `#${record.revisionNumber}`
                    : '-'}
                </Link>
                <BAIFlex gap={0} align="center">
                  {'('}
                  <BAIId uuid={record.fieldId} />
                  {')'}
                </BAIFlex>
                {isCurrent ? (
                  <Badge variant="success" label={t('deployment.Current')} />
                ) : null}
                {isDeploying && !isCurrent ? (
                  // Skip the "Deploying" tag when this revision is also
                  // the current one — the server briefly leaves
                  // `deployingRevisionId` set after promotion until the
                  // reconciler clears it, and showing both tags side by
                  // side reads as a contradiction.
                  <Badge
                    variant="warning"
                    icon={<LoaderCircle className="bai-icon-spin" size="1em" />}
                    label={t('deployment.Applying')}
                  />
                ) : null}
              </BAIFlex>
            }
            showActions="always"
            // Apply stays a visible button so its disabled reason is reachable.
            minVisibleActions={1}
            actions={[
              {
                key: 'deploy',
                title: t('deployment.Apply'),
                icon: <CirclePlay size="1em" />,
                disabled: deployDisabledReason
                  ? { reason: deployDisabledReason }
                  : false,
                popConfirm: {
                  title: t('deployment.ApplyRevision'),
                  description: t('deployment.ApplyConfirm', {
                    revisionNumber: record.revisionNumber,
                  }),
                  okText: t('deployment.Apply'),
                  cancelText: t('button.Cancel'),
                  okButtonProps: {
                    danger: true,
                  },
                  onConfirm: () => {
                    void handleRollback(record);
                  },
                },
              },
              {
                key: 'compareWithCurrent',
                title: t('deployment.CompareWithCurrent'),
                icon: <GitCompareArrows size={token('--font-size-base')} />,
                showInMenu: 'always',
                disabled: isCurrent || !currentRevision,
                onClick: () => {
                  if (currentRevision) {
                    openCompare(currentRevision, record);
                  }
                },
              },
              {
                key: 'duplicate',
                title: t('deployment.AddNewRevisionFromThis'),
                icon: <CopyPlusIcon size={token('--font-size-base')} />,
                showInMenu: 'always',
                disabled: copyDisabledReason(record.fieldId)
                  ? { reason: copyDisabledReason(record.fieldId)! }
                  : false,
                onClick: () => {
                  setSourceRevision(record);
                },
              },
              // Creating a preset is superadmin-only on the manager
              // (`adminCreateDeploymentRevisionPreset`), as is its page.
              ...(currentUserRole === 'superadmin'
                ? [
                    {
                      key: 'createPreset',
                      title: t('deployment.CreatePresetFromThis'),
                      icon: <BookmarkPlus size={token('--font-size-base')} />,
                      showInMenu: 'always' as const,
                      onClick: () => {
                        webuiNavigate({
                          pathname: buildPath(
                            'admin',
                            'deployments/deployment-presets/new',
                          ),
                          search: new URLSearchParams({
                            sourceRevisionId: record.fieldId,
                            ...(isModelDeployment
                              ? {
                                  sourceModelDeploymentId: deployment.entityId,
                                }
                              : {}),
                          }).toString(),
                        });
                      },
                    },
                  ]
                : []),
            ]}
          />
        );
      },
    },
    {
      title: t('general.CreatedAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      sorter: true,
      render: (value: string | null | undefined) =>
        value ? dayjs(value).format('lll') : '-',
    },
    ...(isModelDeployment
      ? ([
          {
            title: t('deployment.ModelFolder'),
            key: 'modelFolder',
            render: (_value, record) => {
              const mountConfig = modelRevisionOf(
                record.fieldId,
              )?.modelMountConfig;
              const vfolder = mountConfig?.vfolder;
              const vfolderId = mountConfig?.vfolderId;
              if (!vfolder && !vfolderId) return '-';
              if (vfolder) {
                return (
                  <FolderLink
                    folderId={vfolder.entityId}
                    folderName={vfolder.name}
                  />
                );
              }
              return <Text color="secondary">{vfolderId}</Text>;
            },
          },
          {
            title: t('deployment.RuntimeVariant'),
            key: 'runtimeVariantName',
            render: (_value, record) =>
              modelRevisionOf(record.fieldId)?.runtimeVariant?.name ?? '-',
          },
          {
            title: t('modelStore.Preset'),
            key: 'revisionPreset',
            render: (_value, record) =>
              modelRevisionOf(record.fieldId)?.revisionPreset?.name ?? '-',
          },
          {
            title: t('deployment.ModelVersion'),
            key: 'modelVersion',
            defaultHidden: true,
            render: (_value, record) => {
              const model = parseModelDefinition(
                modelRevisionOf(record.fieldId)?.modelDefinitionOverride,
              )[0];
              if (!model) return '-';
              const name = model.name ?? '-';
              // metadata.version may be a string or a number — coerce to a display string
              // when present; fall back to name only otherwise.
              const rawVersion = model.metadata?.version;
              const version =
                typeof rawVersion === 'string'
                  ? rawVersion
                  : rawVersion != null
                    ? String(rawVersion)
                    : null;
              return version ? `${name} (${version})` : name;
            },
          },
          { ...imageColumn, defaultHidden: true },
        ] as BAIColumnType<RevisionNode>[])
      : ([
          imageColumn,
          {
            title: t('modelService.StartCommand'),
            key: 'startCommand',
            render: (_value, record) => {
              const command = startCommandOf(record);
              return command ? (
                <BAIText
                  code
                  ellipsis={{ tooltip: command }}
                  style={{ maxWidth: 320 }}
                >
                  {command}
                </BAIText>
              ) : (
                '-'
              );
            },
          },
        ] as BAIColumnType<RevisionNode>[])),
    {
      title: (
        <BAIFlex gap="xxs" align="center">
          {t('deployment.ClusterMode')}
          <BAIQuestionIconWithTooltip
            title={t('deployment.ClusterModeTooltip')}
          />
        </BAIFlex>
      ),
      key: 'clusterMode',
      render: (_value, record) =>
        `${record.clusterMode} / ${record.clusterSize}`,
    },
  ];

  const uuidRule = {
    message: t('general.InvalidUUID'),
    validate: (value: string) => isValidUUID(value.toLowerCase()),
  };

  const filterProperties = [
    {
      key: 'revisionNumber',
      propertyLabel: t('deployment.RevisionNumber'),
      type: 'number' as const,
    },
    {
      key: 'createdAt',
      propertyLabel: t('general.CreatedAt'),
      type: 'datetime' as const,
      operators: ['after' as const, 'before' as const],
      defaultOperator: 'after' as const,
    },
    {
      key: 'clusterMode',
      propertyLabel: t('deployment.ClusterMode'),
      type: 'string' as const,
    },
    {
      key: 'imageId',
      propertyLabel: t('deployment.Image'),
      type: 'uuid' as const,
      fixedOperator: 'equals' as const,
      rule: uuidRule,
      renderInput: ({ onAddCondition, value, isDisabled }) => (
        <BAIScopedImageSelect
          scope={imageFilterScope}
          label={t('deployment.Image')}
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
  ] satisfies Array<BAIGraphQLFilterProperty>;

  const filterValue: GraphQLFilter | undefined = queryParams.rvFilter
    ? (parseRevisionFilter(queryParams.rvFilter) ?? undefined)
    : undefined;

  return (
    <>
      <BAIUnmountAfterClose>
        <DeploymentRevisionDetailDrawer
          revisionFrgmt={drawerRevision?.frgmt}
          modelRevisionFrgmt={
            drawerRevision
              ? modelRevisionOf(drawerRevision.frgmt.fieldId)
              : null
          }
          isModelDeployment={isModelDeployment}
          status={drawerRevision?.status}
          open={!!drawerRevision}
          onClose={() => setDrawerRevision(null)}
          extra={
            drawerRevision ? (
              <ButtonGroup label={t('general.Control')}>
                {/* Render-prop form: a ButtonGroup member must be the button
                    itself, and the element form wraps it in an anchor div. */}
                <BAIPopconfirm
                  title={t('deployment.ApplyRevision')}
                  description={t('deployment.ApplyConfirm', {
                    revisionNumber: drawerRevision.frgmt.revisionNumber,
                  })}
                  okText={t('deployment.Apply')}
                  cancelText={t('button.Cancel')}
                  isDanger
                  onConfirm={async () => {
                    const success = await handleRollback(drawerRevision.frgmt);
                    if (success) setDrawerRevision(null);
                  }}
                >
                  {(triggerProps) => (
                    <Button
                      {...triggerProps}
                      // A disabled primary keeps its orange fill; a disabled secondary does not.
                      variant={
                        drawerApplyDisabledReason ? 'secondary' : 'primary'
                      }
                      icon={<CirclePlay size="1em" />}
                      label={t('deployment.Apply')}
                      isDisabled={!!drawerApplyDisabledReason}
                      tooltip={drawerApplyDisabledReason}
                    />
                  )}
                </BAIPopconfirm>
                {/* TODO: "AddNewRevisionFromThis" is the only menu item.
                    Disable the entire button when stopped. When more items
                    are added, disable per-item instead. */}
                <DropdownMenu
                  button={{
                    label: t('button.More'),
                    icon: <EllipsisVertical size="1em" />,
                    isIconOnly: true,
                    // Next to a blocked Apply the group drops to default colors.
                    variant: drawerApplyDisabledReason
                      ? 'secondary'
                      : 'primary',
                    isDisabled: isDeploymentStopped,
                  }}
                  hasChevron={false}
                  items={[
                    {
                      label: t('deployment.AddNewRevisionFromThis'),
                      icon: <CopyPlusIcon size={token('--font-size-base')} />,
                      isDisabled: !!copyDisabledReason(
                        drawerRevision.frgmt.fieldId,
                      ),
                      description: copyDisabledReason(
                        drawerRevision.frgmt.fieldId,
                      ),
                      onClick: () => {
                        // Capture the fragment ref before closing the
                        // drawer so the source survives the drawer unmount.
                        const source = drawerRevision.frgmt;
                        setDrawerRevision(null);
                        setSourceRevision(source);
                      },
                    },
                  ]}
                />
              </ButtonGroup>
            ) : undefined
          }
        />
      </BAIUnmountAfterClose>
      <BAIFlex
        justify="between"
        align="center"
        gap="xs"
        style={{ marginBottom: token('--spacing-3') }}
        wrap="wrap"
      >
        <BAIGraphQLPropertyFilter
          filterProperties={filterProperties}
          value={filterValue}
          onChange={(next) => {
            const str = stringifyRevisionFilter(next);
            const parsed = parseRevisionFilter(str || null);
            setQueryParams({ rvFilter: str || null, current: 1 });
            setSelectedRevisions([]);
            doRefetch({ filter: parsed, offset: 0 });
          }}
        />
        <BAIFlex gap="xs" align="center">
          {selectedRevisions.length > 0 ? (
            <>
              <BAISelectionLabel
                count={selectedRevisions.length}
                onClearSelection={() => setSelectedRevisions([])}
              />
              <IconButton
                variant="ghost"
                icon={<GitCompareArrows size="1em" />}
                label={t('deployment.Compare')}
                tooltip={
                  selectedRevisions.length === 2
                    ? t('deployment.Compare')
                    : t('deployment.CompareSelectTwo')
                }
                isDisabled={selectedRevisions.length !== 2}
                onClick={openCompareForSelection}
              />
            </>
          ) : null}
          <BAIFetchKeyButton
            loading={isPending}
            value=""
            onChange={() => handleRefresh()}
          />
        </BAIFlex>
      </BAIFlex>
      <BAITable
        scroll={{ x: 'max-content' }}
        rowKey="id"
        dataSource={revisions}
        columns={columns}
        rowSelection={{
          type: 'checkbox',
          hideSelectAll: true,
          preserveSelectedRowKeys: true,
          selectedRowKeys: _.map(selectedRevisions, 'id'),
          onChange: (keys) => {
            const known = _.uniqBy([...selectedRevisions, ...revisions], 'id');
            setSelectedRevisions(
              _.filter(known, (revision) => keys.includes(revision.id)),
            );
          },
          getCheckboxProps: (record) => ({
            disabled:
              selectedRevisions.length >= 2 &&
              !_.some(selectedRevisions, { id: record.id }),
          }),
          getRowLabel: (record) => `#${record.revisionNumber}`,
        }}
        loading={isPending}
        size="small"
        tableSettings={{
          columnOverrides,
          onColumnOverridesChange: setColumnOverrides,
        }}
        order={queryParams.order ?? undefined}
        onChangeOrder={(newOrder) => {
          // Coerce the cleared-sort case (`newOrder === undefined`) to `null`.
          // nuqs skips keys whose value is `undefined` on a partial update, so
          // passing `undefined` here would freeze `order` at its previous value
          // and break the ascend → descend → default sort cycle. `null` clears
          // the key and resets to the default order. Mirrors DeploymentReplicasCard.
          setSelectedRevisions([]);
          setQueryParams({
            order:
              (newOrder as (typeof availableRevisionSorterValues)[number]) ??
              null,
          });
          doRefetch({
            orderBy: convertToV2OrderBy<DeploymentRevisionOrderBy>(
              newOrder || '-revisionNumber',
            ),
          });
        }}
        pagination={{
          pageSize: queryParams.pageSize,
          current: queryParams.current,
          total: revisionHistory?.totalCount ?? 0,
          showSizeChanger: true,
          onChange: (current, pageSize) => {
            const nextOffset = current > 1 ? (current - 1) * pageSize : 0;
            setQueryParams({ current, pageSize });
            doRefetch({ limit: pageSize, offset: nextOffset });
          },
        }}
      />
      {comparedIds.length === 2 ? (
        // A failed pair leaves the URL, so the same pair can be opened again.
        <ErrorBoundary
          // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
          fallback={null}
          key={comparedIds.join(',')}
          onError={closeCompare}
        >
          <Suspense fallback={null}>
            <RevisionCompareFromUrl
              deploymentId={deploymentId}
              fieldIds={comparedIds}
              modelRevisions={modelRevisions}
              isModelDeployment={isModelDeployment}
              currentRevisionId={currentRevisionId}
              deployingRevisionId={deployingRevisionId}
              showsUnchanged={queryParams.showUnchanged}
              onShowsUnchangedChange={(showUnchanged) =>
                setQueryParams({ showUnchanged: showUnchanged || null })
              }
              applyDisabledReasonOf={applyDisabledReasonOf}
              onApply={async (revision) => {
                const success = await handleRollback(revision);
                if (success) {
                  closeCompare();
                  setSelectedRevisions([]);
                }
              }}
              onClose={closeCompare}
            />
          </Suspense>
        </ErrorBoundary>
      ) : null}
      {/* Local Suspense around the lazily-mounted modal so its lazy form
          selects (preset / vfolder / runtime variant `useLazyLoadQuery`)
          don't bubble their suspend up to the page-level boundary and blank
          the page. `fallback={null}` so the modal simply appears once ready,
          instead of a loading-modal shell that then swaps for the real modal.
          Mirrors `DeploymentDetailPage` / `VFolderNodesV2`. */}
      <Suspense fallback={null}>
        <BAIUnmountAfterClose>
          {usesGeneralRevisionModal(deployment) ? (
            <GeneralDeploymentModal
              open={!!sourceRevision}
              deploymentFrgmt={deployment}
              sourceRevisionFrgmt={sourceRevision}
              onRequestClose={(success) => {
                setSourceRevision(null);
                if (success) handleRefresh();
              }}
            />
          ) : (
            <DeploymentAddRevisionModal
              open={!!sourceRevision}
              deploymentFrgmt={deployment}
              sourceRevisionFrgmt={
                sourceRevision ? modelRevisionOf(sourceRevision.fieldId) : null
              }
              onRequestClose={(success) => {
                setSourceRevision(null);
                if (success) handleRefresh();
              }}
            />
          )}
        </BAIUnmountAfterClose>
      </Suspense>
    </>
  );
};

export default DeploymentRevisionHistoryTab;
