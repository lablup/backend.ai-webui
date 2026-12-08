/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentRevisionCompareDrawer_revision$key } from '../../../__generated__/DeploymentRevisionCompareDrawer_revision.graphql';
import { DeploymentRevisionHistoryTabActivateMutation } from '../../../__generated__/DeploymentRevisionHistoryTabActivateMutation.graphql';
import { DeploymentRevisionHistoryTabComparePairQuery } from '../../../__generated__/DeploymentRevisionHistoryTabComparePairQuery.graphql';
import {
  DeploymentRevisionHistoryTabListQuery,
  ModelRevisionOrderBy,
} from '../../../__generated__/DeploymentRevisionHistoryTabListQuery.graphql';
import type { DeploymentRevisionHistoryTab_deployment$key } from '../../../__generated__/DeploymentRevisionHistoryTab_deployment.graphql';
import { App } from '../../../app-shim';
import DeploymentRevisionDetailDrawer from '../../../components/DeploymentRevisionDetailDrawer';
import FolderLink from '../../../components/FolderLink';
import { convertToOrderBy } from '../../../helper';
import { buildPath } from '../../../helper/pathBuilder';
import {
  useCurrentDomain,
  useSuspendedBackendaiClient,
  useWebUINavigate,
} from '../../../hooks';
import { useCurrentUserRole } from '../../../hooks/backendai';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import { diffRevisions } from '../helper/revisionDiff';
import DeploymentAddRevisionModal from './DeploymentAddRevisionModal';
import DeploymentRevisionCompareDrawer, {
  revisionCompareFragment,
} from './DeploymentRevisionCompareDrawer';
import RevisionChangesConfirmModal from './RevisionChangesConfirmModal';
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
  BAIQuestionIconWithTooltip,
  BAISelectionLabel,
  BAITable,
  BAIText,
  BAIUnmountAfterClose,
  BAIScopedVFolderSelect,
  mountableVFolderScope,
  notDeletedVFolderFilter,
  INITIAL_FETCH_KEY,
  filterOutNullAndUndefined,
  isDeploymentInStoppedCategory,
  isValidUUID,
  useBAILogger,
  useFetchKey,
  type BAIColumnType,
  type BAIGraphQLFilterProperty,
  type GraphQLFilter,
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
  fetchQuery,
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
  useRelayEnvironment,
} from 'react-relay';

type RevisionNode = NonNullable<
  NonNullable<
    NonNullable<
      NonNullable<
        DeploymentRevisionHistoryTabListQuery['response']['deployment']
      >['revisionHistory']
    >['edges'][number]
  >['node']
>;

type RollbackTarget = Pick<RevisionNode, 'id' | 'fieldId' | 'revisionNumber'>;

const availableRevisionSorterKeys = [
  'revisionNumber',
  'createdAt',
  'clusterMode',
  'runtimeVariantName',
] as const;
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
  currentRevisionId?: string | null;
  deployingRevisionId?: string | null;
  showsUnchanged: boolean;
  onShowsUnchangedChange: (showsUnchanged: boolean) => void;
  applyDisabledReasonOf: (fieldId: string, id: string) => string | undefined;
  onApply: (revision: RollbackTarget) => Promise<void>;
  onClose: () => void;
}

// Two revisions by field id, for the compare drawer and Apply's changes review.
const revisionPairQuery = graphql`
  query DeploymentRevisionHistoryTabComparePairQuery(
    $deploymentId: ID!
    $filter: ModelRevisionFilter
  ) {
    deployment(id: $deploymentId) {
      revisionHistory(filter: $filter, limit: 2) {
        edges {
          node {
            id
            fieldId
            revisionNumber
            ...DeploymentRevisionCompareDrawer_revision
          }
        }
      }
    }
  }
`;

const revisionPairVariables = (
  deploymentId: string,
  fieldIds: ReadonlyArray<string>,
) => ({ deploymentId, filter: { fieldId: { in: [...fieldIds] } } });

