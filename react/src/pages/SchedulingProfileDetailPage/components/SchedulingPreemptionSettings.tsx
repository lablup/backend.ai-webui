/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingPreemptionSettingsFragment$key } from '../../../__generated__/SchedulingPreemptionSettingsFragment.graphql';
import SchedulingValueList from './SchedulingValueList';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const ORDER_LABEL_KEYS: Record<string, string> = {
  OLDEST: 'schedulingProfile.OrderOldest',
  NEWEST: 'schedulingProfile.OrderNewest',
  FEWEST_SESSIONS: 'schedulingProfile.OrderFewestSessions',
  SMALLEST_RESOURCES: 'schedulingProfile.OrderSmallestResources',
};
const MODE_LABEL_KEYS: Record<string, string> = {
  TERMINATE: 'schedulingProfile.ModeTerminate',
  RESCHEDULE: 'schedulingProfile.ModeReschedule',
};
const VICTIM_SCOPE_LABEL_KEYS: Record<string, string> = {
  USER: 'schedulingProfile.ScopeUser',
  PROJECT: 'schedulingProfile.ScopeProject',
  DOMAIN: 'schedulingProfile.ScopeDomain',
  RESOURCE_GROUP: 'schedulingProfile.ScopeResourceGroup',
};

const SchedulingPreemptionSettings: React.FC<{
  schedulingProfileFrgmt: SchedulingPreemptionSettingsFragment$key;
}> = ({ schedulingProfileFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  const { preemption } = useFragment(
    graphql`
      fragment SchedulingPreemptionSettingsFragment on SchedulingProfile {
        preemption {
          enabled
          order
          mode
          minRuntimeSeconds
          victimScope
        }
      }
    `,
    schedulingProfileFrgmt,
  );

  return (
    <SchedulingValueList
      items={[
        {
          key: 'preemptionEnabled',
          label: t('schedulingProfile.PreemptionEnabled'),
          value: preemption.enabled
            ? t('general.Enabled')
            : t('general.Disabled'),
          description: t('schedulingProfile.PreemptionEnabledDesc'),
          isNotApplied: true,
        },
        {
          key: 'preemptionOrder',
          label: t('schedulingProfile.PreemptionOrder'),
          value: t(ORDER_LABEL_KEYS[preemption.order] ?? preemption.order),
          description: t('schedulingProfile.PreemptionOrderDesc'),
          isNotApplied: true,
        },
        {
          key: 'preemptionMode',
          label: t('schedulingProfile.PreemptionMode'),
          value: t(MODE_LABEL_KEYS[preemption.mode] ?? preemption.mode),
          description: t('schedulingProfile.PreemptionModeDesc'),
          isNotApplied: true,
        },
        {
          key: 'minRuntime',
          label: t('schedulingProfile.MinRuntime'),
          value: t('schedulingProfile.SecondsValue', {
            value: preemption.minRuntimeSeconds,
          }),
          description: t('schedulingProfile.MinRuntimeDesc'),
          isNotApplied: true,
        },
        {
          key: 'victimScope',
          label: t('schedulingProfile.VictimScope'),
          value: t(
            VICTIM_SCOPE_LABEL_KEYS[preemption.victimScope] ??
              preemption.victimScope,
          ),
          description: t('schedulingProfile.VictimScopeDesc'),
          isNotApplied: true,
        },
      ]}
    />
  );
};

export default SchedulingPreemptionSettings;
