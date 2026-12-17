/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Ticket 16 — converted to Astryx; the table itself crossed in ticket 30-D
 (`BAITable`, Astryx engine). Cells and satellites are Astryx:
 `BAINameActionCell`, `Badge`, `Text`, `BAIText copyable`.
*/
import type { InviteFolderSettingModalFragment$key } from '../__generated__/InviteFolderSettingModalFragment.graphql';
import type { SharedFolderPermissionInfoModalV2Fragment$key } from '../__generated__/SharedFolderPermissionInfoModalV2Fragment.graphql';
import { VFolderDeployModalQuery } from '../__generated__/VFolderDeployModalQuery.graphql';
import type { VFolderNodesV2AutoMountCellFragment$key } from '../__generated__/VFolderNodesV2AutoMountCellFragment.graphql';
import { VFolderNodesV2DeleteMutation } from '../__generated__/VFolderNodesV2DeleteMutation.graphql';
import {
  VFolderNodesV2Fragment$data,
  VFolderNodesV2Fragment$key,
} from '../__generated__/VFolderNodesV2Fragment.graphql';
import { VFolderNodesV2RestoreMutation } from '../__generated__/VFolderNodesV2RestoreMutation.graphql';
import { App } from '../app-shim';
import { isDeletedCategory } from '../helper/vfolderStatus';
import { useWebUINavigate } from '../hooks';
import { useCurrentUserInfo } from '../hooks/backendai';
import { useSetBAINotification } from '../hooks/useBAINotification';
import { useCurrentUserProjectRoles } from '../hooks/useCurrentUserProjectRoles';
import { useProjectPath } from '../hooks/useRouteScope';
import { ProjectContextOrNull } from '../types/projectContext';
import DeleteForeverVFolderModalV2 from './DeleteForeverVFolderModalV2';
import { useFolderExplorerOpener } from './FolderExplorerOpener';
import InviteFolderSettingModal from './InviteFolderSettingModal';
import SharedFolderPermissionInfoModalV2 from './SharedFolderPermissionInfoModalV2';
import VFolderDeployModal, { VFolderDeployQuery } from './VFolderDeployModal';
import VFolderNodeIdenticonV2 from './VFolderNodeIdenticonV2';
import { Badge } from '@lablup/ui-common/Badge';
import { Link } from '@lablup/ui-common/Link';
import { HStack, VStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIEntityLabelCell,
  BAIEntityLabelSettingModal,
  BAIBooleanToken,
  BAIIconWithTooltip,
  BAINameActionCell,
  BAITable,
  BAITableProps,
  BAIText,
  BAIUnmountAfterClose,
  filterOutNullAndUndefined,
  useErrorMessageResolver,
  useIsLabelableEntityType,
  type BAIEntityLabel,
  type BAINameActionCellAction,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import {
  InfoIcon,
  RocketIcon,
  RotateCcwIcon,
  Share2Icon,
  Trash2Icon,
  TrashIcon,
  UserIcon,
  UsersIcon,
} from 'lucide-react';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation, useQueryLoader } from 'react-relay';

export type VFolderNodeInList = NonNullable<
  VFolderNodesV2Fragment$data[number]
>;

// The `VFolderOrderBy` fields. The table keeps its column keys (`status`,
// `usage_mode`, `created_at`) in the URL; the page maps them to the fields.
// The storage volume, the owner and the type have no order field.
export const VFOLDER_ORDER_FIELDS = [
  'name',
  'usageMode',
  'state',
  'createdAt',
  'updatedAt',
] as const;

export const VFOLDER_ORDER_FIELD_NAME_MAP = {
  status: 'state',
} as const;

const SORTABLE_COLUMN_KEYS = [
  'name',
  'status',
  'usage_mode',
  'created_at',
  'updated_at',
] as const;

const isEnableSorter = (key: string) => {
  return _.includes(SORTABLE_COLUMN_KEYS, key);
};