/** Reads the pair named in the URL, so it opens whether or not it is on the visible page. */
const RevisionCompareFromUrl: React.FC<RevisionCompareFromUrlProps> = ({
  deploymentId,
  fieldIds,
  applyDisabledReasonOf,
  onApply,
  onClose,
  ...drawerProps
}) => {
  'use memo';
  const { deployment } =
    useLazyLoadQuery<DeploymentRevisionHistoryTabComparePairQuery>(
      revisionPairQuery,
      revisionPairVariables(deploymentId, fieldIds),
      { fetchPolicy: 'store-and-network' },
    );
  const revisions = filterOutNullAndUndefined(
    _.map(deployment?.revisionHistory?.edges, 'node'),
  );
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

interface RevisionApplyChangesProps {
  fieldIds: ReadonlyArray<string>;
  deploymentId: string;
  currentRevisionId?: string | null;
  target: RollbackTarget;
  onApply: () => Promise<unknown>;
  onCancel: () => void;
}

/** Apply's confirm step: what the target changes against the current revision. */
const RevisionApplyChanges: React.FC<RevisionApplyChangesProps> = ({
  fieldIds,
  deploymentId,
  currentRevisionId,
  target,
  onApply,
  onCancel,
}) => {
  'use memo';
  const { t } = useTranslation();
  const [isApplying, setIsApplying] = useState(false);
  // The tab fetched the pair before opening this, so the store answers.
  const { deployment } =
    useLazyLoadQuery<DeploymentRevisionHistoryTabComparePairQuery>(
      revisionPairQuery,
      revisionPairVariables(deploymentId, fieldIds),
      { fetchPolicy: 'store-or-network' },
    );
  const revisions = filterOutNullAndUndefined(
    _.map(deployment?.revisionHistory?.edges, 'node'),
  );
  const current = useFragment<DeploymentRevisionCompareDrawer_revision$key>(
    revisionCompareFragment,
    _.find(revisions, { fieldId: currentRevisionId ?? '' }) ?? null,
  );
  const next = useFragment<DeploymentRevisionCompareDrawer_revision$key>(
    revisionCompareFragment,
    _.find(revisions, { fieldId: target.fieldId }) ?? null,
  );
  return (
    <RevisionChangesConfirmModal
      open
      title={t('deployment.ApplyRevision')}
      description={t('deployment.ApplyRevisionReviewDescription', {
        revisionNumber: target.revisionNumber,
      })}
      rows={diffRevisions(current, next)}
      leftTitle={
        current
          ? `#${current.revisionNumber} (${t('deployment.Current')})`
          : t('deployment.CurrentRevision')
      }
      rightTitle={`#${target.revisionNumber}`}
      rollsOut
      okText={t('deployment.Apply')}
      confirmLoading={isApplying}
      onOk={() => {
        setIsApplying(true);
        void onApply().finally(() => setIsApplying(false));
      }}
      onCancel={onCancel}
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
  const baiClient = useSuspendedBackendaiClient();
  const { token } = useTheme();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const relayEnvironment = useRelayEnvironment();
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
  // Source revision for the AddRevision modal — both entry points in this
  // tab (row overflow menu / drawer Apply+More) hand a revision node
  // straight to the modal. A non-null node opens the modal and drives the
  // prefill; null closes it. No `fetchQuery` warm-up is needed: the source
  // revision data already comes off this tab's list query, which spreads
  // `DeploymentAddRevisionModal_revisionSource` on the node so it satisfies
  // the modal's fragment ref.
  const [sourceRevisionFrgmt, setSourceRevisionFrgmt] =
    useState<RevisionNode | null>(null);
  const [selectedRevisions, setSelectedRevisions] = useState<RevisionNode[]>(
    [],
  );
  // The revision whose Apply is waiting on its changes review.
  const [applyTarget, setApplyTarget] = useState<{
    revision: RollbackTarget;
    closesDrawer: boolean;
    isLoaded: boolean;
  } | null>(null);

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
      fragment DeploymentRevisionHistoryTab_deployment on ModelDeployment {
        id
        entityId
        metadata {
          status
          projectId
        }
        ...DeploymentAddRevisionModal_deployment
      }
    `,
    deploymentFrgmt,
  );

  // Derive the stopped-category guard from this component's own fragment
  // status rather than receiving it as a prop from the parent.
  const deploymentStatus = deployment?.metadata?.status;

  // Images the deployment's project and public registries reach (ADR 0012).
  const { id: currentDomainId } = useCurrentDomain();
  const domainScope = { domain: [{ value: currentDomainId }] };
  const deploymentProjectId = deployment?.metadata?.projectId;
  const imageFilterScope = deploymentProjectId
    ? { project: [{ value: deploymentProjectId }], public: true }
    : { ...domainScope, public: true };

  const parseRevisionFilter = (filter: string | null) => {
    if (!filter) return null;
    try {
      const parsed = JSON.parse(filter);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? parsed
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
    orderBy: convertToOrderBy<ModelRevisionOrderBy>(queryParams.order) ?? [
      { field: 'REVISION_NUMBER', direction: 'DESC' } as ModelRevisionOrderBy,
    ],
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

  const { deployment: listData } =
    useLazyLoadQuery<DeploymentRevisionHistoryTabListQuery>(
      graphql`
        query DeploymentRevisionHistoryTabListQuery(
          $deploymentId: ID!
          $filter: ModelRevisionFilter
          $orderBy: [ModelRevisionOrderBy!]
          $limit: Int
          $offset: Int
        ) {
          deployment(id: $deploymentId) {
            currentRevisionId
            deployingRevisionId
            currentRevision {
              fieldId
            }
            revisionHistory(
              filter: $filter
              orderBy: $orderBy
              limit: $limit
              offset: $offset
            ) {
              count
              edges {
                node {
                  id
                  fieldId
                  revisionNumber
                  createdAt

                  clusterConfig {
                    mode
                    size
                  }
                  modelRuntimeConfig {
                    runtimeVariant {
                      name
                    }
                  }
                  modelDefinition {
                    models {
                      name
                      metadata {
                        version
                      }
                    }
                  }
                  imageV2 {
                    id
                    identity {
                      canonicalName
                      architecture
                    }
                  }
                  modelMountConfig {
                    vfolderId
                    vfolder {
                      id
                      name
                      ...FolderLink_vfolderNode
                    }
                  }
                  ...DeploymentRevisionDetail_revision
                  ...DeploymentAddRevisionModal_revisionSource
                }
              }
            }
          }
        }
      `,
      { deploymentId, ...queryVars },
      {
        fetchKey: combinedFetchKey,
        fetchPolicy: isInitialFetch ? 'store-and-network' : 'network-only',
      },
    );

  const [commitActivate] =
    useMutation<DeploymentRevisionHistoryTabActivateMutation>(graphql`
      mutation DeploymentRevisionHistoryTabActivateMutation(
        $input: ActivateRevisionInput!
      ) {
        activateDeploymentRevision(input: $input) {
          deployment {
            id
            currentRevisionId
            deployingRevisionId
            currentRevision {
              id
              ...DeploymentRevisionDetail_revision
            }
            deployingRevision {
              id
              ...DeploymentRevisionDetail_revision
            }
          }
          previousRevisionId
          activatedRevisionId
        }
      }
    `);

  const currentRevisionId = listData?.currentRevisionId;
  const deployingRevisionId = listData?.deployingRevisionId;
  const revisionHistory = listData?.revisionHistory;

  const revisions: RevisionNode[] = filterOutNullAndUndefined(
    _.map(revisionHistory?.edges, 'node'),
  );

  const doRefetch = (overrides?: {
    filter?: ReturnType<typeof parseRevisionFilter>;
    orderBy?: ReturnType<typeof convertToOrderBy<ModelRevisionOrderBy>>;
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
      commitActivate({
        variables: {
          input: {
            deploymentId: deployment.entityId,
            revisionId: revision.fieldId,
          },
        },
        onCompleted: (_res, errors) => {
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
        onError: (error) => {
          setRollingBackRevisionId(null);
          logger.error(error);
          message.error(error?.message || t('general.ErrorOccurred'));
          resolve(false);
        },
      });
    });
  };

  const applyFieldIdsOf = (revision: RollbackTarget) =>
    _.compact([currentRevisionId, revision.fieldId]);

  // Fetch the pair first: the review opens as a loading modal, and a failed
  // read closes it with a message instead of reaching the tab's boundary.
  const openApplyReview = (revision: RollbackTarget, closesDrawer: boolean) => {
    setApplyTarget({ revision, closesDrawer, isLoaded: false });
    fetchQuery<DeploymentRevisionHistoryTabComparePairQuery>(
      relayEnvironment,
      revisionPairQuery,
      revisionPairVariables(deploymentId, applyFieldIdsOf(revision)),
      { fetchPolicy: 'network-only' },
    )
      .toPromise()
      .then(() =>
        setApplyTarget((prev) =>
          prev?.revision.id === revision.id
            ? { ...prev, isLoaded: true }
            : prev,
        ),
      )
      .catch((error) => {
        logger.error(error);
        message.error(error?.message || t('general.ErrorOccurred'));
        setApplyTarget((prev) =>
          prev?.revision.id === revision.id ? null : prev,
        );
      });
  };

  // Every branch that blocks Apply names itself, so none of them can go silent.
  const applyDisabledReasonOf = (fieldId: string, recordId: string) =>
    fieldId === currentRevisionId || fieldId === deployingRevisionId
      ? t('deployment.ApplyDisabled')
      : isDeploymentInStoppedCategory(deploymentStatus)
        ? t('deployment.ApplyDisabledDeploymentStopped')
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
                onClick: () => {
                  openApplyReview(record, false);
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
                disabled: isDeploymentInStoppedCategory(deploymentStatus),
                onClick: () => {
                  setSourceRevisionFrgmt(record);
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
    {
      title: t('deployment.ModelVersion'),
      key: 'modelVersion',
      defaultHidden: true,
      render: (_value, record) => {
        const model = record.modelDefinition?.models?.[0];
        if (!model) return '-';
        const name = model.name ?? '-';
        // metadata.version is typed as JSON — coerce to a display string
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
    {
      title: t('deployment.RuntimeVariant'),
      key: 'runtimeVariantName',
      dataIndex: 'runtimeVariantName',
      sorter: true,
      render: (_value, record) =>
        record.modelRuntimeConfig?.runtimeVariant?.name ?? '-',
    },
    {
      title: t('deployment.Image'),
      key: 'image',
      defaultHidden: true,
      render: (_value, record) => {
        const canonicalName = record.imageV2?.identity?.canonicalName;
        const architecture = record.imageV2?.identity?.architecture;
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
    },
    {
      title: t('deployment.ModelFolder'),
      key: 'modelFolder',
      defaultHidden: true,
      render: (_value, record) => {
        const vfolder = record.modelMountConfig?.vfolder;
        const vfolderId = record.modelMountConfig?.vfolderId;
        if (!vfolder && !vfolderId) return '-';
        if (vfolder) {
          return <FolderLink vfolderNodeFragment={vfolder} />;
        }
        return <Text color="secondary">{vfolderId}</Text>;
      },
    },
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
      dataIndex: 'clusterMode',
      sorter: true,
      render: (_value, record) => {
        const mode = record.clusterConfig?.mode;
        const size = record.clusterConfig?.size;
        if (mode == null && size == null) return '-';
        if (mode == null) return `${size}`;
        if (size == null) return mode;
        return `${mode} / ${size}`;
      },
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
    {
      key: 'modelVfolderId',
      propertyLabel: t('deployment.ModelFolder'),
      type: 'uuid' as const,
      fixedOperator: 'equals' as const,
      rule: uuidRule,
      renderInput: ({ onAddCondition, value, isDisabled }) => (
        <BAIScopedVFolderSelect
          // `modelVfolderId` is a `UUIDFilter`; the select's value is the folder UUID.
          label={t('deployment.ModelFolder')}
          isLabelHidden
          // Same scope as the revision creation picker.
          scope={mountableVFolderScope(
            baiClient.user_uuid,
            deployment?.metadata?.projectId ?? undefined,
          )}
          filter={{
            AND: [notDeletedVFolderFilter, { usageMode: { equals: 'MODEL' } }],
          }}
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
          status={drawerRevision?.status}
          open={!!drawerRevision}
          onClose={() => setDrawerRevision(null)}
          extra={
            drawerRevision ? (
              <ButtonGroup label={t('general.Control')}>
                <Button
                  // A disabled primary keeps its orange fill; a disabled secondary does not.
                  variant={drawerApplyDisabledReason ? 'secondary' : 'primary'}
                  icon={<CirclePlay size="1em" />}
                  label={t('deployment.Apply')}
                  isDisabled={!!drawerApplyDisabledReason}
                  tooltip={drawerApplyDisabledReason}
                  onClick={() => openApplyReview(drawerRevision.frgmt, true)}
                />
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
                    isDisabled: isDeploymentInStoppedCategory(deploymentStatus),
                  }}
                  hasChevron={false}
                  items={[
                    {
                      label: t('deployment.AddNewRevisionFromThis'),
                      icon: <CopyPlusIcon size={token('--font-size-base')} />,
                      isDisabled:
                        isDeploymentInStoppedCategory(deploymentStatus),
                      onClick: () => {
                        // Capture the fragment ref before closing the
                        // drawer so the source survives the drawer unmount.
                        const source = drawerRevision.frgmt;
                        setDrawerRevision(null);
                        setSourceRevisionFrgmt(source);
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
            orderBy: convertToOrderBy<ModelRevisionOrderBy>(
              newOrder || '-revisionNumber',
            ),
          });
        }}
        pagination={{
          pageSize: queryParams.pageSize,
          current: queryParams.current,
          total: revisionHistory?.count ?? 0,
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
      {applyTarget && !applyTarget.isLoaded ? (
        <RevisionChangesConfirmModal
          open
          loading
          title={t('deployment.ApplyRevision')}
          rows={[]}
          leftTitle=""
          rightTitle=""
          rollsOut={false}
          okText={t('deployment.Apply')}
          okButtonProps={{ disabled: true }}
          onOk={() => {}}
          onCancel={() => setApplyTarget(null)}
        />
      ) : null}
      {applyTarget?.isLoaded ? (
        <Suspense
          fallback={
            <RevisionChangesConfirmModal
              open
              loading
              title={t('deployment.ApplyRevision')}
              rows={[]}
              leftTitle=""
              rightTitle=""
              rollsOut={false}
              okText={t('deployment.Apply')}
              okButtonProps={{ disabled: true }}
              onOk={() => {}}
              onCancel={() => setApplyTarget(null)}
            />
          }
        >
          <RevisionApplyChanges
            key={applyTarget.revision.id}
            fieldIds={applyFieldIdsOf(applyTarget.revision)}
            deploymentId={deploymentId}
            currentRevisionId={currentRevisionId}
            target={applyTarget.revision}
            onApply={async () => {
              const success = await handleRollback(applyTarget.revision);
              if (!success) return;
              if (applyTarget.closesDrawer) setDrawerRevision(null);
              setApplyTarget(null);
            }}
            onCancel={() => setApplyTarget(null)}
          />
        </Suspense>
      ) : null}
      {/* Local Suspense around the lazily-mounted modal so its lazy form
          selects (preset / vfolder / runtime variant `useLazyLoadQuery`)
          don't bubble their suspend up to the page-level boundary and blank
          the page. `fallback={null}` so the modal simply appears once ready,
          instead of a loading-modal shell that then swaps for the real modal.
          Mirrors `DeploymentDetailPage` / `VFolderNodesV2`. */}
      <Suspense fallback={null}>
        <BAIUnmountAfterClose>
          <DeploymentAddRevisionModal
            open={!!sourceRevisionFrgmt}
            deploymentFrgmt={deployment}
            sourceRevisionFrgmt={sourceRevisionFrgmt}
            onRequestClose={(success) => {
              setSourceRevisionFrgmt(null);
              if (success) handleRefresh();
            }}
          />
        </BAIUnmountAfterClose>
      </Suspense>
    </>
  );
};

export default DeploymentRevisionHistoryTab;
