/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { FileBrowserButtonV2Fragment$key } from '../__generated__/FileBrowserButtonV2Fragment.graphql';
import { App } from '../app-shim';
import { MOUNT_IN_SESSION_PERMISSION } from '../helper/storageHostPermission';
import {
  useCurrentDomainValue,
  useSuspendedBackendaiClient,
  useWebUINavigate,
} from '../hooks';
import { useDefaultFileBrowserImageWithFallback } from '../hooks/useDefaultImagesWithFallback';
import { useMergedAllowedStorageHostPermission } from '../hooks/useMergedAllowedStorageHostPermission';
import { useProjectPath } from '../hooks/useRouteScope';
import {
  StartSessionWithDefaultValue,
  useStartSession,
} from '../hooks/useStartSession';
import { ProjectContext, ProjectContextOrNull } from '../types/projectContext';
import { PrimaryAppOption } from './ComputeSessionNodeItems/SessionActionButtons';
import VFolderSessionTargetModal, {
  VFolderSessionTarget,
} from './VFolderSessionTargetModal';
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
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface FileBrowserButtonV2Props extends BAIButtonProps {
  showTitle?: boolean;
  vfolderNodeFrgmt: FileBrowserButtonV2Fragment$key;
  /**
   * Explicit project prop contract (ADR-0001, FR-3412): the project the
   * FileBrowser session is created in. With `null` the button renders
   * disabled and shows the caller-provided `noProjectTooltip` — this
   * component never knows WHY the project is absent.
   */
  project: ProjectContextOrNull;
  noProjectTooltip?: string;
  /** Ask for the project and resource group before launching, with
   * `project` preselected (#12087). */
  isSessionTargetSelectable?: boolean;
}

const FileBrowserButtonV2: React.FC<FileBrowserButtonV2Props> = ({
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
        <ButtonGroup label={t('data.explorer.ExecuteFileBrowser')}>
          <BAIButton
            icon={
              <img
                width="18px"
                src="/resources/icons/filebrowser.svg"
                alt="File Browser"
                style={{
                  filter: 'grayscale(100%)',
                }}
              />
            }
            {...buttonProps}
            // After the spread: a caller must not re-enable this tier.
            disabled
          >
            {showTitle && t('data.explorer.ExecuteFileBrowser')}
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
    <FileBrowserButtonWithProject
      showTitle={showTitle}
      vfolderNodeFrgmt={vfolderNodeFrgmt}
      project={project}
      isSessionTargetSelectable={isSessionTargetSelectable}
      {...buttonProps}
    />
  );
};

interface FileBrowserButtonWithProjectProps extends BAIButtonProps {
  showTitle: boolean;
  vfolderNodeFrgmt: FileBrowserButtonV2Fragment$key;
  project: ProjectContext;
  isSessionTargetSelectable: boolean;
}

const FileBrowserButtonWithProject: React.FC<
  FileBrowserButtonWithProjectProps
