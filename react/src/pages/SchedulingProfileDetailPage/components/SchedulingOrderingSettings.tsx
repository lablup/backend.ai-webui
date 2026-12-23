/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingOrderingSettingsFragment$key } from '../../../__generated__/SchedulingOrderingSettingsFragment.graphql';
import SchedulingValueList from './SchedulingValueList';
import { CodeBlock } from '@lablup/ui-common/CodeBlock';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const SchedulingOrderingSettings: React.FC<{
  schedulingProfileFrgmt: SchedulingOrderingSettingsFragment$key;
}> = ({ schedulingProfileFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  const profile = useFragment(
    graphql`
      fragment SchedulingOrderingSettingsFragment on SchedulingProfile {
        scheduler
        schedulerSettings
        pendingTimeoutSeconds
        handlerOptions
      }
    `,
    schedulingProfileFrgmt,
  );

  return (
    <SchedulingValueList
      items={[
        {
          key: 'scheduler',
          label: t('schedulingProfile.Scheduler'),
          value: _.toUpper(profile.scheduler),
          description: t('schedulingProfile.SchedulerDesc'),
          isNotApplied: true,
        },
        {
          key: 'retryCount',
          label: t('schedulingProfile.RetryCount'),
          value:
            (profile.schedulerSettings as { num_retries_to_skip?: number })
              ?.num_retries_to_skip ?? t('schedulingProfile.NotSet'),
          description: t('schedulingProfile.RetryCountDesc'),
          isNotApplied: true,
        },
        {
          key: 'pendingTimeout',
          label: t('schedulingProfile.PendingTimeout'),
          value: profile.pendingTimeoutSeconds
            ? t('schedulingProfile.SecondsValue', {
                value: profile.pendingTimeoutSeconds,
              })
            : t('schedulingProfile.NoLimit'),
          description: t('schedulingProfile.PendingTimeoutDesc'),
          isNotApplied: true,
        },
        {
          key: 'handlerOptions',
          label: t('schedulingProfile.HandlerOptions'),
          value: _.isEmpty(profile.handlerOptions) ? (
            t('schedulingProfile.NotSet')
          ) : (
            <CodeBlock
              language="json"
              code={JSON.stringify(profile.handlerOptions, null, 2)}
            />
          ),
          description: t('schedulingProfile.HandlerOptionsDesc'),
          isNotApplied: true,
        },
      ]}
    />
  );
};

export default SchedulingOrderingSettings;
