/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SessionActionButtonsFragment$key } from '../../__generated__/SessionActionButtonsFragment.graphql';
import { SessionActionButtonsStartMutation } from '../../__generated__/SessionActionButtonsStartMutation.graphql';
import { SessionActionButtonsStopMutation } from '../../__generated__/SessionActionButtonsStopMutation.graphql';
import { App } from '../../app-shim';
import { isNotYetAllocatedSession } from '../../helper/sessionResourceGridData';
import {
  isSessionTerminable,
  isTerminationPending,
} from '../../helper/sessionStatus';
import { useCurrentUserInfo } from '../../hooks/backendai';
import { useSuspendedAppTemplateConfig } from '../../hooks/useAppTemplate';
import { useBackendAIAppLauncher } from '../../hooks/useBackendAIAppLauncher';
import AppLauncherModal from './AppLauncherModal';
import ContainerLogModal from './ContainerLogModalLazy';
import TerminateSessionModal from './TerminateSessionModal';
import { Button } from '@lablup/ui-common/Button';
import { ButtonGroup } from '@lablup/ui-common/ButtonGroup';
import { IconButton } from '@lablup/ui-common/IconButton';
import { HStack } from '@lablup/ui-common/Stack';
import {
  BAIAppIcon,
  BAIFileBrowserIcon,
  BAIJupyterIcon,
  BAISessionLogIcon,
  BAISftpIcon,
  BAITerminalAppIcon,
  BAITerminateIcon,
  BAIUnmountAfterClose,
  filterOutEmpty,
} from 'backend.ai-ui';
import { PlayIcon, SquareIcon } from 'lucide-react';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

type SessionActionButtonKey =
  | 'appLauncher'
  | 'terminal'
  | 'logs'
  // No v2 API commits a session; the key only keeps existing callers compiling.
  | 'containerCommit'
  | 'sftp'
  | 'stop'
  | 'start'
  | 'terminate';

/**
 * FRONTIER (ticket 17): the antd-shaped `size` union is RESTATED here instead
 * of imported from `antd` (§6 — a type-only antd import still blocks the
 * zero-antd gate). Both consumers — `SessionDetailContent` (`"large"`) and
 * `BAIComputeSessionNodeNotificationItem` (`"small"`) — stay at zero diff, and
 * the translation to the Astryx enum below is unchanged.
 */
export type SessionActionButtonSize = 'small' | 'middle' | 'large';

export type PrimaryAppOption = {
  appName: 'jupyter' | 'filebrowser';
  /** Page of the app to open. */
  path?: string;
};

interface SessionActionButtonsProps {
  sessionFrgmt: SessionActionButtonsFragment$key | null;
  size?: SessionActionButtonSize;
  compact?: boolean;
  hiddenButtonKeys?: SessionActionButtonKey[];
  onAction?: (action: SessionActionButtonKey) => void;
  primaryAppOption?: PrimaryAppOption;
  /** Write the label on the logs and terminate buttons. */
  showLabels?: boolean;
}

/**
 * QA-FINDINGS Q-19 (measured): `'large'` maps to Astryx **`md`**, not `lg`.
 * Astryx's `lg` glyph is a 20px StyleX literal with no theme lever, against the
 * 16px the report asked for; `md`'s glyph is exactly 16px. Residue: `md`'s 32px
 * box is 8px under the 40px reference — in the direction the report wanted.
 */
const toAstryxSize = (size?: SessionActionButtonSize): 'sm' | 'md' | 'lg' =>
  size === 'small' ? 'sm' : 'md';

// A disabled member keeps the group's outlined surface and reads as disabled from
// its glyph alone; a ghost member let the notice's tint through. FR-4023.
const variantWhenEnabled = (
  isDisabled: boolean,
  variant: 'primary' | 'secondary',
): 'primary' | 'secondary' => (isDisabled ? 'secondary' : variant);

