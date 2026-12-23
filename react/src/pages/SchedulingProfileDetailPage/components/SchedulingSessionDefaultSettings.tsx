/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingSessionDefaultSettingsFragment$key } from '../../../__generated__/SchedulingSessionDefaultSettingsFragment.graphql';
import { Form } from '../../../form-engine';
import { byteSizeToInput, inputToByteSize } from '../helper/byteSize';
import SchedulingProfileEditForm, {
  type SchedulingEditing,
  type SchedulingProfileInput,
} from './SchedulingProfileEditForm';
import SchedulingValueList from './SchedulingValueList';
import {
  BAIDynamicUnitInputNumber,
  BAINumberInput,
  BAISelect,
  BAISwitch,
  buildUpdateInput,
  convertToBinaryUnit,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const SchedulingSessionDefaultSettings: React.FC<{
  schedulingProfileFrgmt: SchedulingSessionDefaultSettingsFragment$key;
  /** Set while this category is being edited. */
  editing?: SchedulingEditing;
}> = ({ schedulingProfileFrgmt, editing }) => {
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

  const initialValues = {
    defaultTier: profile.defaultTier,
    defaultPriority: profile.defaultPriority,
    defaultIsPreemptible: profile.defaultIsPreemptible,
    defaultAgentSelectionPolicy: profile.defaultAgentSelectionPolicy,
    cudaShareUnitMemory: byteSizeToInput(profile.cudaShareUnitMemory),
  };
  const toInput = (
    base: typeof initialValues,
    values: typeof initialValues,
  ) => {
    const input = buildUpdateInput(
      _.omit(base, 'cudaShareUnitMemory'),
      _.omit(values, 'cudaShareUnitMemory'),
    ) as SchedulingProfileInput;
    if (values.cudaShareUnitMemory !== base.cudaShareUnitMemory) {
      // A `BigInt` goes as a string; the generated type says `number`.
      input.cudaShareUnitMemory = inputToByteSize(
        values.cudaShareUnitMemory,
      ) as unknown as number;
    }
    return input;
  };

  const list = (
    <SchedulingValueList
      items={[
        {
          key: 'defaultTier',
          label: t('schedulingProfile.DefaultTier'),
          value: editing ? (
            <Form.Item name="defaultTier" style={{ marginBottom: 0 }}>
              <BAINumberInput
                aria-label={t('schedulingProfile.DefaultTier')}
                min={0}
                max={100}
                isIntegerOnly
                hasClear={false}
              />
            </Form.Item>
          ) : (
            profile.defaultTier
          ),
          description: t('schedulingProfile.DefaultTierDesc'),
        },
        {
          key: 'defaultPriority',
          label: t('schedulingProfile.DefaultPriority'),
          value: editing ? (
            <Form.Item name="defaultPriority" style={{ marginBottom: 0 }}>
              <BAINumberInput
                aria-label={t('schedulingProfile.DefaultPriority')}
                // The column is a 32-bit integer.
                min={-2147483648}
                max={2147483647}
                isIntegerOnly
                hasClear={false}
              />
            </Form.Item>
          ) : (
            profile.defaultPriority
          ),
          description: t('schedulingProfile.DefaultPriorityDesc'),
          isNotApplied: true,
        },
        {
          key: 'defaultPreemptible',
          label: t('schedulingProfile.DefaultPreemptible'),
          value: editing ? (
            <Form.Item name="defaultIsPreemptible" style={{ marginBottom: 0 }}>
              <BAISwitch
                aria-label={t('schedulingProfile.DefaultPreemptible')}
              />
            </Form.Item>
          ) : profile.defaultIsPreemptible ? (
            t('general.Enabled')
          ) : (
            t('general.Disabled')
          ),
          description: t('schedulingProfile.DefaultPreemptibleDesc'),
          isNotApplied: true,
        },
        {
          key: 'defaultAgentPolicy',
          label: t('schedulingProfile.DefaultAgentPolicy'),
          value: editing ? (
            <Form.Item
              name="defaultAgentSelectionPolicy"
              style={{ marginBottom: 0 }}
            >
              <BAISelect
                showSearch={false}
                aria-label={t('schedulingProfile.DefaultAgentPolicy')}
                options={[
                  {
                    label: t('resourceGroup.AgentSelectionStrict'),
                    value: 'STRICT',
                  },
                  {
                    label: t('resourceGroup.AgentSelectionPreferred'),
                    value: 'PREFERRED',
                  },
                ]}
              />
            </Form.Item>
          ) : profile.defaultAgentSelectionPolicy === 'STRICT' ? (
            t('resourceGroup.AgentSelectionStrict')
          ) : (
            t('resourceGroup.AgentSelectionPreferred')
          ),
          description: t('schedulingProfile.DefaultAgentPolicyDesc'),
        },
        {
          key: 'cudaShareMemory',
          label: t('schedulingProfile.CudaShareMemory'),
          value: editing ? (
            <Form.Item
              name="cudaShareUnitMemory"
              style={{ marginBottom: 0 }}
              rules={[
                {
                  validator: (_rule, value: string | null | undefined) =>
                    Number(inputToByteSize(value)) >= 1
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error(
                            t('schedulingProfile.MemoryMustBePositive'),
                          ),
                        ),
                },
              ]}
            >
              <BAIDynamicUnitInputNumber
                label={t('schedulingProfile.CudaShareMemory')}
                isLabelHidden
              />
            </Form.Item>
          ) : (
            convertToBinaryUnit(String(profile.cudaShareUnitMemory), 'auto', 2)
              ?.displayValue
          ),
          description: t('schedulingProfile.CudaShareMemoryDesc'),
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
        [/defaultTier/, 'defaultTier'],
        [/defaultPriority/, 'defaultPriority'],
        [/cudaShareUnitMemory/, 'cudaShareUnitMemory'],
      ]}
    >
      {list}
    </SchedulingProfileEditForm>
  ) : (
    list
  );
};

export default SchedulingSessionDefaultSettings;
