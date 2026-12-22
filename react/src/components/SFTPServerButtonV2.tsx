/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SFTPServerButtonV2Fragment$key } from '../__generated__/SFTPServerButtonV2Fragment.graphql';
import { App } from '../app-shim';
import { MOUNT_IN_SESSION_PERMISSION } from '../helper/storageHostPermission';
import {
  useCurrentDomainValue,
  useSuspendedBackendaiClient,
  useWebUINavigate,
} from '../hooks';
import { useDefaultSystemSSHImageWithFallback } from '../hooks/useDefaultImagesWithFallback';
import { useMergedAllowedStorageHostPermission } from '../hooks/useMergedAllowedStorageHostPermission';
import { useProjectPath } from '../hooks/useRouteScope';
import {
  StartSessionWithDefaultValue,
  useStartSession,
} from '../hooks/useStartSession';
import { useVHostInfo } from '../hooks/useVHostInfo';
import { useEffectiveLoginConfig } from '../hooks/useWebUIConfig';
import { ProjectContext, ProjectContextOrNull } from '../types/projectContext';
import VFolderSessionTargetModal, {
  VFolderSessionTarget,
} from './VFolderSessionTargetModal';
import { openSFTPFailureModal } from './sftpFailureModal';
import { ButtonGroup } from '@lablup/ui-common/ButtonGroup';
import { DropdownMenu } from '@lablup/ui-common/DropdownMenu';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  BAIButton,
  BAIButtonProps,
  BAIUnmountAfterClose,
  useBAILogger,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Ellipsis } from 'lucide-react';
import { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface SFTPServerButtonV2Props extends BAIButtonProps {
  showTitle?: boolean;
  vfolderNodeFrgmt: SFTPServerButtonV2Fragment$key;
  /**
   * Explicit project prop contract (ADR-0001, FR-3412): the project the
   * SSH/SFTP session is created in. With `null` the button renders disabled
   * and shows the caller-provided `noProjectTooltip` — this component never
   * knows WHY the project is absent.
   */
  project: ProjectContextOrNull;
  noProjectTooltip?: string;
  /** Ask for the project and resource group before launching, with
   * `project` preselected (#12087). */
  isSessionTargetSelectable?: boolean;
}

const SFTPServerButtonV2: React.FC<SFTPServerButtonV2Props> = ({
  showTitle = true,
  vfolderNodeFrgmt,
  project,
  noProjectTooltip,
  isSessionTargetSelectable = false,
  ...buttonProps
}) => {
  'use memo';
  const { t } = useTranslation();

  if (project === null) {
    return (
      <Tooltip content={noProjectTooltip} isEnabled={!!noProjectTooltip}>
        <ButtonGroup label={t('data.explorer.RunSSH/SFTPserver')}>
          <BAIButton
            icon={
              <img
                width="18"
                height="18"
                src="/resources/icons/sftp.png"
                alt="SSH / SFTP"
              />
            }
            {...buttonProps}
            // After the spread: a caller must not re-enable this tier.
            disabled
          >
            {showTitle && t('data.explorer.RunSSH/SFTPserver')}
          </BAIButton>
          <IconButton
            label={t('import.StartWithOptions')}
            icon={<Ellipsis size="1em" />}
            isDisabled
          />
        </ButtonGroup>
      </Tooltip>
    );
  }

  return (
    <SFTPServerButtonWithProject
      showTitle={showTitle}
      vfolderNodeFrgmt={vfolderNodeFrgmt}
      project={project}
      isSessionTargetSelectable={isSessionTargetSelectable}
      {...buttonProps}
    />
  );
};

interface SFTPServerButtonWithProjectProps extends BAIButtonProps {
  showTitle: boolean;
  vfolderNodeFrgmt: SFTPServerButtonV2Fragment$key;
  project: ProjectContext;
  isSessionTargetSelectable: boolean;
}

const SFTPServerButtonWithProject: React.FC<
  SFTPServerButtonWithProjectProps
> = ({
  showTitle,
  vfolderNodeFrgmt,
  project,
  isSessionTargetSelectable,
  ...buttonProps
}) => {
  'use memo';
  const [targetIntent, setTargetIntent] = useState<'start' | 'options'>();

  const { logger } = useBAILogger();
  const { t } = useTranslation();
  const { message, modal } = App.useApp();

  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();

  const baiClient = useSuspendedBackendaiClient();
  const loginConfig = useEffectiveLoginConfig();
  const currentDomain = useCurrentDomainValue();
  const currentUserAccessKey = baiClient?._config?.accessKey;
  const { unitedAllowedPermissionByVolume } =
    useMergedAllowedStorageHostPermission(
      currentDomain,
      project.id,
      currentUserAccessKey,
    );
  // Per-project volume host info (FR-3412) — keyed to the passed project,
  // not the ambient current-project derived atom.
  const { vhostInfo } = useVHostInfo(project.id);

  const { getErrorMessage } = useErrorMessageResolver();
  const { startSessionWithDefault, upsertSessionNotification } =
    useStartSession();

  const { systemSSHImage } = useDefaultSystemSSHImageWithFallback();

  const vfolderNode = useFragment(
    graphql`
      fragment SFTPServerButtonV2Fragment on VFolder {
        id
        entityId
        host
        metadata {
          name
        }
      }
    `,
    vfolderNodeFrgmt,
  );

  // Verify that the passed project has access to the volume of the vfolder.
  // Check the project has SFTP scaling groups for the host of the vfolder.
  const sftpScalingGroupsByProject =
    vhostInfo?.volume_info[vfolderNode?.host || '']?.sftp_scaling_groups;
  // Verify that the passed project has access to the volumes in the folder.
  // Check the user has the mount-in-session permission united by domain, project, and keypair resource policy.
  // With a selectable target, the modal checks the chosen project instead.
  const hasAccessPermission =
    isSessionTargetSelectable ||
    _.includes(
      unitedAllowedPermissionByVolume[vfolderNode?.host ?? ''],
      MOUNT_IN_SESSION_PERMISSION,
    );
  const hasSFTPResourceGroup =
    isSessionTargetSelectable || !_.isEmpty(sftpScalingGroupsByProject);

  const getTooltipTitle = () => {
    if (!hasAccessPermission) {
      return t('data.explorer.NoPermissionToMountFolder');
    } else if (!hasSFTPResourceGroup) {
      return t('data.explorer.NoSFTPSupportingScalingGroup');
    } else if (!systemSSHImage) {
      return t('data.explorer.NoImagesSupportingSystemSession');
    } else if (!showTitle && systemSSHImage) {
      return t('data.explorer.RunSSH/SFTPserver');
    } else return '';
  };

  // Helper to create launcher value for SFTP session
  const createSftpLauncherValue = (): StartSessionWithDefaultValue => ({
    sessionName: `sftp-${vfolderNode.entityId}`,
    sessionType: 'system',
    ...(loginConfig.systemSSHImage &&
    loginConfig.allow_manual_image_name_for_session
      ? {
          environments: {
            manual: loginConfig.systemSSHImage,
          },
        }
      : {
          environments: {
            version: systemSSHImage || '',
          },
        }),
    cluster_mode: 'single-node',
    cluster_size: 1,
    vfolderMounts: [
      {
        vfolderId: vfolderNode.entityId,
        name: vfolderNode?.metadata.name,
      },
    ],
    resourceGroup: sftpScalingGroupsByProject?.[0],
    reuseIfExists: true,
  });

  // Empty in the ordinary healthy state, and Astryx `Tooltip` has no
  // empty-content guard — an enabled one then opens a contentless dark pill
  // over the whole button group (FR-3672).
  const startSFTPSession = async ({
    project: targetProject,
    resourceGroup,
  }: Partial<VFolderSessionTarget> & { project: ProjectContext }) => {
    const sftpSessionConf = {
      ...createSftpLauncherValue(),
      ...(resourceGroup ? { resourceGroup } : {}),
      // Pin the session to exactly the target project (FR-3412).
      projectName: targetProject.name,
      projectId: targetProject.id,
    };
    await startSessionWithDefault(sftpSessionConf)
      .then((results) => {
        if (results?.fulfilled && results.fulfilled.length > 0) {
          // set notification key for handling duplicate session creation
          upsertSessionNotification(results.fulfilled, [
            {
              key: `sftp-${vfolderNode.entityId}`,
            },
          ]);
        }
        if (results?.rejected && results.rejected.length > 0) {
          const error = results.rejected[0].reason;
          openSFTPFailureModal({
            modal,
            t,
            error,
            getErrorMessage,
            onGoToUploadSessions: () => {
              webuiNavigate({
                // Explicit project (FR-3412): bare `/session` is a
                // ProjectScopedRedirect, which resolves the AMBIENT project.
                pathname: buildProjectPath('session', {
                  scope: 'project',
                  projectName: targetProject.name,
                }),
                search: '?type=system',
              });
            },
          });
        }
      })
      .catch((error) => {
        logger.error('Unexpected error during session creation:', error);
        message.error(t('error.UnexpectedError'));
      });
  };

  const openLauncher = ({
    project: targetProject,
    resourceGroup,
  }: Partial<VFolderSessionTarget> & { project: ProjectContext }) => {
    const launcherValue = {
      ...createSftpLauncherValue(),
      ...(resourceGroup ? { resourceGroup } : {}),
      projectName: targetProject.name,
    };
    const params = new URLSearchParams();
    params.set('formValues', JSON.stringify(launcherValue));
    params.set('step', '4');
    webuiNavigate({
      // The launcher reads the project from the URL, not from these form
      // values. `scope` is required too: the launcher route exists only in
      // the project subtree.
      pathname: buildProjectPath('session/start', {
        scope: 'project',
        projectName: targetProject.name,
      }),
      search: params.toString(),
    });
  };

  const tooltipTitle = getTooltipTitle();

  return (
    <>
      {/* The tooltip explains why the control is disabled, and a disabled
        control swallows hover events, so it stays on the group. */}
      <Tooltip content={tooltipTitle} isEnabled={!!tooltipTitle}>
        <ButtonGroup label={t('data.explorer.RunSSH/SFTPserver')}>
          <BAIButton
            disabled={
              !hasSFTPResourceGroup || !systemSSHImage || !hasAccessPermission
            }
            // MAPPING §5: antd `Image preview={false}` is not a Thumbnail or a
            // Lightbox — with the preview off it is a plain 18px inline glyph,
            // so it becomes a bare <img>. Nothing antd contributed is lost.
            icon={
              <img
                width="18"
                height="18"
                src="/resources/icons/sftp.png"
                alt="SSH / SFTP"
              />
            }
            action={async () => {
              if (isSessionTargetSelectable) {
                setTargetIntent('start');
                return;
              }
              await startSFTPSession({ project });
            }}
            {...buttonProps}
          >
            {showTitle && t('data.explorer.RunSSH/SFTPserver')}
          </BAIButton>
          {/* MAPPING §3.7: a click-triggered `Dropdown menu={{items}}` with an
            icon-only child button -> `DropdownMenu` and its own `button`
            slot, which also gives the trigger the accessible name antd's
            bare icon button never had. */}
          <DropdownMenu
            button={{
              label: t('import.StartWithOptions'),
              icon: <Ellipsis size="1em" />,
              isIconOnly: true,
              isDisabled:
                !hasSFTPResourceGroup ||
                !systemSSHImage ||
                !hasAccessPermission,
            }}
            hasChevron={false}
            alignment="end"
            items={[
              {
                label: t('import.StartWithOptions'),
                onClick: () => {
                  if (isSessionTargetSelectable) {
                    setTargetIntent('options');
                    return;
                  }
                  openLauncher({ project });
                },
              },
            ]}
          />
        </ButtonGroup>
      </Tooltip>
      <Suspense fallback={null}>
        <BAIUnmountAfterClose>
          <VFolderSessionTargetModal
            open={!!targetIntent}
            title={t('data.explorer.RunSSH/SFTPserver')}
            okText={
              targetIntent === 'options'
                ? t('import.StartWithOptions')
                : t('data.explorer.RunSSH/SFTPserver')
            }
            sessionKind="sftp"
            vfolderHost={vfolderNode.host ?? ''}
            defaultProject={project}
            onRequestClose={(target) => {
              const intent = targetIntent;
              setTargetIntent(undefined);
              if (!target) return;
              if (intent === 'options') {
                openLauncher(target);
              } else {
                startSFTPSession(target);
              }
            }}
          />
        </BAIUnmountAfterClose>
      </Suspense>
    </>
  );
};

export default SFTPServerButtonV2;
