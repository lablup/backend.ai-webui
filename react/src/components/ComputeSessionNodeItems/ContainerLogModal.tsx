/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ContainerLogModalFragment$key } from '../../__generated__/ContainerLogModalFragment.graphql';
import type { ContainerLogModalSessionQuery } from '../../__generated__/ContainerLogModalSessionQuery.graphql';
import { downloadBlob } from '../../helper/csv-util';
import { getErrorCode } from '../../helper/forbiddenError';
import AutoUpdateFetchKeyButton from '../AutoUpdateFetchKeyButton';
import SessionLogConditionInputs from './SessionLogConditionInputs';
import SessionLogViewer from './SessionLogViewer';
import { sessionLogRowCount, sessionLogText } from './fetchSessionLogs';
import {
  EMPTY_SESSION_LOG_CONDITIONS,
  sessionLogConditionVariables,
  useSessionLogs,
} from './useSessionLogs';
import { Divider } from '@lablup/ui-common/Divider';
import { Heading } from '@lablup/ui-common/Heading';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIAlert,
  BAIButton,
  BAIFetchKeyButton,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAISelect,
  thrownPermissionDeniedCode,
  useBAIBreakpoint,
  useBAILogger,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { CheckIcon, CopyIcon, DownloadIcon } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useFragment,
  useRelayEnvironment,
} from 'react-relay';

export interface ContainerLogModalProps extends BAIModalProps {
  sessionFrgmt: ContainerLogModalFragment$key | null;
  defaultKernelId?: string;
}

/**
 * Height cap for the log dialog — the `95vh` the sibling full-height viewers
 * use (`VFolderTextFileEditorModal`, `FolderExplorerModalV2`). Astryx `Dialog`
 * otherwise caps itself at 75vh, well under the body this viewer asks for.
 *
 * The body is measured against that same cap rather than the viewport, so the
 * two cannot cross over on a tall screen. It subtracts only the chrome above
 * it: the dialog's own block padding (a published theme token) and the header
 * row (BAIModal's 57px header band, `BAIModal.css`; this modal renders
 * `footer={null}`).
 */
const LOG_MODAL_MAX_HEIGHT = '95vh';
const LOG_MODAL_HEADER_HEIGHT = '57px';
const LOG_BODY_HEIGHT = `calc(${LOG_MODAL_MAX_HEIGHT} - ${LOG_MODAL_HEADER_HEIGHT} - var(--astryx-dialog-padding-block-start) - var(--astryx-dialog-padding-block-end))`;

const LOG_TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss.SSS';

