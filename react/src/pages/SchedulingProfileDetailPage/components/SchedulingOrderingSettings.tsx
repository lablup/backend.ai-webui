/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingOrderingSettingsFragment$key } from '../../../__generated__/SchedulingOrderingSettingsFragment.graphql';
import { Form } from '../../../form-engine';
import {
  type HandlerOptionsFormValue,
  toHandlerOptions,
  toHandlerOptionsFormValue,
} from '../helper/handlerOptions';
import SchedulingHandlerOptionsFields from './SchedulingHandlerOptionsFields';
import SchedulingKindFormItem from './SchedulingKindFormItem';
import SchedulingProfileEditForm, {
  type SchedulingEditing,
  type SchedulingProfileInput,
} from './SchedulingProfileEditForm';
import SchedulingValueList from './SchedulingValueList';
import { CodeBlock } from '@lablup/ui-common/CodeBlock';
import { BAINumberInput, BAISkeleton, buildUpdateInput } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const RETRIES_KEY = 'num_retries_to_skip';

type FormValues = {
  scheduler: string;
  numRetriesToSkip: number | null;
  pendingTimeoutSeconds: number;
  handlerOptions: HandlerOptionsFormValue;
};

const SchedulingOrderingSettings: React.FC<{
  schedulingProfileFrgmt: SchedulingOrderingSettingsFragment$key;
  /** Set while this category is being edited. */
  editing?: SchedulingEditing;
}> = ({ schedulingProfileFrgmt, editing }) => {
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

  const settings = (profile.schedulerSettings ?? {}) as Record<string, unknown>;
  const retries = settings[RETRIES_KEY];
  const initialValues: FormValues = {
    scheduler: profile.scheduler,
    numRetriesToSkip: _.isNumber(retries) ? retries : null,
    pendingTimeoutSeconds: profile.pendingTimeoutSeconds,
    handlerOptions: toHandlerOptionsFormValue(profile.handlerOptions),
  };
  const toInput = (base: FormValues, values: FormValues) => {
    const input: SchedulingProfileInput = buildUpdateInput(
      _.pick(base, 'scheduler', 'pendingTimeoutSeconds'),
      _.pick(values, 'scheduler', 'pendingTimeoutSeconds'),
    );
    // Both settings are replaced as a whole: keep what the form does not edit.
    const numRetriesToSkip = values.numRetriesToSkip ?? null;
    if (numRetriesToSkip !== base.numRetriesToSkip) {
      input.schedulerSettings = {
        ..._.omit(settings, RETRIES_KEY),
        ...(numRetriesToSkip === null
          ? {}
          : { [RETRIES_KEY]: numRetriesToSkip }),
      };
    }
    if (!_.isEqual(values.handlerOptions, base.handlerOptions)) {
      const next = toHandlerOptions(
        profile.handlerOptions,
        base.handlerOptions,
        values.handlerOptions,
      );
      if (!_.isEqual(next, profile.handlerOptions)) input.handlerOptions = next;
    }
    return input;
  };

  const list = (
    <SchedulingValueList
      items={[
        {
          key: 'scheduler',
          label: t('schedulingProfile.Scheduler'),
          value: editing ? (
            <Suspense fallback={<BAISkeleton />}>
              <SchedulingKindFormItem
                kind="scheduler"
                name="scheduler"
                label={t('schedulingProfile.Scheduler')}
                currentValue={profile.scheduler}
              />
            </Suspense>
          ) : (
            _.toUpper(profile.scheduler)
          ),
          description: t('schedulingProfile.SchedulerDesc'),
          isNotApplied: true,
        },
        {
          key: 'retryCount',
          label: t('schedulingProfile.RetryCount'),
          value: editing ? (
            <Form.Item name="numRetriesToSkip" style={{ marginBottom: 0 }}>
              <BAINumberInput
                aria-label={t('schedulingProfile.RetryCount')}
                placeholder={t('schedulingProfile.NotSet')}
                min={0}
                isIntegerOnly
                hasClear
              />
            </Form.Item>
          ) : (
            ((retries as number | undefined) ?? t('schedulingProfile.NotSet'))
          ),
          description: t('schedulingProfile.RetryCountDesc'),
          isNotApplied: true,
        },
        {
          key: 'pendingTimeout',
          label: t('schedulingProfile.PendingTimeout'),
          value: editing ? (
            <Form.Item
              name="pendingTimeoutSeconds"
              style={{ marginBottom: 0 }}
              extra={t('schedulingProfile.ZeroIsNoLimit')}
            >
              <BAINumberInput
                aria-label={t('schedulingProfile.PendingTimeout')}
                units={t('schedulingProfile.Seconds')}
                min={0}
                hasClear={false}
              />
            </Form.Item>
          ) : profile.pendingTimeoutSeconds ? (
            t('schedulingProfile.SecondsValue', {
              value: profile.pendingTimeoutSeconds,
            })
          ) : (
            t('schedulingProfile.NoLimit')
          ),
          description: t('schedulingProfile.PendingTimeoutDesc'),
          isNotApplied: true,
        },
        {
          key: 'handlerOptions',
          label: t('schedulingProfile.HandlerOptions'),
          value: editing ? (
            <SchedulingHandlerOptionsFields />
          ) : _.isEmpty(profile.handlerOptions) ? (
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

  return editing ? (
    <SchedulingProfileEditForm
      {...editing}
      initialValues={initialValues}
      toInput={toInput}
      serverErrorFields={[
        [/num_retries_to_skip/, 'numRetriesToSkip'],
        [/pendingTimeoutSeconds/, 'pendingTimeoutSeconds'],
        [/scheduler (entity extension|kind)|registered scheduler/, 'scheduler'],
      ]}
    >
      {list}
    </SchedulingProfileEditForm>
  ) : (
    list
  );
};

export default SchedulingOrderingSettings;
