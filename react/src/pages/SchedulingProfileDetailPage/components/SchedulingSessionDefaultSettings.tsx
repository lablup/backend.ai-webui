/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingSessionDefaultSettingsFragment$key } from '../../../__generated__/SchedulingSessionDefaultSettingsFragment.graphql';
import SchedulingValueList from './SchedulingValueList';
import { convertToBinaryUnit } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const SchedulingSessionDefaultSettings: React.FC<{
  schedulingProfileFrgmt: SchedulingSessionDefaultSettingsFragment$key;
}> = ({ schedulingProfileFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  const profile = useFragment(
    graphql`
      fragment SchedulingSessionDefaultSettingsFragment on SchedulingProfile {
        defaultTier
        defaultPriority
        defaultIsPreemptible
        defaultAgentSelectionPolicy
        cudaShareUnitMemory
      }
    `,
    schedulingProfileFrgmt,
  );

  return (
    <SchedulingValueList
      items={[
        {
          key: 'defaultTier',
          label: t('schedulingProfile.DefaultTier'),
          value: profile.defaultTier,
          description: t('schedulingProfile.DefaultTierDesc'),
        },
        {
          key: 'defaultPriority',
          label: t('schedulingProfile.DefaultPriority'),
          value: profile.defaultPriority,
          description: t('schedulingProfile.DefaultPriorityDesc'),
          isNotApplied: true,
        },
        {
          key: 'defaultPreemptible',
          label: t('schedulingProfile.DefaultPreemptible'),
          value: profile.defaultIsPreemptible
            ? t('general.Enabled')
            : t('general.Disabled'),
          description: t('schedulingProfile.DefaultPreemptibleDesc'),
          isNotApplied: true,
        },
        {
          key: 'defaultAgentPolicy',
          label: t('schedulingProfile.DefaultAgentPolicy'),
          value:
            profile.defaultAgentSelectionPolicy === 'STRICT'
              ? t('resourceGroup.AgentSelectionStrict')
              : t('resourceGroup.AgentSelectionPreferred'),
          description: t('schedulingProfile.DefaultAgentPolicyDesc'),
        },
        {
          key: 'cudaShareMemory',
          label: t('schedulingProfile.CudaShareMemory'),
          value: convertToBinaryUnit(
            String(profile.cudaShareUnitMemory),
            'auto',
            2,
          )?.displayValue,
          description: t('schedulingProfile.CudaShareMemoryDesc'),
        },
      ]}
    />
  );
};

export default SchedulingSessionDefaultSettings;