const SessionActionButtons: React.FC<SessionActionButtonsProps> = ({
  sessionFrgmt,
  compact,
  size,
  hiddenButtonKeys,
  primaryAppOption,
  onAction,
  showLabels,
}) => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { hideAppsOnBatchSession } = useSuspendedAppTemplateConfig();

  const session = useFragment(
    graphql`
      fragment SessionActionButtonsFragment on Session {
        id
        entityId
        name
        sessionType
        state
        desiredState
        apps {
          name
          protocol
        }
        ...useBackendAIAppLauncherFragment
        user {
          entityId
        }
        ...TerminateSessionModalFragment
        ...ContainerLogModalFragment
      }
    `,
    sessionFrgmt,
  );

  const [commitStop, isStopping] =
    useMutation<SessionActionButtonsStopMutation>(graphql`
      mutation SessionActionButtonsStopMutation($id: UUID!) {
        stopSession(id: $id) {
          id
          state
          desiredState
        }
      }
    `);
  const [commitStart, isStarting] =
    useMutation<SessionActionButtonsStartMutation>(graphql`
      mutation SessionActionButtonsStartMutation($id: UUID!) {
        startSession(id: $id) {
          id
          state
          desiredState
        }
      }
    `);

  const { launchAppWithNotification, isLaunching } =
    useBackendAIAppLauncher(session);

  const [openAppModal, setOpenAppModal] = useState(false);
  const [openTerminateModal, setOpenTerminateModal] = useState(false);
  const [openLogModal, setOpenLogModal] = useState(false);

  const userInfo = useCurrentUserInfo();
  const isOwner = userInfo[0]?.uuid === session?.user?.entityId;

  const hiddenButtons = React.useMemo(
    () => new Set(hiddenButtonKeys ?? []),
    [hiddenButtonKeys],
  );
  const isVisible = (key: SessionActionButtonKey) => {
    // If system session, hide not applicable buttons
    if (
      ['appLauncher', 'terminal', 'stop', 'start'].includes(key) &&
      session?.sessionType === 'SYSTEM'
    ) {
      return false;
    }

    // Hide the app launcher and terminal for batch sessions when configured
    // to do so.
    if (
      (key === 'appLauncher' || key === 'terminal') &&
      hideAppsOnBatchSession &&
      session?.sessionType === 'BATCH'
    ) {
      return false;
    }

    // sftp button is only for system sessions
    if (key === 'sftp' && session?.sessionType !== 'SYSTEM') {
      return false;
    }

    // A stopped session is started again; any other session is stopped.
    if (key === 'stop' && session?.state === 'STOPPED') return false;
    if (key === 'start' && session?.state !== 'STOPPED') return false;

    return !hiddenButtons.has(key);
  };

  const astryxSize = toAstryxSize(size);
  const LabelableButton = showLabels ? Button : IconButton;

  // Permission is not checked here: the start request answers with the reason.
  const isAppDisabled =
    !session ||
    session.state !== 'RUNNING' ||
    session.desiredState !== 'RUNNING' ||
    isTerminationPending(session.state, session.desiredState);
  const isTerminalDisabled = isAppDisabled || isLaunching('ttyd');
  const isJupyterDisabled = isAppDisabled || isLaunching('jupyter');
  const isFileBrowserDisabled = isAppDisabled || isLaunching('filebrowser');
  // TODO(needs-backend): the v2 API has no SFTP access.
  const isSftpDisabled = true;
  const isStopDisabled =
    !session ||
    session.state !== 'RUNNING' ||
    isTerminationPending(session.state, session.desiredState) ||
    session.desiredState === 'STOPPED' ||
    !isOwner ||
    isStopping;
  const isStartDisabled =
    !session ||
    !isOwner ||
    isStarting ||
    session.desiredState === 'RUNNING' ||
    isTerminationPending(session.state, session.desiredState);
  const isTerminateDisabled =
    !session || !isSessionTerminable(session.state, session.desiredState);
  const isLogDisabled = !session || isNotYetAllocatedSession(session.state);

  const requestStateChange = (
    commit: typeof commitStop | typeof commitStart,
    failureMessage: string,
  ) => {
    if (!session) return;
    commit({
      variables: { id: session.entityId },
      onError: () => {
        message.error(failureMessage);
      },
    });
  };

  // PILOT-DECISION (ticket 17): antd icon-only `Button`s in a `Space.Compact`
  // -> Astryx `IconButton`s in a `ButtonGroup` (compact) / `HStack` (loose).
  // The small-size "native title instead of Tooltip" special case collapses
  // into IconButton's own `tooltip` prop; every icon-only control now carries
  // a real accessible `label` (P8).
  const buttons = session
    ? filterOutEmpty([
        primaryAppOption && primaryAppOption.appName === 'jupyter' && (
          <IconButton
            key="primary-jupyter"
            size={astryxSize}
            variant={variantWhenEnabled(isJupyterDisabled, 'primary')}
            isDisabled={isJupyterDisabled}
            icon={<BAIJupyterIcon />}
            onClick={() =>
              launchAppWithNotification({
                app: 'jupyter',
                path: primaryAppOption.path,
              })
            }
            label={t('session.ExecuteSpecificApp', {
              appName: 'Jupyter Notebook',
            })}
            tooltip={t('session.ExecuteSpecificApp', {
              appName: 'Jupyter Notebook',
            })}
          />
        ),
        primaryAppOption && primaryAppOption.appName === 'filebrowser' && (
          <IconButton
            key="primary-filebrowser"
            size={astryxSize}
            variant={variantWhenEnabled(isFileBrowserDisabled, 'primary')}
            isDisabled={isFileBrowserDisabled}
            icon={<BAIFileBrowserIcon />}
            onClick={() =>
              launchAppWithNotification({
                app: 'filebrowser',
                path: primaryAppOption.path,
              })
            }
            label={t('session.ExecuteSpecificApp', {
              appName: 'File browser',
            })}
            tooltip={t('session.ExecuteSpecificApp', {
              appName: 'File browser',
            })}
          />
        ),
        isVisible('appLauncher') && (
          <IconButton
            key="appLauncher"
            size={astryxSize}
            variant={variantWhenEnabled(
              isAppDisabled,
              primaryAppOption ? 'secondary' : 'primary',
            )}
            isDisabled={isAppDisabled}
            icon={<BAIAppIcon />}
            onClick={() => {
              onAction?.('appLauncher');
              setOpenAppModal(true);
            }}
            label={t('session.SeeAppDialog')}
            tooltip={t('session.SeeAppDialog')}
          />
        ),
        isVisible('sftp') && (
          <IconButton
            key="sftp"
            size={astryxSize}
            variant={variantWhenEnabled(isSftpDisabled, 'primary')}
            isDisabled={isSftpDisabled}
            icon={<BAISftpIcon />}
            label={t('data.explorer.RunSSH/SFTPserver')}
            tooltip={t('data.explorer.RunSSH/SFTPserver')}
          />
        ),
        isVisible('terminal') && (
          <IconButton
            key="terminal"
            size={astryxSize}
            variant={variantWhenEnabled(isTerminalDisabled, 'secondary')}
            isDisabled={isTerminalDisabled}
            icon={<BAITerminalAppIcon />}
            onClick={() => {
              onAction?.('terminal');
              launchAppWithNotification({ app: 'ttyd' });
            }}
            label={t('session.ExecuteTerminalApp')}
            tooltip={t('session.ExecuteTerminalApp')}
          />
        ),
        isVisible('logs') && (
          <LabelableButton
            key="logs"
            data-testid="session-container-logs-button"
            size={astryxSize}
            variant={variantWhenEnabled(isLogDisabled, 'secondary')}
            isDisabled={isLogDisabled}
            icon={<BAISessionLogIcon />}
            label={t('session.SeeContainerLogs')}
            tooltip={t('session.SeeContainerLogs')}
            onClick={() => {
              onAction?.('logs');
              setOpenLogModal(true);
            }}
          />
        ),
        isVisible('stop') && (
          <IconButton
            key="stop"
            size={astryxSize}
            variant={variantWhenEnabled(isStopDisabled, 'secondary')}
            isDisabled={isStopDisabled}
            icon={<SquareIcon />}
            label={t('session.StopSession')}
            tooltip={t('session.StopSession')}
            onClick={() => {
              onAction?.('stop');
              requestStateChange(commitStop, t('session.FailToStopSession'));
            }}
          />
        ),
        isVisible('start') && (
          <IconButton
            key="start"
            size={astryxSize}
            variant={variantWhenEnabled(isStartDisabled, 'secondary')}
            isDisabled={isStartDisabled}
            icon={<PlayIcon />}
            label={t('session.StartSession')}
            tooltip={t('session.StartSession')}
            onClick={() => {
              onAction?.('start');
              requestStateChange(commitStart, t('session.FailToStartSession'));
            }}
          />
        ),
        isVisible('terminate') && (
          <LabelableButton
            key="terminate"
            size={astryxSize}
            variant={variantWhenEnabled(isTerminateDisabled, 'secondary')}
            isDisabled={isTerminateDisabled}
            icon={
              <BAITerminateIcon
                style={{
                  color: isTerminateDisabled ? undefined : 'var(--color-error)',
                }}
              />
            }
            label={t('session.TerminateSession')}
            tooltip={t('session.TerminateSession')}
            onClick={() => {
              onAction?.('terminate');
              setOpenTerminateModal(true);
            }}
          />
        ),
      ])
    : [];

  return session ? (
    <>
      {/* These are the app's own controls, so the primary one keeps the brand
          accent even on a status-coloured surface (the notification Banner
          rebinds `--color-accent`). Rule in `index.css`. FR-3580. */}
      {compact ? (
        <ButtonGroup
          className="bai-accent-pinned"
          label={t('data.explorer.Actions')}
          size={astryxSize}
        >
          {buttons}
        </ButtonGroup>
      ) : (
        <HStack className="bai-accent-pinned" gap={1} wrap="wrap">
          {buttons}
        </HStack>
      )}

      <Suspense fallback={null}>
        {isVisible('appLauncher') && (
          <BAIUnmountAfterClose>
            <AppLauncherModal
              open={openAppModal}
              appNames={session.apps
                .filter((app) => app.protocol === 'HTTP')
                .map((app) => app.name)}
              isLaunching={isLaunching}
              onLaunch={(app) => {
                launchAppWithNotification({ app });
                setOpenAppModal(false);
              }}
              onCancel={() => {
                setOpenAppModal(false);
              }}
            />
          </BAIUnmountAfterClose>
        )}
        {isVisible('logs') && (
          <BAIUnmountAfterClose>
            <ContainerLogModal
              sessionFrgmt={session}
              open={openLogModal}
              onCancel={() => {
                setOpenLogModal(false);
              }}
            />
          </BAIUnmountAfterClose>
        )}
        {isVisible('terminate') && (
          <TerminateSessionModal
            sessionFrgmts={[session]}
            open={openTerminateModal}
            onRequestClose={() => {
              setOpenTerminateModal(false);
            }}
          />
        )}
      </Suspense>
    </>
  ) : (
    []
  );
};

export default SessionActionButtons;
