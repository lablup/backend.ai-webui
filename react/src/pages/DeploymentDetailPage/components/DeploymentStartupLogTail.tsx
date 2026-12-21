/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '../../../hooks';
import { startupLogTailQueryOptions } from '../hooks/startupLogTailQuery';
import { CodeBlock } from '@lablup/ui-common/CodeBlock';
import { Text } from '@lablup/ui-common/Text';
import { useErrorMessageResolver, useSuspenseTanQuery } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface DeploymentStartupLogTailProps {
  /** Session UUID. */
  sessionId: string;
  /** The session's access key, so a log of another user's session loads. */
  ownerAccessKey: string;
  fetchKey: string;
}

/** The last lines of a session's container log, or why there are none. */
const DeploymentStartupLogTail: React.FC<DeploymentStartupLogTailProps> = ({
  sessionId,
  ownerAccessKey,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();
  const { getErrorMessage } = useErrorMessageResolver();

  const { data } = useSuspenseTanQuery(
    startupLogTailQueryOptions(baiClient, {
      sessionId,
      ownerAccessKey,
      fetchKey,
    }),
  );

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
