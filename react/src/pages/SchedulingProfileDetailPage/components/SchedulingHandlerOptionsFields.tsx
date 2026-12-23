/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Form } from '../../../form-engine';
import { HANDLER_STEPS } from '../helper/handlerOptions';
import { Grid } from '@lablup/ui-common/Grid';
import { BAIFlex, BAINumberInput, BAIText } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';

const STEP_LABEL_KEYS = {
  default: 'schedulingProfile.StepDefault',
  schedule: 'schedulingProfile.StepSchedule',
  prepare: 'schedulingProfile.StepPrepare',
  create: 'schedulingProfile.StepCreate',
  terminate: 'schedulingProfile.StepTerminate',
} as const;

const SchedulingHandlerOptionsFields: React.FC = () => {
  'use memo';
  const { t } = useTranslation();

  return (
    <Grid columns={3} columnGap={3} rowGap={2} align="center" width="100%">
      <BAIText type="secondary">{t('schedulingProfile.Step')}</BAIText>
      <BAIText type="secondary">
        {t('schedulingProfile.TimeoutSeconds')}
      </BAIText>
      <BAIText type="secondary">{t('schedulingProfile.Retries')}</BAIText>
      {HANDLER_STEPS.map((step) => (
        <React.Fragment key={step}>
          <BAIFlex>{t(STEP_LABEL_KEYS[step])}</BAIFlex>
          <Form.Item
            name={['handlerOptions', step, 'timeout']}
            style={{ marginBottom: 0, minWidth: 0 }}
          >
            <BAINumberInput
              width="100%"
              aria-label={`${t(STEP_LABEL_KEYS[step])} ${t('schedulingProfile.TimeoutSeconds')}`}
              placeholder={t('schedulingProfile.NotSet')}
              min={0}
              hasClear
            />
          </Form.Item>
          <Form.Item
            name={['handlerOptions', step, 'maxRetryCount']}
            style={{ marginBottom: 0, minWidth: 0 }}
          >
            <BAINumberInput
              width="100%"
              aria-label={`${t(STEP_LABEL_KEYS[step])} ${t('schedulingProfile.Retries')}`}
              placeholder={t('schedulingProfile.NotSet')}
              min={0}
              isIntegerOnly
              hasClear
            />
          </Form.Item>
        </React.Fragment>
      ))}
    </Grid>
  );
};

export default SchedulingHandlerOptionsFields;