// `VFolderState` -> Badge variant. `Record` makes a new state a type error.
const VFOLDER_STATE_VARIANT: Record<
  Exclude<VFolderNodeInList['state'], '%future added value'>,
  'info' | 'success' | 'error' | 'warning' | 'neutral'
> = {
  CREATING: 'info',
  READY: 'success',
  FAILED: 'error',
  DELETED: 'neutral',
  PURGING: 'warning',
};

export const variantForVFolderState = (state: VFolderNodeInList['state']) =>
  state === '%future added value' ? 'neutral' : VFOLDER_STATE_VARIANT[state];

interface VFolderNameCellProps {
  vfolder: VFolderNodeInList;
  onShare: () => void;
  onDelete: () => void;
  onRestore: () => void;
  onDeleteForever: () => void;
  /**
   * Called when the definition-check step on "Start Service" raises a
   * warning (e.g. missing service-definition.toml or ambiguous runtime
   * variants). The parent uses this to open the preset-selection modal
   * (FR-2599) for the given vfolder instead of navigating away.
   */
  onStartServiceFallback: (vfolderId: string) => void;
  /**
   * When set, the "Deploy as service" row action renders disabled with this
   * string as its tooltip. The component never infers on its own when
   * deployment should be blocked — the page decides and supplies the
   * reason (mirrors `FolderExplorerHeaderV2`'s `noProjectTooltip`,
   * FR-3412). Mirrors `VFolderNodes` (V1, FR-3423).
   */
  noDeployTooltip?: string;
}

