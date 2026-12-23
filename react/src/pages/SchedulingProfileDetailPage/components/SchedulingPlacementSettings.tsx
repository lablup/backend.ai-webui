/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingPlacementSettingsFragment$key } from '../../../__generated__/SchedulingPlacementSettingsFragment.graphql';
import { Form } from '../../../form-engine';
import SchedulingKindFormItem from './SchedulingKindFormItem';
import SchedulingProfileEditForm, {
  type SchedulingEditing,
} from './SchedulingProfileEditForm';
import SchedulingValueList from './SchedulingValueList';
import { BAISkeleton, BAISwitch, buildUpdateInput } from 'backend.ai-ui';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const SchedulingPlacementSettings: React.FC<{
  schedulingProfileFrgmt: SchedulingPlacementSettingsFragment$key;
  /** Set while this category is being edited. */
  editing?: SchedulingEditing;
}> = ({ schedulingProfileFrgmt, editing }) => {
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

  const initialValues = {
    agentSelector: profile.agentSelector,
    allowFractionalResourceFragmentation:
      profile.allowFractionalResourceFragmentation,
  };
  const toInput = (base: typeof initialValues, values: typeof initialValues) =>
    buildUpdateInput(base, values);

  const list = (
    <SchedulingValueList
      items={[
        {
          key: 'agentSelector',
          label: t('schedulingProfile.AgentSelector'),
          value: editing ? (
            <Suspense fallback={<BAISkeleton />}>
              <SchedulingKindFormItem
                kind="agentSelector"
                name="agentSelector"
                label={t('schedulingProfile.AgentSelector')}
                currentValue={profile.agentSelector}
              />
            </Suspense>
          ) : (
            profile.agentSelector
          ),
          description: t('schedulingProfile.AgentSelectorDesc'),
          isNotApplied: true,
        },
        {
          key: 'fractionalFragmentation',
          label: t('schedulingProfile.FractionalFragmentation'),
          value: editing ? (
            <Form.Item
              name="allowFractionalResourceFragmentation"
              style={{ marginBottom: 0 }}
            >
              <BAISwitch
                aria-label={t('schedulingProfile.FractionalFragmentation')}
              />
            </Form.Item>
          ) : profile.allowFractionalResourceFragmentation ? (
            t('general.Enabled')
          ) : (
            t('general.Disabled')
          ),
          description: t('schedulingProfile.FractionalFragmentationDesc'),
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
      serverErrorFields={[[/agent[ _]selector/i, 'agentSelector']]}
    >
      {list}
    </SchedulingProfileEditForm>
  ) : (
    list
  );
};

export default SchedulingPlacementSettings;
