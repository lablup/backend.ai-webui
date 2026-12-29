/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ModelDeploymentSummary_deployment$key } from '../../../__generated__/ModelDeploymentSummary_deployment.graphql';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import DeploymentEndpointCard from './DeploymentEndpointCard';
import ModelDeploymentModelMetadata from './ModelDeploymentModelMetadata';
import { BAICard, BAIFlex, BAISkeleton } from 'backend.ai-ui';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

/** The model and the endpoint of a model deployment. */
const ModelDeploymentSummary: React.FC<{
  deploymentFrgmt: ModelDeploymentSummary_deployment$key;
  fetchKey: string;
}> = ({ deploymentFrgmt, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  const deployment = useFragment(
    graphql`
      fragment ModelDeploymentSummary_deployment on Deployment {
        entityId
        targetRevisionId
        ...DeploymentEndpointCard_deployment
      }
    `,
    deploymentFrgmt,
  );

  return (
    <BAIFlex direction="row" wrap="wrap" gap="md" align="stretch">
      <BAICard
        title={t('deployment.Model')}
        style={{ flex: '1 1 360px', minWidth: 0 }}
      >
        <BAIErrorBoundary resetKeys={[fetchKey]}>
          <Suspense fallback={<BAISkeleton rows={3} />}>
            <ModelDeploymentModelMetadata
              deploymentId={deployment.entityId}
              targetRevisionId={deployment.targetRevisionId}
              fetchKey={fetchKey}
            />
          </Suspense>
        </BAIErrorBoundary>
      </BAICard>
      <DeploymentEndpointCard
        deploymentFrgmt={deployment}
        title={t('deployment.Endpoint')}
      />
    </BAIFlex>
  );
};

export default ModelDeploymentSummary;
