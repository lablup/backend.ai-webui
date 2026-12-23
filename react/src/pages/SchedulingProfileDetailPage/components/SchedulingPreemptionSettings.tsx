/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingPreemptionSettingsFragment$key } from '../../../__generated__/SchedulingPreemptionSettingsFragment.graphql';
import { Form } from '../../../form-engine';
import SchedulingProfileEditForm, {
  type SchedulingEditing,
} from './SchedulingProfileEditForm';
import SchedulingValueList from './SchedulingValueList';
import {
  BAINumberInput,
  BAISelect,
  BAISwitch,
  buildUpdateInput,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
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
  /** Set while this category is being edited. */
  editing?: SchedulingEditing;
}> = ({ schedulingProfileFrgmt, editing }) => {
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

  const initialValues = { ...preemption };
  const toInput = (
    base: typeof initialValues,
    values: typeof initialValues,
  ) => {
    const changed = buildUpdateInput(base, values);
    return _.isEmpty(changed) ? {} : { preemption: changed };
  };
  const optionsOf = (labelKeys: Record<string, string>) =>
    _.map(labelKeys, (labelKey, value) => ({ label: t(labelKey), value }));

  const list = (
    <SchedulingValueList
      items={[
        {
          key: 'preemptionEnabled',
          label: t('schedulingProfile.PreemptionEnabled'),
          value: editing ? (
            <Form.Item name="enabled" style={{ marginBottom: 0 }}>
              <BAISwitch
                aria-label={t('schedulingProfile.PreemptionEnabled')}
              />
            </Form.Item>
          ) : preemption.enabled ? (
            t('general.Enabled')
          ) : (
            t('general.Disabled')
          ),
          description: t('schedulingProfile.PreemptionEnabledDesc'),
          isNotApplied: true,
        },
        {
          key: 'preemptionOrder',
          label: t('schedulingProfile.PreemptionOrder'),
          value: editing ? (
            <Form.Item name="order" style={{ marginBottom: 0 }}>
              <BAISelect
                showSearch={false}
                aria-label={t('schedulingProfile.PreemptionOrder')}
                options={optionsOf(ORDER_LABEL_KEYS)}
              />
            </Form.Item>
          ) : (
            t(ORDER_LABEL_KEYS[preemption.order] ?? preemption.order)
          ),
          description: t('schedulingProfile.PreemptionOrderDesc'),
          isNotApplied: true,
        },
        {
          key: 'preemptionMode',
          label: t('schedulingProfile.PreemptionMode'),
          value: editing ? (
            <Form.Item name="mode" style={{ marginBottom: 0 }}>
              <BAISelect
                showSearch={false}
                aria-label={t('schedulingProfile.PreemptionMode')}
                options={optionsOf(MODE_LABEL_KEYS)}
              />
            </Form.Item>
          ) : (
            t(MODE_LABEL_KEYS[preemption.mode] ?? preemption.mode)
          ),
          description: t('schedulingProfile.PreemptionModeDesc'),
          isNotApplied: true,
        },
        {
          key: 'minRuntime',
          label: t('schedulingProfile.MinRuntime'),
          value: editing ? (
            <Form.Item name="minRuntimeSeconds" style={{ marginBottom: 0 }}>
              <BAINumberInput
                aria-label={t('schedulingProfile.MinRuntime')}
                units={t('schedulingProfile.Seconds')}
                min={0}
                hasClear={false}
              />
            </Form.Item>
          ) : (
            t('schedulingProfile.SecondsValue', {
              value: preemption.minRuntimeSeconds,
            })
          ),
          description: t('schedulingProfile.MinRuntimeDesc'),
          isNotApplied: true,
        },
        {
          key: 'victimScope',
          label: t('schedulingProfile.VictimScope'),
          value: editing ? (
            <Form.Item name="victimScope" style={{ marginBottom: 0 }}>
              <BAISelect
                showSearch={false}
                aria-label={t('schedulingProfile.VictimScope')}
                options={optionsOf(VICTIM_SCOPE_LABEL_KEYS)}
              />
            </Form.Item>
          ) : (
            t(
              VICTIM_SCOPE_LABEL_KEYS[preemption.victimScope] ??
                preemption.victimScope,
            )
          ),
          description: t('schedulingProfile.VictimScopeDesc'),
          isNotApplied: true,
        },
      ]}
    />
  );

  return editing ? (
    <SchedulingProfileEditForm
      {...editing}
      initialValues={initialValues}
      toInput={toInput}
      serverErrorFields={[
        [/preemption order/, 'order'],
        [/preemption mode/, 'mode'],
        [/victim scope/, 'victimScope'],
        [/minRuntimeSeconds/, 'minRuntimeSeconds'],
      ]}
    >
      {list}
    </SchedulingProfileEditForm>
  ) : (
    list
  );
};

export default SchedulingPreemptionSettings;
