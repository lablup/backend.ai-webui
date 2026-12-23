/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingDeploymentDefaultSettingsFragment$key } from '../../../__generated__/SchedulingDeploymentDefaultSettingsFragment.graphql';
import SchedulingValueList from './SchedulingValueList';
import { Token } from '@lablup/ui-common/Token';
import { BAIFlex } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const SchedulingDeploymentDefaultSettings: React.FC<{
  schedulingProfileFrgmt: SchedulingDeploymentDefaultSettingsFragment$key;
}> = ({ schedulingProfileFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  const { deployment } = useFragment(
    graphql`
      fragment SchedulingDeploymentDefaultSettingsFragment on SchedulingProfile {
        deployment {
          defaultAgentSelectionPolicy
          defaultDeployingTimeoutSeconds
          routeCleanupTargetStatuses
        }
      }
    `,
    schedulingProfileFrgmt,
  );

  return (
    <SchedulingValueList
      items={[
        {
          key: 'deploymentAgentPolicy',
          label: t('schedulingProfile.DefaultAgentPolicy'),
          value:
            deployment.defaultAgentSelectionPolicy === 'STRICT'
              ? t('resourceGroup.AgentSelectionStrict')
              : t('resourceGroup.AgentSelectionPreferred'),
          description: t('schedulingProfile.DeploymentAgentPolicyDesc'),
          isNotApplied: true,
        },
        {
          key: 'deployingTimeout',
          label: t('schedulingProfile.DeployingTimeout'),
          value: t('schedulingProfile.SecondsValue', {
            value: deployment.defaultDeployingTimeoutSeconds,
          }),
          description: t('schedulingProfile.DeployingTimeoutDesc'),
          isNotApplied: true,
        },
        {
          key: 'routeCleanup',
          label: t('schedulingProfile.RouteCleanup'),
          value: _.isEmpty(deployment.routeCleanupTargetStatuses) ? (
            t('general.None')
          ) : (
            <BAIFlex gap="xs" wrap="wrap">
              {_.map(deployment.routeCleanupTargetStatuses, (status) => (
                <Token key={status} label={status} />
              ))}
            </BAIFlex>
          ),
          description: t('schedulingProfile.RouteCleanupDesc'),
          isNotApplied: true,
        },
      ]}
    />
  );
};

export default SchedulingDeploymentDefaultSettings;