> = ({
  showTitle,
  vfolderNodeFrgmt,
  project,
  isSessionTargetSelectable,
  ...buttonProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message, modal } = App.useApp();
  const [targetIntent, setTargetIntent] = useState<'start' | 'options'>();
  const { logger } = useBAILogger();

  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();

  const baiClient = useSuspendedBackendaiClient();
  const currentDomain = useCurrentDomainValue();
  const currentUserAccessKey = baiClient?._config?.accessKey;
  const { unitedAllowedPermissionByVolume } =
    useMergedAllowedStorageHostPermission(
      currentDomain,
      project.id,
      currentUserAccessKey,
    );

  const { getErrorMessage } = useErrorMessageResolver();
  const { startSessionWithDefault, upsertSessionNotification } =
    useStartSession();

  const filebrowserImage = useDefaultFileBrowserImageWithFallback();

  const vfolderNode = useFragment(
    graphql`
      fragment FileBrowserButtonV2Fragment on VFolder {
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

  // With a selectable target, the modal checks the chosen project instead.
  const hasAccessPermission =
    isSessionTargetSelectable ||
    _.includes(
      unitedAllowedPermissionByVolume[vfolderNode?.host ?? ''],
      MOUNT_IN_SESSION_PERMISSION,
    );

  const getTooltipTitle = () => {
    if (!hasAccessPermission) {
      return t('data.explorer.NoPermissionToMountFolder');
    } else if (filebrowserImage === null) {
      return t('data.explorer.NoImagesSupportingFileBrowser');
    } else if (!showTitle && filebrowserImage) {
      return t('data.explorer.ExecuteFileBrowser');
    } else return '';
  };

  // Helper to create launcher value for filebrowser
  const createFilebrowserLauncherValue = (): StartSessionWithDefaultValue => ({
    sessionName: `filebrowser-${vfolderNode.entityId}`,
    sessionType: 'interactive',
    environments: {
      version: filebrowserImage || '',
    },
    allocationPreset: 'minimum-required',
    cluster_mode: 'single-node',
    cluster_size: 1,
    vfolderMounts: [
      {
        vfolderId: vfolderNode.entityId,
        name: vfolderNode.metadata.name,
      },
    ],
    reuseIfExists: true,
  });

  const startFileBrowser = async ({
    project: targetProject,
    resourceGroup,
  }: Partial<VFolderSessionTarget> & { project: ProjectContext }) => {
    const fileBrowserFormValue = {
      ...createFilebrowserLauncherValue(),
      ...(resourceGroup ? { resourceGroup } : {}),
      // Pin the session to exactly the target project (FR-3412).
      projectName: targetProject.name,
      projectId: targetProject.id,
    };
    await startSessionWithDefault(fileBrowserFormValue)
      .then((results) => {
        if (results?.fulfilled && results.fulfilled.length > 0) {
          upsertSessionNotification(results.fulfilled, [
            {
              key: `filebrowser-${vfolderNode.entityId}`,
              extraData: {
                appName: 'filebrowser',
              } as PrimaryAppOption,
            },
          ]);
        }
        if (results?.rejected && results.rejected.length > 0) {
          const error = results.rejected[0].reason;
          modal.error({
            title: error?.title,
            content: getErrorMessage(error),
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
      ...createFilebrowserLauncherValue(),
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
      <Tooltip content={tooltipTitle} isEnabled={!!tooltipTitle}>
        {/* antd `Space.Compact` → `ButtonGroup` (MAPPING §4). */}
        <ButtonGroup label={t('data.explorer.ExecuteFileBrowser')}>
          <BAIButton
            icon={
              // antd `Image preview={false}` was a plain 18px raster with the
              // lightbox switched off; Astryx's Image family (Thumbnail /
              // Lightbox) is for previewable media, so a bare <img> is the
              // faithful mapping here (PILOT-DECISION).
              <img
                width="18px"
                src="/resources/icons/filebrowser.svg"
                alt="File Browser"
                style={
                  filebrowserImage
                    ? undefined
                    : {
                        filter: 'grayscale(100%)',
                      }
                }
              />
            }
            disabled={!filebrowserImage || !hasAccessPermission}
            action={async () => {
              if (!filebrowserImage) {
                return;
              }
              if (isSessionTargetSelectable) {
                setTargetIntent('start');
                return;
              }
              await startFileBrowser({ project });
            }}
            {...buttonProps}
          >
            {showTitle && t('data.explorer.ExecuteFileBrowser')}
          </BAIButton>
          {/* antd `Dropdown menu={{items}}` with a click trigger →
            `DropdownMenu items` (MAPPING §3.7). The trigger moves from
            `children` to the `button` slot, which is where the disabled state
            and the accessible name now live. */}
          <DropdownMenu
            button={{
              label: t('import.StartWithOptions'),
              icon: <Ellipsis size="1em" />,
              isIconOnly: true,
              isDisabled: !filebrowserImage || !hasAccessPermission,
            }}
            hasChevron={false}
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
            title={t('data.explorer.ExecuteFileBrowser')}
            okText={
              targetIntent === 'options'
                ? t('import.StartWithOptions')
                : t('data.explorer.ExecuteFileBrowser')
            }
            sessionKind="filebrowser"
            vfolderHost={vfolderNode.host ?? ''}
            defaultProject={project}
            onRequestClose={(target) => {
              const intent = targetIntent;
              setTargetIntent(undefined);
              if (!target) return;
              if (intent === 'options') {
                openLauncher(target);
              } else {
                startFileBrowser(target);
              }
            }}
          />
        </BAIUnmountAfterClose>
      </Suspense>
    </>
  );
};

export default FileBrowserButtonV2;
