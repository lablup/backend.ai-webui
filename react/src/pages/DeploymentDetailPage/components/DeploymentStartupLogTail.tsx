/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '../../../hooks';
import { CodeBlock } from '@lablup/ui-common/CodeBlock';
import { Text } from '@lablup/ui-common/Text';
import { useErrorMessageResolver, useSuspenseTanQuery } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';

const LOG_TAIL_LINES = 20;
const LOG_TIMEOUT_MS = 15_000;
// Model servers colour their output; the code block would print the escapes.
const ANSI_ESCAPE = new RegExp(
  `${String.fromCharCode(27)}\\[[0-9;?]*[A-Za-z]`,
  'g',
);

type LogResult = { lines: string[] } | { error: unknown };

interface DeploymentStartupLogTailProps {
  /** Session UUID. */
  sessionId: string;
  /** The session's access key, so a log of another user's session loads. */
  ownerAccessKey: string;
  /** A new session or replica status fetches the log again. */
  sessionStatus: string;
  replicaStatus: string;
  fetchKey: string;
}

/** The last lines of a session's container log, or why there are none. */
const DeploymentStartupLogTail: React.FC<DeploymentStartupLogTailProps> = ({
  sessionId,
  ownerAccessKey,
  sessionStatus,
  replicaStatus,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();
  const { getErrorMessage } = useErrorMessageResolver();

  const { data } = useSuspenseTanQuery<LogResult>({
    queryKey: [
      'deploymentStartupLogTail',
      sessionId,
      ownerAccessKey,
      sessionStatus,
      replicaStatus,
      fetchKey,
    ],
    // A session without a container, or one the user cannot read, answers
    // with an error the card explains instead of failing. Only the tail is cached.
    queryFn: () =>
      baiClient.get_logs(sessionId, ownerAccessKey, null, LOG_TIMEOUT_MS).then(
        (response: { result?: { logs?: string } }) => ({
          lines: (response?.result?.logs ?? '')
            .replace(ANSI_ESCAPE, '')
            .trimEnd()
            .split('\n')
            .slice(-LOG_TAIL_LINES)
            .map((line) => line.replace(/\r$/, '')),
        }),
        (error: unknown) => ({ error }),
      ),
  });

  if ('error' in data) {
    return (
      <Text color="secondary">
        {t('deployment.startupDiagnosis.LogUnavailable', {
          reason: getErrorMessage(data.error),
        })}
      </Text>
    );
  }

  if (data.lines.join('').trim() === '') {
    return (
      <Text color="secondary">
        {t('deployment.startupDiagnosis.NoLogRecorded')}
      </Text>
    );
  }
  return (
    <CodeBlock
      code={data.lines.join('\n')}
      language="plaintext"
      hasLanguageLabel={false}
      isWrapped
      size="sm"
      width="100%"
    />
  );
};

export default DeploymentStartupLogTail;
