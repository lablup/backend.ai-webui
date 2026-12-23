/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingFairShareSettingsFragment$key } from '../../../__generated__/SchedulingFairShareSettingsFragment.graphql';
import { Form } from '../../../form-engine';
import SchedulingFairShareWeightFields from './SchedulingFairShareWeightFields';
import SchedulingProfileEditForm, {
  type SchedulingEditing,
} from './SchedulingProfileEditForm';
import SchedulingValueList from './SchedulingValueList';
import { Banner } from '@lablup/ui-common/Banner';
import { Token } from '@lablup/ui-common/Token';
import { BAIFlex, BAINumberInput, buildUpdateInput } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

type FormValues = {
  halfLifeDays: number;
  lookbackDays: number;
  defaultWeight: number;
  resourceWeights: Record<string, number | null | undefined>;
};

const toWeightList = (weights: FormValues['resourceWeights']) =>
  _.sortBy(
    _.map(_.pickBy(weights, _.isNumber), (weight, slotName) => ({
      slotName,
      weight: String(weight),
    })),
    'slotName',
  );

const SchedulingFairShareSettings: React.FC<{
  schedulingProfileFrgmt: SchedulingFairShareSettingsFragment$key;
  /** Set while this category is being edited. */
  editing?: SchedulingEditing;
}> = ({ schedulingProfileFrgmt, editing }) => {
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

  const initialValues: FormValues = {
    halfLifeDays: fairShare.halfLifeDays,
    lookbackDays: fairShare.lookbackDays,
    defaultWeight: Number(fairShare.defaultWeight),
    resourceWeights: _.fromPairs(
      _.map(fairShare.resourceWeights, ({ slotName, weight }) => [
        slotName,
        Number(weight),
      ]),
    ),
  };
  const toInput = (base: FormValues, values: FormValues) => {
    const changed = buildUpdateInput(
      _.omit(base, 'resourceWeights'),
      _.omit(values, 'resourceWeights'),
    );
    return _.isEmpty(changed)
      ? {}
      : {
          fairShare: {
            ...changed,
            ...(_.isNumber(changed.defaultWeight)
              ? { defaultWeight: String(changed.defaultWeight) }
              : {}),
          } as { defaultWeight?: string },
        };
  };
  const toWeights = (base: FormValues, values: FormValues) => {
    const next = toWeightList(values.resourceWeights);
    return _.isEqual(next, toWeightList(base.resourceWeights)) ? null : next;
  };

  const list = (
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
            value: editing ? (
              <Form.Item name="halfLifeDays" style={{ marginBottom: 0 }}>
                <BAINumberInput
                  aria-label={t('fairShare.HalfLifeDays')}
                  units={t('fairShare.Days')}
                  min={1}
                  max={2147483647}
                  isIntegerOnly
                  hasClear={false}
                />
              </Form.Item>
            ) : (
              t('general.Days', { num: fairShare.halfLifeDays })
            ),
            description: t('schedulingProfile.HalfLifeDaysDesc'),
          },
          {
            key: 'lookbackDays',
            label: t('fairShare.LookbackDays'),
            value: editing ? (
              <Form.Item name="lookbackDays" style={{ marginBottom: 0 }}>
                <BAINumberInput
                  aria-label={t('fairShare.LookbackDays')}
                  units={t('fairShare.Days')}
                  min={1}
                  max={2147483647}
                  isIntegerOnly
                  hasClear={false}
                />
              </Form.Item>
            ) : (
              t('general.Days', { num: fairShare.lookbackDays })
            ),
            description: t('fairShare.LookbackDaysDescription'),
          },
          {
            key: 'defaultWeight',
            label: t('fairShare.DefaultWeight'),
            value: editing ? (
              <Form.Item
                name="defaultWeight"
                style={{ marginBottom: 0 }}
                rules={[
                  {
                    validator: (_rule, value: number) =>
                      value > 0 && value < 1e6 && _.round(value, 4) === value
                        ? Promise.resolve()
                        : Promise.reject(
                            new Error(t('schedulingProfile.WeightRange')),
                          ),
                  },
                ]}
              >
                <BAINumberInput
                  aria-label={t('fairShare.DefaultWeight')}
                  min={0}
                  step={0.1}
                  hasClear={false}
                />
              </Form.Item>
            ) : (
              fairShare.defaultWeight
            ),
            description: t('fairShare.DefaultWeightDescription'),
          },
          {
            key: 'resourceWeights',
            label: t('fairShare.ResourceWeights'),
            value: editing ? (
              <SchedulingFairShareWeightFields
                storedSlotNames={_.map(fairShare.resourceWeights, 'slotName')}
              />
            ) : _.isEmpty(fairShare.resourceWeights) ? (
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

  return editing ? (
    <SchedulingProfileEditForm
      {...editing}
      initialValues={initialValues}
      toInput={toInput}
      toWeights={toWeights}
      serverErrorFields={[
        [/halfLifeDays/, 'halfLifeDays'],
        [/lookbackDays/, 'lookbackDays'],
        [/defaultWeight/, 'defaultWeight'],
        ..._.map(
          _.uniq([
            ..._.map(fairShare.resourceWeights, 'slotName'),
            'cpu',
            'mem',
          ]),
          (slotName): [RegExp, string[]] => [
            new RegExp(`slot "${_.escapeRegExp(slotName)}"`),
            ['resourceWeights', slotName],
          ],
        ),
      ]}
    >
      {list}
    </SchedulingProfileEditForm>
  ) : (
    list
  );
};

export default SchedulingFairShareSettings;
