/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentEndpointCard_deployment$key } from '../../../__generated__/DeploymentEndpointCard_deployment.graphql';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIBooleanToken,
  BAICard,
  BAIMetadataList,
  BAIText,
} from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface DeploymentEndpointCardProps {
  deploymentFrgmt: DeploymentEndpointCard_deployment$key;
  title: string;
  /** Rows of the deployment kind, after the address. */
  children?: React.ReactNode;
}

/** The address, visibility and access tokens both deployment kinds show. */
const DeploymentEndpointCard: React.FC<DeploymentEndpointCardProps> = ({
  deploymentFrgmt,
  title,
  children,
}) => {
  'use memo';
  const { t } = useTranslation();
  const deployment = useFragment(
    graphql`
      fragment DeploymentEndpointCard_deployment on Deployment {
        url
        openToPublic
        accessTokens {
          totalCount
        }
      }
    `,
    deploymentFrgmt,
  );
  const fallback = <Text color="secondary">-</Text>;

  return (
    <BAICard title={title} style={{ flex: '1 1 360px', minWidth: 0 }}>
      <BAIMetadataList columns={1}>
        <MetadataListItem label={t('deployment.EndpointUrl')}>
          {deployment.url ? (
            <BAIText copyable>{deployment.url}</BAIText>
          ) : (
            fallback
          )}
        </MetadataListItem>
        {children}
        <MetadataListItem label={t('deployment.Visibility')}>
          <BAIBooleanToken
            value={deployment.openToPublic}
            trueLabel={t('deployment.Public')}
            falseLabel={t('deployment.Private')}
            fallback={fallback}
          />
        </MetadataListItem>
        <MetadataListItem label={t('deployment.AccessTokens')}>
          {deployment.accessTokens.totalCount}
        </MetadataListItem>
      </BAIMetadataList>
    </BAICard>
  );
};

export default DeploymentEndpointCard;
