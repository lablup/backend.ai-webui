/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ContainerLogModalFragment$key } from '../../__generated__/ContainerLogModalFragment.graphql';
import { downloadBlob } from '../../helper/csv-util';
import { useTanQuery } from '../../hooks/reactQueryAlias';
import { useMemoWithPrevious } from '../../hooks/useMemoWithPrevious';
import AutoUpdateFetchKeyButton from '../AutoUpdateFetchKeyButton';
import { fetchContainerLogs } from './fetchContainerLogs';
import { Divider } from '@lablup/ui-common/Divider';
import { Heading } from '@lablup/ui-common/Heading';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Text } from '@lablup/ui-common/Text';
import { LazyLog, ScrollFollow } from '@melloware/react-logviewer';
import {
  BAIAlert,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAISelect,
  useBAIBreakpoint,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { CheckIcon, CopyIcon, DownloadIcon } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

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

const ContainerLogModal: React.FC<ContainerLogModalProps> = ({
  sessionFrgmt,
  defaultKernelId,
  ...modalProps
}) => {
  'use memo';
  const [copiedSessionId, setCopiedSessionId] = useState(false);

  const session = useFragment(
    graphql`
      fragment ContainerLogModalFragment on Session {
        id
        entityId
        name
        state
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
  const [selectedKernelId, setSelectedKernelId] = useState(
    defaultKernelId ||
      _.find(kernels, (kernel) => kernel.clusterRole === 'main')?.fieldId ||
      kernels[0]?.fieldId,
  );

  const {
    data: logs,
    refetch,
    isPending,
    isRefetching,
    isError,
    isFetching,
    error,
    dataUpdatedAt,
  } = useTanQuery<string>({
    queryKey: [
      'containerLog',
      session?.entityId,
      selectedKernelId,
      modalProps.open,
    ],
    queryFn: async () => {
      if (!modalProps.open || !session?.entityId || !selectedKernelId) {
        return '';
      }
      return await fetchContainerLogs(session.entityId, selectedKernelId);
    },
  });

  // react-query drops `error` and returns the status to `pending` at the
  // START of every fetch while the query has never held data (query-core
  // `fetchState`), and this one only fails, so `isError` goes false on each
  // auto-refresh. Hold the failure here so the alert stays put until a fetch
  // actually resolves.
  const [heldError, setHeldError] = useState<unknown>(null);
  if (isError && heldError !== error) setHeldError(error);
  else if (heldError && !isError && !isFetching) setHeldError(null);
  const displayedError = isError ? error : heldError;

  const [lastLineNumbers, { resetPrevious: resetPreviousLineNumber }] =
    useMemoWithPrevious(() => logs?.split('\n').length || 0, [logs]);

  const { md } = useBAIBreakpoint();
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();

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
            onChange={(value) => {
              setSelectedKernelId(value);
              resetPreviousLineNumber();
              setHeldError(null);
            }}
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
            isDisabled={isPending || isRefetching}
            onClick={() => {
              const blob = new Blob([logs || ''], { type: 'text/plain' });
              downloadBlob(
                blob,
                `${session?.name || 'session'}-logs-${selectedKernelId}-${new Date().toISOString()}.txt`,
              );
            }}
          />
          <AutoUpdateFetchKeyButton
            settingId="container-log"
            // Logs are the archetypal live-watch surface: the modal is opened
            // precisely to watch new lines arrive, so poll by default until the
            // user picks their own interval (including "Off").
            defaultAutoUpdateDelay={10_000}
            size="middle"
            value=""
            loading={isPending || isRefetching}
            onChange={() => {
              refetch();
            }}
          />
        </BAIFlex>

        {displayedError ? (
          <BAIAlert
            type="error"
            style={{ alignSelf: 'stretch' }}
            title={t('kernel.FailedToLoadContainerLogs')}
            description={getErrorMessage(displayedError)}
          />
        ) : null}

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
          <ScrollFollow
            key={dataUpdatedAt} // to scroll to bottom on new data
            startFollowing={true}
            render={({ follow, onScroll }) => (
              <LazyLog
                caseInsensitive
                enableSearch
                enableSearchNavigation
                selectableLines
                text={logs || ''}
                highlight={lastLineNumbers.previous}
                extraLines={1}
                // url={signed.uri}
                // fetchOptions={
                //   {
                //     headers: signed.headers
                //   }
                // }
                // stream
                follow={follow}
                onScroll={onScroll}
              />
            )}
          />
        </div>
      </BAIFlex>
    </BAIModal>
  );
};

export default ContainerLogModal;