const VFolderNameCell: React.FC<VFolderNameCellProps> = ({
  vfolder,
  onShare,
  onDelete,
  onRestore,
  onDeleteForever,
  onStartServiceFallback,
  noDeployTooltip,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const { generateFolderPath } = useFolderExplorerOpener();
  const navigate = useWebUINavigate();

  const isPipelineFolder = vfolder?.usageMode === 'DATA';
  const isModelFolder = vfolder?.usageMode === 'MODEL';
  const isDeleted = isDeletedCategory(vfolder?.state);
  const hasDeletePermission = _.includes(vfolder?.permissions, 'SOFT_DELETE');

  const vfolderId = vfolder.entityId;
  const folderPath = generateFolderPath(vfolderId);

  const actions: Array<BAINameActionCellAction> = filterOutNullAndUndefined([
    // Start Service (model folders only, active only)
    isModelFolder && !isDeleted
      ? {
          key: 'start-service',
          title: t('modelService.DeployAsService'),
          icon: <RocketIcon />,
          disabled: noDeployTooltip ? { reason: noDeployTooltip } : false,
          // Use `action` (not `onClick`) so the state update that mounts
          // `<VFolderDeployModal>` (which suspends on its preloaded query)
          // runs inside `startTransition` — the page stays interactive
          // while the preloaded query resolves and the button shows a
          // loading spinner, instead of flashing the modal's Suspense
          // fallback.
          action: async () => {
            onStartServiceFallback(vfolderId);
          },
        }
      : null,
    // Share (active folders only)
    !isDeleted
      ? {
          key: 'share',
          title: t('button.Share'),
          icon: <Share2Icon />,
          onClick: onShare,
        }
      : null,
    // Move to trash (active folders only)
    !isDeleted
      ? {
          key: 'delete',
          title: t('data.folders.MoveToTrash'),
          icon: <TrashIcon />,
          type: 'danger' as const,
          disabled: isPipelineFolder
            ? { reason: t('data.folders.CannotDeletePipelineFolder') }
            : !hasDeletePermission
              ? { reason: t('data.folders.NoDeletePermission') }
              : false,
          popConfirm: {
            title: t('data.folders.MoveToTrash'),
            description: vfolder?.name ?? undefined,
            okText: t('button.Confirm'),
            cancelText: t('button.Cancel'),
            okButtonProps: { danger: true },
            onConfirm: onDelete,
          },
        }
      : null,
    // Restore (deleted folders only)
    isDeleted
      ? {
          key: 'restore',
          title: t('data.folders.Restore'),
          icon: <RotateCcwIcon />,
          disabled: isPipelineFolder
            ? { reason: t('data.folders.CannotRestorePipelineFolder') }
            : vfolder?.state !== 'DELETED' || vfolder?.desiredState != null
              ? { reason: t('data.folders.DeletionAlreadyStarted') }
              : false,
          popConfirm: {
            title: t('data.folders.Restore'),
            description: vfolder?.name ?? undefined,
            okText: t('button.Confirm'),
            cancelText: t('button.Cancel'),
            onConfirm: onRestore,
          },
        }
      : null,
    // Delete from trash bin (deleted folders only)
    isDeleted
      ? {
          key: 'delete-forever',
          title: t('data.folders.Delete'),
          icon: <Trash2Icon />,
          type: 'danger' as const,
          disabled:
            vfolder?.state !== 'DELETED' || vfolder?.desiredState != null
              ? { reason: t('data.folders.DeletionAlreadyStarted') }
              : false,
          onClick: onDeleteForever,
        }
      : null,
  ]);

  return (
    <BAINameActionCell
      icon={
        <VFolderNodeIdenticonV2
          vfolderNodeIdenticonFrgmt={vfolder}
          style={{ fontSize: token('--font-size-lg') }}
        />
      }
      title={vfolder.name}
      to={`${folderPath.pathname}?${folderPath.search}`}
      onTitleClick={() => {
        navigate(folderPath);
      }}
      actions={actions}
      showActions="always"
    />
  );
};

const VFolderAutoMountCell: React.FC<{
  vfolderFrgmt: VFolderNodesV2AutoMountCellFragment$key;
}> = ({ vfolderFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  const { autoMounts } = useFragment(
    graphql`
      fragment VFolderNodesV2AutoMountCellFragment on VFolder {
        # Duplicate mounts are blocked, so a folder has at most one auto-mount (ADR 0044).
        autoMounts(limit: 1) {
          items {
            id
            entityId
            projectId
            userId
            mountDestination
            subpath
            mountPermission
          }
        }
      }
    `,
    vfolderFrgmt,
  );
  const autoMount = autoMounts?.items[0];
  return autoMount ? (
    <Token
      color="green"
      label={t('autoMount.Configured')}
      endContent={
        <BAIIconWithTooltip
          icon={
            <InfoIcon size="1em" style={{ color: 'var(--color-text-green)' }} />
          }
          aria-label={t('autoMount.AutoMount')}
          content={
            <VStack>
              <BAIText inheritColor strong>
                {autoMount.userId
                  ? t('autoMount.ScopeUser')
                  : t('autoMount.ScopeProject')}
              </BAIText>
              <BAIText inheritColor>
                {t('autoMount.MountDestination')}:{' '}
                <BAIText code>{autoMount.mountDestination}</BAIText>
              </BAIText>
              <BAIText inheritColor>
                {t('autoMount.Subpath')}:{' '}
                <BAIText code>{autoMount.subpath}</BAIText>
              </BAIText>
              <BAIText inheritColor>
                {t('autoMount.MountPermission')}:{' '}
                {autoMount.mountPermission === 'READ_ONLY'
                  ? t('data.ReadOnly')
                  : t('data.ReadWrite')}
              </BAIText>
            </VStack>
          }
        />
      }
    />
  ) : (
    <BAIBooleanToken value={false} falseLabel={t('autoMount.NotConfigured')} />
  );
};

interface VFolderNodesV2Props extends Omit<
  BAITableProps<VFolderNodeInList>,
  'dataSource' | 'columns'
> {
  vfoldersFrgmt: VFolderNodesV2Fragment$key;
  // Callback when a row is removed from current list
  onRemoveRow?: (updatedFolderId?: string) => void;
  /** Called after labels may have changed, to refetch the list. */
  onLabelsChanged?: () => void;
  /** Called when a label token is clicked, to filter the list by it. */
  onLabelClick?: (label: BAIEntityLabel) => void;
  /** Shows the Labels column at the start; otherwise it starts hidden, revealed from the column settings. */
  showLabelsByDefault?: boolean;
  /**
   * Explicit project prop contract (ADR-0001, FR-3410). Pass-through for the
   * deployment-creation escalation modal (`DeploymentSettingModal`): the
   * parent page decides the project context. Admin pages pass `null` (the
   * modal then embeds its own required project selector); project/user pages
   * pass their page-level project.
   */
  project: ProjectContextOrNull;
  /**
   * Forwarded to each row's name cell (FR-3423). When set, the "Deploy as
   * service" row action renders disabled with this string as its tooltip.
   */
  noDeployTooltip?: string;
}

const VFolderNodesV2: React.FC<VFolderNodesV2Props> = ({
  vfoldersFrgmt,
  onRemoveRow,
  onLabelsChanged,
  onLabelClick,
  showLabelsByDefault = false,
  project,
  noDeployTooltip,
  ...tableProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const [currentUser] = useCurrentUserInfo();
  const { isSuperAdmin, projectAdminIds } = useCurrentUserProjectRoles();
  const [inviteVFolder, setInviteVFolder] = useState<VFolderNodeInList | null>(
    null,
  );
  const { getErrorMessage } = useErrorMessageResolver();
  const navigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const { upsertNotification } = useSetBAINotification();

  // Row-level hard-delete reuses the same modal as the bulk toolbar
  // (typed-input confirmation is required for irreversible deletion). Soft
  // delete is handled inline via the row action's confirm popover — no
  // per-row state needed here.
  const [purgingVFolders, setPurgingVFolders] = useState<
    Array<VFolderNodeInList>
  >([]);
  const [currentSharedVFolder, setCurrentSharedVFolder] =
    useState<VFolderNodeInList | null>(null);
  const isLabelable = useIsLabelableEntityType('vfolder');
  const [labelingVFolder, setLabelingVFolder] =
    useState<VFolderNodeInList | null>(null);
  // Preset-selection deploy modal (FR-2599). The query reference is loaded in
  // the Deploy click handler (render-as-you-fetch); it and the target folder id
  // are deliberately kept alive after close — only `isDeployModalOpen` toggles,
  // so the modal's data and its auto-deploy/selection decision stay stable
  // through the close animation.
  const [deployQueryRef, loadDeployQuery] =
    useQueryLoader<VFolderDeployModalQuery>(VFolderDeployQuery);
  const [deployVfolderId, setDeployVfolderId] = useState<string | null>(null);
  const [isDeployModalOpen, setIsDeployModalOpen] = useState(false);

  const vfolders = useFragment(
    graphql`
      fragment VFolderNodesV2Fragment on VFolder @relay(plural: true) {
        id @required(action: NONE)
        entityId
        name
        state
        desiredState
        usageMode
        cloneable
        quotaScopeId
        projectId
        permissions
        createdAt
        updatedAt
        storageVolume {
          name
        }
        # null where the caller may not read the owning project.
        project {
          name
          type
          creatorId
          creator {
            email
          }
        }
        entityLabels(limit: 100) {
          ...BAIEntityLabelTokensFragment
          ...BAIEntityLabelSettingModalFragment
        }
        ...VFolderNodesV2AutoMountCellFragment
        ...VFolderNodeIdenticonV2Fragment
        # TODO(v2-folder-share): spread SharedFolderPermissionInfoModalV2Fragment
        # and InviteFolderSettingModalFragment once the share modals move to v2.
        # TODO(v2-notification): spread BAINodeNotificationItemFragment once the
        # notification item reads the v2 types.
        ...DeleteForeverVFolderModalV2Fragment
      }
    `,
    vfoldersFrgmt,
  );

  const filteredVFolders = filterOutNullAndUndefined(vfolders);

  const [commitDeleteMutation] = useMutation<VFolderNodesV2DeleteMutation>(
    graphql`
      mutation VFolderNodesV2DeleteMutation($vfolderId: UUID!) {
        deleteVFolder(id: $vfolderId) {
          id
          state
          desiredState
          deletedAt
        }
      }
    `,
  );

  const [commitRestoreMutation] = useMutation<VFolderNodesV2RestoreMutation>(
    graphql`
      mutation VFolderNodesV2RestoreMutation($vfolderId: UUID!) {
        restoreVFolder(id: $vfolderId) {
          id
          state
          desiredState
          deletedAt
        }
      }
    `,
  );

  // Falls back gracefully to a plain description if the error message
  // doesn't carry an occupied-sessions list.
  const handleDeleteError = (vfolder: VFolderNodeInList, error: Error) => {
    const matchString = error?.message.match(/sessions\(ids: (\[.*?\])\)/)?.[1];
    const occupiedSession = JSON.parse(matchString?.replace(/'/g, '"') || '[]');
    upsertNotification({
      open: true,
      key: `vfolder-error-${vfolder?.id}`,
      description: getErrorMessage(error).replace(/\(ids[\s\S]*$/, ''),
      extraDescription: !_.isEmpty(occupiedSession) ? (
        <VStack align="stretch">
          <Text color="secondary">{t('data.folders.MountedSessions')}</Text>
          {_.map(occupiedSession, (sessionId) => (
            <Link
              key={sessionId}
              href="#"
              style={{ fontWeight: 'normal' }}
              onClick={(e: React.MouseEvent) => {
                e.preventDefault();
                navigate({
                  pathname: buildProjectPath('session', { scope: 'project' }),
                  search: new URLSearchParams({
                    sessionDetail: sessionId,
                  }).toString(),
                });
              }}
            >
              {sessionId}
            </Link>
          ))}
        </VStack>
      ) : null,
    });
  };

  return (
    <>
      <BAITable
        scroll={{ x: 'max-content' }}
        resizable
        rowKey={(record) => record.id}
        size="small"
        dataSource={filteredVFolders}
        columns={[
          {
            key: 'name',
            title: t('data.folders.Name'),
            dataIndex: 'name',
            required: true,
            render: (_name, vfolder) => {
              return (
                <VFolderNameCell
                  vfolder={vfolder}
                  noDeployTooltip={noDeployTooltip}
                  onShare={() => {
                    // Whoever may edit the folder's sharing (its owner, a
                    // superadmin, an admin of its project) gets the share
                    // modal; a recipient sees their own share.
                    const canManageShares =
                      (vfolder?.project?.type === 'PERSONAL' &&
                        vfolder.project.creatorId === currentUser?.uuid) ||
                      isSuperAdmin ||
                      projectAdminIds.includes(vfolder.projectId);
                    canManageShares
                      ? setInviteVFolder(vfolder)
                      : setCurrentSharedVFolder(vfolder);
                  }}
                  onDelete={() => {
                    const folderId = vfolder?.id;
                    if (!folderId) return;
                    commitDeleteMutation({
                      variables: { vfolderId: vfolder.entityId },
                      onCompleted: (_data, errors) => {
                        if (errors && errors.length > 0) {
                          handleDeleteError(
                            vfolder,
                            new Error(errors[0]?.message ?? ''),
                          );
                          return;
                        }
                        onRemoveRow?.(folderId);
                        message.success(
                          t('data.folders.MovedToTrashBin', {
                            folderName: vfolder?.name,
                          }),
                        );
                      },
                      onError: (error) => handleDeleteError(vfolder, error),
                    });
                  }}
                  onRestore={() => {
                    const folderId = vfolder?.id;
                    if (!folderId) return;
                    const handleError = (error: Error) => {
                      upsertNotification({
                        key: `vfolder-error-${folderId}`,
                        description: getErrorMessage(error),
                        open: true,
                      });
                    };
                    commitRestoreMutation({
                      variables: { vfolderId: vfolder.entityId },
                      onCompleted: (_data, errors) => {
                        if (errors && errors.length > 0) {
                          handleError(new Error(errors[0]?.message ?? ''));
                          return;
                        }
                        onRemoveRow?.(folderId);
                        message.success(
                          t('data.folders.FolderRestored', {
                            folderName: vfolder?.name,
                          }),
                        );
                      },
                      onError: handleError,
                    });
                  }}
                  onDeleteForever={() => {
                    setPurgingVFolders(vfolder ? [vfolder] : []);
                  }}
                  onStartServiceFallback={(id) => {
                    // Render-as-you-fetch: start the request in the open event.
                    loadDeployQuery({}, { fetchPolicy: 'store-and-network' });
                    setDeployVfolderId(id);
                    setIsDeployModalOpen(true);
                  }}
                />
              );
            },
            sorter: isEnableSorter('name'),
          },
          {
            key: 'status',
            title: t('data.folders.Status'),
            dataIndex: 'state',
            sortKey: 'status',
            render: (state: VFolderNodeInList['state']) => (
              <Badge variant={variantForVFolderState(state)} label={state} />
            ),
            sorter: isEnableSorter('status'),
          },
          {
            key: 'host',
            title: t('data.Host'),
            // TODO(needs-backend): the host quota modal and the usage badge are gone; the v2 API has no host quota or usage.
            // An unmanaged folder has no storage volume.
            render: (__, vfolder) =>
              vfolder.storageVolume?.name ? (
                <Text>{vfolder.storageVolume.name}</Text>
              ) : null,
            sorter: false,
          },
          {
            key: 'ownership_type',
            title: t('data.folders.Type'),
            // A folder is owned by a project; a user's own folders belong to
            // the personal project.
            render: (__, vfolder) =>
              vfolder.project?.type === 'PERSONAL' ? (
                <HStack gap={2}>
                  <Text>{t('data.User')}</Text>
                  <UserIcon size="1em" />
                </HStack>
              ) : (
                <HStack gap={2}>
                  <Text>{t('data.Project')}</Text>
                  <UsersIcon size="1em" />
                </HStack>
              ),
            sorter: false,
          },

          {
            key: 'owner',
            title: t('data.folders.Owner'),
            render: (__, vfolder) =>
              vfolder.project?.type === 'PERSONAL'
                ? vfolder.project.creator?.email
                : vfolder.project?.name,
          },
          {
            key: 'auto_mount',
            title: t('autoMount.AutoMount'),
            render: (__, vfolder) => (
              <VFolderAutoMountCell vfolderFrgmt={vfolder} />
            ),
          },
          {
            key: 'usage_mode',
            title: t('data.UsageMode'),
            dataIndex: 'usageMode',
            sortKey: 'usage_mode',
            defaultHidden: true,
            sorter: isEnableSorter('usage_mode'),
            render: (mode: string) => {
              switch (mode) {
                case 'GENERAL':
                  return t('data.General');
                case 'DATA':
                  return t('webui.menu.Data');
                case 'MODEL':
                  return t('data.Models');
                default:
                  return mode;
              }
            },
          },
          {
            key: 'cloneable',
            title: t('data.folders.Cloneable'),
            dataIndex: 'cloneable',
            defaultHidden: true,
            sorter: false,
            render: (value: boolean) =>
              value ? t('button.Yes') : t('button.No'),
          },
          {
            key: 'quota_scope_id',
            title: t('data.QuotaScopeId'),
            dataIndex: 'quotaScopeId',
            defaultHidden: true,
            sorter: false,
            render: (value: string) =>
              value ? <BAIText copyable>{value}</BAIText> : '-',
          },
          {
            key: 'created_at',
            title: t('data.folders.CreatedAt'),
            dataIndex: 'createdAt',
            sortKey: 'created_at',
            defaultHidden: true,
            sorter: isEnableSorter('created_at'),
            render: (value: string) =>
              value ? dayjs(value).format('ll LT') : '-',
          },
          {
            key: 'updated_at',
            title: t('general.UpdatedAt'),
            dataIndex: 'updatedAt',
            sortKey: 'updated_at',
            defaultHidden: true,
            sorter: isEnableSorter('updated_at'),
            render: (value: string) =>
              value ? dayjs(value).format('ll LT') : '-',
          },
          ...(isLabelable
            ? [
                {
                  key: 'labels',
                  title: t('entityLabel.Labels'),
                  defaultHidden: !showLabelsByDefault,
                  render: (_value: unknown, vfolder: VFolderNodeInList) => (
                    <BAIEntityLabelCell
                      entityLabelsFrgmt={vfolder.entityLabels}
                      onEdit={
                        isDeletedCategory(vfolder.state)
                          ? undefined
                          : () => setLabelingVFolder(vfolder)
                      }
                      editDisabledReason={
                        _.includes(vfolder.permissions, 'UPDATE')
                          ? undefined
                          : t('entityLabel.NoPermissionToEditLabels')
                      }
                      onLabelClick={onLabelClick}
                    />
                  ),
                },
              ]
            : []),
        ]}
        {...tableProps}
      />
      <DeleteForeverVFolderModalV2
        vfolderFrgmts={purgingVFolders}
        open={purgingVFolders.length > 0}
        onRequestClose={(success) => {
          if (success) {
            purgingVFolders.forEach((v) => onRemoveRow?.(v.id));
          }
          setPurgingVFolders([]);
        }}
      />
      <BAIUnmountAfterClose>
        <InviteFolderSettingModal
          onRequestClose={(sharingStopped) => {
            // The folder may have left the list this page shows, and its selection with it.
            if (sharingStopped) onRemoveRow?.(inviteVFolder?.id);
            setInviteVFolder(null);
          }}
          // TODO(v2-folder-share): drop the cast once the row fragment spreads
          // InviteFolderSettingModalFragment.
          vfolderFrgmt={
            inviteVFolder as unknown as InviteFolderSettingModalFragment$key | null
          }
          open={!!inviteVFolder}
        />
      </BAIUnmountAfterClose>
      <SharedFolderPermissionInfoModalV2
        // TODO(v2-folder-share): drop the cast once the row fragment spreads
        // SharedFolderPermissionInfoModalV2Fragment.
        vfolderFrgmt={
          currentSharedVFolder as unknown as SharedFolderPermissionInfoModalV2Fragment$key | null
        }
        project={project}
        open={!!currentSharedVFolder}
        onLeaveFolder={(id) => {
          onRemoveRow?.(id);
        }}
        onRequestClose={() => {
          setCurrentSharedVFolder(null);
        }}
      />
      {/* The boundary is required and must stay mounted unconditionally.
          The Deploy action runs inside `startTransition`
          (`BAINameActionCell`), which only protects the render that state
          update causes — the preloaded presets query. The modal also holds
          suspending sources that start *after* it commits and therefore
          outside any transition: `useProjectResourceGroups`
          (`useSuspenseTanQuery`), `BAIProjectResourceGroupSelect` (same
          hook), and `BAIAvailablePresetSelect`, whose value query re-runs
          with `skip: false` as soon as the modal preselects the first
          preset. Without this boundary those escape to the page-level
          fallback and blank the folder list. Keeping it mounted (rather
          than rendering it together with the modal) means the initial
          transition still avoids showing `fallback` at all. */}
      <Suspense fallback={null}>
        {deployQueryRef != null &&
          deployVfolderId != null &&
          project != null && (
            <BAIUnmountAfterClose>
              <VFolderDeployModal
                open={isDeployModalOpen}
                project={project}
                vfolderId={deployVfolderId}
                queryRef={deployQueryRef}
                onClose={() => setIsDeployModalOpen(false)}
                onDeployed={() => setIsDeployModalOpen(false)}
              />
            </BAIUnmountAfterClose>
          )}
      </Suspense>
      <BAIEntityLabelSettingModal
        open={!!labelingVFolder}
        entityType="vfolder"
        targets={
          labelingVFolder
            ? [
                {
                  entityId: labelingVFolder.entityId,
                  name: labelingVFolder.name,
                },
              ]
            : []
        }
        entityLabelsFrgmt={labelingVFolder?.entityLabels}
        onRequestClose={(success) => {
          setLabelingVFolder(null);
          if (success) onLabelsChanged?.();
        }}
      />
    </>
  );
};

export default VFolderNodesV2;