const ContainerLogModal: React.FC<ContainerLogModalProps> = ({
  sessionFrgmt,
  defaultKernelId,
  ...modalProps
}) => {
  'use memo';
  const [copiedSessionId, setCopiedSessionId] = useState(false);
  const relayEnvironment = useRelayEnvironment();
  const { logger } = useBAILogger();

  const session = useFragment(
    graphql`
      fragment ContainerLogModalFragment on Session {
        id
        entityId
        name
        state
        terminatedAt
        kernels(limit: 100) {
          items {
            fieldId
            containerId
            clusterIdx
            clusterRole
            clusterHostname
          }
        }
      }
    `,
    sessionFrgmt,
  );

  const kernels = session?.kernels.items ?? [];
  const onRefresh = (isAuto: boolean) => {
    // The end time stops the auto refresh, and nothing else reloads it here.
    if (session?.entityId && !session.terminatedAt) {
      fetchQuery<ContainerLogModalSessionQuery>(
        relayEnvironment,
        graphql`
          query ContainerLogModalSessionQuery($sessionId: UUID!) {
            session(id: $sessionId) {
              id
              terminatedAt
            }
          }
        `,
        { sessionId: session.entityId },
        { fetchPolicy: 'network-only' },
      ).subscribe({
        error: (e: unknown) => logger.warn('Failed to read the session', e),
      });
    }
    void refresh({ isAuto });
  };
  const [selectedKernelId, setSelectedKernelId] = useState(
    defaultKernelId ||
      _.find(kernels, (kernel) => kernel.clusterRole === 'main')?.fieldId ||
      kernels[0]?.fieldId,
  );

  const [conditions, setConditions] = useState(EMPTY_SESSION_LOG_CONDITIONS);
  const source =
    modalProps.open && session?.entityId && selectedKernelId
      ? {
          scope: { sessionId: session.entityId },
          kernelIds: [selectedKernelId],
          ...sessionLogConditionVariables(conditions),
        }
      : null;

  const {
    lines,
    olderCount,
    addedCount,
    hasOlder,
    isRefreshing,
    isComplete,
    error,
    isStored,
    loadOlder,
    refresh,
  } = useSessionLogs(source, session?.terminatedAt);

  const formatTime = (time: string) => dayjs(time).format(LOG_TIME_FORMAT);
  const rowCount = (count: number) =>
    sessionLogRowCount(lines?.slice(0, count) ?? [], formatTime);

  const { md } = useBAIBreakpoint();
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const errorCode = getErrorCode(error);
  const errorDescription = thrownPermissionDeniedCode(error)
    ? t('kernel.NoPermissionToReadLogs')
    : errorCode === 'log-store_read_unavailable'
      ? t('kernel.LogStoreNotConfigured')
      : errorCode === 'log-store_read_bad-gateway'
        ? t('kernel.LogStoreNotResponding')
        : errorCode === 'session-log_read_too-many-requests'
          ? t('kernel.TooManyLogRequests')
          : getErrorMessage(error);
  const hasNoLines = lines?.length === 0;
  // A stored output is filtered by the text only.
  const hasConditions = isStored
    ? !!conditions.contains
    : !!(conditions.period || conditions.stream || conditions.contains);
  const isViewerShown = lines ? !hasNoLines : !error;

  return (
    <BAIModal
      title={
        <BAIFlex style={{ maxWidth: '100%' }} gap={'sm'}>
          {/* A modal title: antd's `.ant-modal-title` is 16px, which the
              restored antd type ramp puts on heading-5 (heading-4 is 20px). */}
          <Heading level={5}>{t('kernel.ContainerLogs')}</Heading>
          {session ? (
            <>
              <Text maxLines={1}>{session?.name}</Text>
              <Text type="code">
                ({md ? session.entityId : session.entityId.split('-')[0]})
              </Text>
              <IconButton
                variant="ghost"
                size="sm"
                icon={
                  copiedSessionId ? (
                    <CheckIcon aria-hidden />
                  ) : (
                    <CopyIcon aria-hidden />
                  )
                }
                label={t('button.CopySomething', {
                  name: t('session.SessionId'),
                })}
                tooltip={t('button.CopySomething', {
                  name: t('session.SessionId'),
                })}
                isDisabled={copiedSessionId}
                onClick={() => {
                  void navigator.clipboard?.writeText(session?.entityId ?? '');
                  setCopiedSessionId(true);
                  setTimeout(() => setCopiedSessionId(false), 1500);
                }}
              />
            </>
          ) : null}
        </BAIFlex>
      }
      width={'100%'}
      maxHeight={LOG_MODAL_MAX_HEIGHT}
      styles={{
        header: {
          width: '100%',
        },
        body: {
          height: LOG_BODY_HEIGHT,
        },
      }}
      {...modalProps}
      footer={null}
    >
      <BAIFlex
        direction="column"
        align="start"
        style={{ height: '100%' }}
        gap={'sm'}
      >
        <BAIFlex gap="sm" wrap="wrap">
          <BAISelect
            value={selectedKernelId}
            onChange={setSelectedKernelId}
            autoSelectOption
            options={_.map(
              _.sortBy(
                kernels,
                (kernel) => `${kernel.clusterRole} ${kernel.clusterIdx}`,
              ),
              (kernel) => ({
                label: (
                  <>
                    {kernel.clusterHostname}
                    <Text type="code" color="secondary" size="sm">
                      ({kernel.fieldId.substring(0, 5)})
                    </Text>
                  </>
                ),
                value: kernel.fieldId,
              }),
            )}
          />
          <Divider orientation="vertical" />
          <IconButton
            icon={<DownloadIcon />}
            label={t('button.Download')}
            tooltip={t('button.Download')}
            isDisabled={isRefreshing || (!lines && !error)}
            onClick={() => {
              const blob = new Blob([sessionLogText(lines ?? [])], {
                type: 'text/plain',
              });
              downloadBlob(
                blob,
                `${session?.name || 'session'}-logs-${selectedKernelId}-${new Date().toISOString()}.txt`,
              );
            }}
          />
          {isComplete ? (
            <BAIFetchKeyButton
              size="middle"
              value=""
              loading={isRefreshing}
              onChange={() => onRefresh(false)}
            />
          ) : (
            <AutoUpdateFetchKeyButton
              settingId="container-log"
              // Logs are the archetypal live-watch surface: the modal is opened
              // precisely to watch new lines arrive, so poll by default until
              // the user picks their own interval (including "Off").
              defaultAutoUpdateDelay={10_000}
              size="middle"
              value=""
              loading={isRefreshing}
              onChange={(_key, { isAuto }) => onRefresh(isAuto)}
            />
          )}
        </BAIFlex>

        <SessionLogConditionInputs
          value={conditions}
          onChange={setConditions}
          isStored={isStored}
        />

        {error ? (
          <BAIAlert
            type="error"
            style={{ alignSelf: 'stretch' }}
            title={t('kernel.FailedToLoadContainerLogs')}
            description={errorDescription}
          />
        ) : hasNoLines ? (
          <BAIAlert
            type="info"
            style={{ alignSelf: 'stretch' }}
            title={
              hasConditions
                ? t('kernel.NoMatchingContainerLogs')
                : t('kernel.NoContainerLogs')
            }
            description={
              hasConditions
                ? t('kernel.NoMatchingContainerLogsDescription')
                : t('kernel.NoContainerLogsDescription')
            }
          />
        ) : null}

        {hasOlder ? (
          <BAIButton style={{ alignSelf: 'center' }} action={loadOlder}>
            {t('kernel.LoadOlderLogs')}
          </BAIButton>
        ) : null}

        {isViewerShown ? (
          <Text color="secondary" size="sm">
            {t('kernel.LogSearchInLoadedLinesHint')}
          </Text>
        ) : null}

        {isViewerShown ? (
          <div
            style={{
              // Sized by what is left over rather than a fixed subtraction, so
              // the error alert above can take the room it needs.
              flex: 1,
              minHeight: 0,
              alignSelf: 'stretch',

              border: `1px solid var(--color-border)`,
              overflow: 'hidden',
            }}
          >
            <SessionLogViewer
              // Another source starts over, at the bottom.
              key={JSON.stringify(source)}
              text={sessionLogText(lines ?? [], formatTime)}
              prependedRows={rowCount(olderCount)}
              highlight={
                addedCount === null
                  ? undefined
                  : rowCount((lines?.length ?? 0) - addedCount) || undefined
              }
            />
          </div>
        ) : null}
      </BAIFlex>
    </BAIModal>
  );
};

export default ContainerLogModal;
