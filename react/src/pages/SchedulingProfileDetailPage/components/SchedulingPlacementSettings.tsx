/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingPlacementSettingsFragment$key } from '../../../__generated__/SchedulingPlacementSettingsFragment.graphql';
import SchedulingValueList from './SchedulingValueList';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const SchedulingPlacementSettings: React.FC<{
  schedulingProfileFrgmt: SchedulingPlacementSettingsFragment$key;
}> = ({ schedulingProfileFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  const profile = useFragment(
    graphql`
      fragment SchedulingPlacementSettingsFragment on SchedulingProfile {
        agentSelector
        allowFractionalResourceFragmentation
      }
    `,
    schedulingProfileFrgmt,
  );

  return (
    <SchedulingValueList
      items={[
        {
          key: 'agentSelector',
          label: t('schedulingProfile.AgentSelector'),
          value: profile.agentSelector,
          description: t('schedulingProfile.AgentSelectorDesc'),
          isNotApplied: true,
        },
        {
          key: 'fractionalFragmentation',
          label: t('schedulingProfile.FractionalFragmentation'),
          value: profile.allowFractionalResourceFragmentation
            ? t('general.Enabled')
            : t('general.Disabled'),
          description: t('schedulingProfile.FractionalFragmentationDesc'),
          isNotApplied: true,
        },
      ]}
    />
  );
};

export default SchedulingPlacementSettings;
