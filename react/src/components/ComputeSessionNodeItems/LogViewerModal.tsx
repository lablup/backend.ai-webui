/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { downloadBlob } from '../../helper/csv-util';
import { getErrorCode } from '../../helper/forbiddenError';
import AutoUpdateFetchKeyButton from '../AutoUpdateFetchKeyButton';
import SessionLogConditionInputs from './SessionLogConditionInputs';
import SessionLogViewer from './SessionLogViewer';
import {
  sessionLogRowCount,
  sessionLogText,
  type SessionLogLine,
} from './fetchSessionLogs';
import {
  EMPTY_SESSION_LOG_CONDITIONS,
  sessionLogConditionVariables,
  useSessionLogs,
  type SessionLogSource,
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
  thrownPermissionDeniedCode,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import { DownloadIcon } from 'lucide-react';
import React, { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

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

export interface LogViewerModalProps extends Omit<BAIModalProps, 'title'> {
  /** Shown after the title. */
  titleContent: React.ReactNode;
  /** Picks what of the logs is read. */
  selector: React.ReactNode;
  /** What is read besides the conditions; `null` reads nothing. */
  source: Pick<SessionLogSource, 'scope' | 'kernelIds'> | null;
  endedAt?: string | null;
  /** Name shown between the time and the text of a line. */
  lineLabel?: (line: SessionLogLine) => string;
  onLinesRead?: (lines: ReadonlyArray<SessionLogLine>) => void;
  /** Of the downloaded file, without the download time. */
  fileName: string;
  /** Reads what else a refresh needs. */
  onRefresh: () => void;
  noPermissionDescription: string;
  /** Why nothing is read while `source` is `null`. */
  noSourceDescription?: string;
  notice?: React.ReactNode;
}

/** The dialog of a log: conditions, lines, download and refresh. */
const LogViewerModal: React.FC<LogViewerModalProps> = ({
  titleContent,
  selector,
  source: target,
  endedAt,
  lineLabel,
  onLinesRead,
  fileName,
  onRefresh,
  noPermissionDescription,
  noSourceDescription,
  notice,
  ...modalProps
}) => {
  'use memo';
  const [conditions, setConditions] = useState(EMPTY_SESSION_LOG_CONDITIONS);
  const source = target
    ? { ...target, ...sessionLogConditionVariables(conditions) }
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
  } = useSessionLogs(source, endedAt);

  const reportLines = useEffectEvent(() => {
    if (lines) onLinesRead?.(lines);
  });
  useEffect(() => {
    reportLines();
  }, [lines]);

  const handleRefresh = (isAuto: boolean) => {
    onRefresh();
    void refresh({ isAuto });
  };

  // Text, rows and download are all of the lines with their label.
  const shownLines = lineLabel
    ? (lines ?? []).map((line) => ({
        ...line,
        body: `[${lineLabel(line)}] ${line.body}`,
      }))
    : (lines ?? []);
  const formatTime = (time: string) => dayjs(time).format(LOG_TIME_FORMAT);
  const rowCount = (count: number) =>
    sessionLogRowCount(shownLines.slice(0, count), formatTime);

  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const errorCode = getErrorCode(error);
  const errorDescription = thrownPermissionDeniedCode(error)
    ? noPermissionDescription
    : errorCode === 'log-store_read_unavailable'
      ? t('kernel.LogStoreNotConfigured')
      : errorCode === 'log-store_read_bad-gateway'
        ? t('kernel.LogStoreNotResponding')
        : errorCode === 'session-log_read_too-many-requests'
          ? t('kernel.TooManyLogRequests')
          : getErrorMessage(error);
  const hasNoSource = !source && !!noSourceDescription;
  const hasNoLines = lines?.length === 0;
  // A stored output is filtered by the text only.
  const hasConditions = isStored
    ? !!conditions.contains
    : !!(conditions.period || conditions.stream || conditions.contains);
  const isViewerShown = !hasNoSource && (lines ? !hasNoLines : !error);

  return (
    <BAIModal
      title={
        <BAIFlex style={{ maxWidth: '100%' }} gap={'sm'}>
          {/* A modal title: antd's `.ant-modal-title` is 16px, which the
              restored antd type ramp puts on heading-5 (heading-4 is 20px). */}
          <Heading level={5}>{t('kernel.ContainerLogs')}</Heading>
          {titleContent}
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
          {selector}
          <Divider orientation="vertical" />
          <IconButton
            icon={<DownloadIcon />}
            label={t('button.Download')}
            tooltip={t('button.Download')}
            isDisabled={isRefreshing || (!lines && !error)}
            onClick={() => {
              const blob = new Blob([sessionLogText(shownLines)], {
                type: 'text/plain',
              });
              downloadBlob(blob, `${fileName}-${new Date().toISOString()}.txt`);
            }}
          />
          {isComplete ? (
            <BAIFetchKeyButton
              size="middle"
              value=""
              loading={isRefreshing}
              onChange={() => handleRefresh(false)}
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
              onChange={(_key, { isAuto }) => handleRefresh(isAuto)}
            />
          )}
        </BAIFlex>

        <SessionLogConditionInputs
          value={conditions}
          onChange={setConditions}
          isStored={isStored}
        />

        {notice}

        {hasNoSource ? (
          <BAIAlert
            type="info"
            style={{ alignSelf: 'stretch' }}
            title={t('kernel.NoContainerLogs')}
            description={noSourceDescription}
          />
        ) : error ? (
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
              text={sessionLogText(shownLines, formatTime)}
              prependedRows={rowCount(olderCount)}
              highlight={
                addedCount === null
                  ? undefined
                  : rowCount(shownLines.length - addedCount) || undefined
              }
            />
          </div>
        ) : null}
      </BAIFlex>
    </BAIModal>
  );
};

export default LogViewerModal;
