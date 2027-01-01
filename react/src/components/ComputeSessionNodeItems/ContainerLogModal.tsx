/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ContainerLogModalFragment$key } from '../../__generated__/ContainerLogModalFragment.graphql';
import type { ContainerLogModalSessionQuery } from '../../__generated__/ContainerLogModalSessionQuery.graphql';
import LogViewerModal from './LogViewerModal';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIModalProps,
  BAISelect,
  useBAIBreakpoint,
  useBAILogger,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { CheckIcon, CopyIcon } from 'lucide-react';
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
  const readSessionEnd = () => {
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
  };
  const [selectedKernelId, setSelectedKernelId] = useState(
    defaultKernelId ||
      _.find(kernels, (kernel) => kernel.clusterRole === 'main')?.fieldId ||
      kernels[0]?.fieldId,
  );

  const { md } = useBAIBreakpoint();
  const { t } = useTranslation();

  return (
    <LogViewerModal
      {...modalProps}
      titleContent={
        session ? (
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
        ) : null
      }
      selector={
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
      }
      source={
        modalProps.open && session?.entityId && selectedKernelId
          ? {
              scope: { sessionId: session.entityId },
              kernelIds: [selectedKernelId],
            }
          : null
      }
      endedAt={session?.terminatedAt}
      fileName={`${session?.name || 'session'}-logs-${selectedKernelId}`}
      onRefresh={readSessionEnd}
      noPermissionDescription={t('kernel.NoPermissionToReadLogs')}
    />
  );
};

export default ContainerLogModal;
