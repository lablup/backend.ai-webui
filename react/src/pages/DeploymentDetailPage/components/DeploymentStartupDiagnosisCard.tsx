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
import React, { Suspense, useTransition } from 'react';
import { useTranslation } from 'react-i18next';

interface DeploymentStartupDiagnosisCardProps extends Omit<
  DeploymentStartupDiagnosisProps,
  'fetchKey'
> {
  cardRef?: React.RefObject<HTMLDivElement | null>;
}

const DeploymentStartupDiagnosisCard: React.FC<
  DeploymentStartupDiagnosisCardProps
> = ({ cardRef, ...diagnosisProps }) => {
  'use memo';
  const { t } = useTranslation();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const [isPendingRefetch, startRefetchTransition] = useTransition();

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
          loading={isPendingRefetch}
          value={fetchKey}
          onChange={(key) => {
            startRefetchTransition(() => updateFetchKey(key));
          }}
        />
      }
    >
      <BAIErrorBoundary>
        <Suspense fallback={<BAISkeleton />}>
          <DeploymentStartupDiagnosis {...diagnosisProps} fetchKey={fetchKey} />
        </Suspense>
      </BAIErrorBoundary>
    </BAICard>
  );
};

export default DeploymentStartupDiagnosisCard;
