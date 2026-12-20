/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '../../../hooks';
import { useSuspenseTanQuery } from '../../../hooks/reactQueryAlias';
import { CodeBlock } from '@lablup/ui-common/CodeBlock';
import { Text } from '@lablup/ui-common/Text';
import { useErrorMessageResolver } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';

const LOG_TAIL_LINES = 20;
const LOG_TIMEOUT_MS = 15_000;
// Model servers colour their output; the code block would print the escapes.
const ANSI_ESCAPE = new RegExp(
  `${String.fromCharCode(27)}\\[[0-9;?]*[A-Za-z]`,
  'g',
);

type LogResult = { logs: string } | { error: unknown };

interface DeploymentStartupLogTailProps {
  /** Session UUID. */
  sessionId: string;
  fetchKey: string;
}

/** The last lines of a session's container log, or why there are none. */
const DeploymentStartupLogTail: React.FC<DeploymentStartupLogTailProps> = ({
  sessionId,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();
  const { getErrorMessage } = useErrorMessageResolver();

  const { data } = useSuspenseTanQuery<LogResult>({
    queryKey: ['deploymentStartupLogTail', sessionId, fetchKey],
    // A session without a container, or one the user cannot read, answers
    // with an error the card explains instead of failing.
    queryFn: () =>
      baiClient.get_logs(sessionId, null, null, LOG_TIMEOUT_MS).then(
        (response: { result?: { logs?: string } }) => ({
          logs: response?.result?.logs ?? '',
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

  const lines = data.logs.replace(ANSI_ESCAPE, '').trimEnd().split('\n');
  if (lines.join('').trim() === '') {
    return (
      <Text color="secondary">
        {t('deployment.startupDiagnosis.NoLogRecorded')}
      </Text>
    );
  }
  return (
    <CodeBlock
      code={lines
        .slice(-LOG_TAIL_LINES)
        .map((line) => line.replace(/\r$/, ''))
        .join('\n')}
      language="plaintext"
      hasLanguageLabel={false}
      isWrapped
      size="sm"
      width="100%"
    />
  );
};

export default DeploymentStartupLogTail;
