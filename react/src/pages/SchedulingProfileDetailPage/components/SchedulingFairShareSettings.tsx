/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingFairShareSettingsFragment$key } from '../../../__generated__/SchedulingFairShareSettingsFragment.graphql';
import SchedulingValueList from './SchedulingValueList';
import { Banner } from '@lablup/ui-common/Banner';
import { Token } from '@lablup/ui-common/Token';
import { BAIFlex } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const SchedulingFairShareSettings: React.FC<{
  schedulingProfileFrgmt: SchedulingFairShareSettingsFragment$key;
}> = ({ schedulingProfileFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  const { fairShare } = useFragment(
    graphql`
      fragment SchedulingFairShareSettingsFragment on SchedulingProfile {
        fairShare {
          halfLifeDays
          lookbackDays
          defaultWeight
          resourceWeights {
            slotName
            weight
          }
        }
      }
    `,
    schedulingProfileFrgmt,
  );

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <Banner
        status="info"
        title={t('schedulingProfile.FairShareOrderingNotice')}
      />
      <SchedulingValueList
        items={[
          {
            key: 'halfLifeDays',
            label: t('fairShare.HalfLifeDays'),
            value: t('general.Days', { num: fairShare.halfLifeDays }),
            description: t('schedulingProfile.HalfLifeDaysDesc'),
          },
          {
            key: 'lookbackDays',
            label: t('fairShare.LookbackDays'),
            value: t('general.Days', { num: fairShare.lookbackDays }),
            description: t('fairShare.LookbackDaysDescription'),
          },
          {
            key: 'defaultWeight',
            label: t('fairShare.DefaultWeight'),
            value: fairShare.defaultWeight,
            description: t('fairShare.DefaultWeightDescription'),
          },
          {
            key: 'resourceWeights',
            label: t('fairShare.ResourceWeights'),
            value: _.isEmpty(fairShare.resourceWeights) ? (
              t('schedulingProfile.NotSet')
            ) : (
              <BAIFlex gap="xs" wrap="wrap">
                {_.map(fairShare.resourceWeights, ({ slotName, weight }) => (
                  <Token key={slotName} label={`${slotName}: ${weight}`} />
                ))}
              </BAIFlex>
            ),
            description: t('fairShare.ResourceWeightsDescription'),
          },
        ]}
      />
    </BAIFlex>
  );
};

export default SchedulingFairShareSettings;
