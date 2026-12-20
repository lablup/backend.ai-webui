/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import DeploymentStartupDiagnosis, {
  type DeploymentStartupDiagnosisProps,
} from './DeploymentStartupDiagnosis';
import { Heading } from '@lablup/ui-common/Heading';
import {
  BAICard,
  BAIFlex,
  BAIQuestionIconWithTooltip,
  BAISkeleton,
  useFetchKey,
} from 'backend.ai-ui';
import React, { Suspense, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';

interface DeploymentStartupDiagnosisCardProps extends Omit<
  DeploymentStartupDiagnosisProps,
  'fetchKey' | 'logFetchKey'
> {
  cardRef?: React.RefObject<HTMLDivElement | null>;
}

const DeploymentStartupDiagnosisCard: React.FC<
  DeploymentStartupDiagnosisCardProps
> = ({ cardRef, revision, ...diagnosisProps }) => {
  'use memo';
  const { t } = useTranslation();
  const [fetchKey, updateFetchKey] = useFetchKey();
  // The log comes whole from the manager, so a timer tick does not fetch it.
  const [logFetchKey, updateLogFetchKey] = useFetchKey();
  // A refresh tick or a revision the page poll moved keeps the last diagnosis
  // on screen until the new one is ready, instead of showing the skeleton.
  const deferredFetchKey = useDeferredValue(fetchKey);
  const deferredLogFetchKey = useDeferredValue(logFetchKey);
  const deferredRevision = useDeferredValue(revision);

  return (
    <BAICard
      ref={cardRef}
      title={
        <BAIFlex gap="xs" align="center">
          <Heading level={5}>{t('deployment.startupDiagnosis.Title')}</Heading>
          <BAIQuestionIconWithTooltip
            title={t('deployment.startupDiagnosis.Description')}
          />
        </BAIFlex>
      }
      extra={
        <AutoUpdateFetchKeyButton
          settingId="deployment-startup-diagnosis"
          defaultAutoUpdateDelay={10_000}
          loading={
            deferredFetchKey !== fetchKey || deferredLogFetchKey !== logFetchKey
          }
          value={fetchKey}
          onChange={(key, { isAuto }) => {
            updateFetchKey(key);
            if (!isAuto) updateLogFetchKey(key);
          }}
        />
      }
    >
      <BAIErrorBoundary>
        <Suspense fallback={<BAISkeleton />}>
          <DeploymentStartupDiagnosis
            {...diagnosisProps}
            revision={deferredRevision}
            fetchKey={deferredFetchKey}
            logFetchKey={deferredLogFetchKey}
          />
        </Suspense>
      </BAIErrorBoundary>
    </BAICard>
  );
};

export default DeploymentStartupDiagnosisCard;
