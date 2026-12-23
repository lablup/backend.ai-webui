/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SchedulingDeploymentDefaultSettingsFragment$key } from '../../../__generated__/SchedulingDeploymentDefaultSettingsFragment.graphql';
import { Form } from '../../../form-engine';
import SchedulingProfileEditForm, {
  type SchedulingEditing,
} from './SchedulingProfileEditForm';
import SchedulingValueList from './SchedulingValueList';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIFlex,
  BAINumberInput,
  BAISelect,
  buildUpdateInput,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const ROUTE_HEALTH_STATUSES = [
  'NOT_CHECKED',
  'HEALTHY',
  'UNHEALTHY',
  'DEGRADED',
];

const SchedulingDeploymentDefaultSettings: React.FC<{
  schedulingProfileFrgmt: SchedulingDeploymentDefaultSettingsFragment$key;
  /** Set while this category is being edited. */
  editing?: SchedulingEditing;
}> = ({ schedulingProfileFrgmt, editing }) => {
  'use memo';
  const { t } = useTranslation();
  const { deployment } = useFragment(
    graphql`
      fragment SchedulingDeploymentDefaultSettingsFragment on SchedulingProfile {
        deployment {
          defaultAgentSelectionPolicy
          defaultDeployingTimeoutSeconds
          routeCleanupTargetStatuses
        }
      }
    `,
    schedulingProfileFrgmt,
  );

  const initialValues = {
    defaultAgentSelectionPolicy: deployment.defaultAgentSelectionPolicy,
    defaultDeployingTimeoutSeconds: deployment.defaultDeployingTimeoutSeconds,
    routeCleanupTargetStatuses: _.sortBy(deployment.routeCleanupTargetStatuses),
  };
  const toInput = (
    base: typeof initialValues,
    values: typeof initialValues,
  ) => {
    const changed = buildUpdateInput(base, {
      ...values,
      routeCleanupTargetStatuses: _.sortBy(values.routeCleanupTargetStatuses),
    });
    return _.isEmpty(changed) ? {} : { deployment: changed };
  };

  const list = (
    <SchedulingValueList
      items={[
        {
          key: 'deploymentAgentPolicy',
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
          ) : deployment.defaultAgentSelectionPolicy === 'STRICT' ? (
            t('resourceGroup.AgentSelectionStrict')
          ) : (
            t('resourceGroup.AgentSelectionPreferred')
          ),
          description: t('schedulingProfile.DeploymentAgentPolicyDesc'),
          isNotApplied: true,
        },
        {
          key: 'deployingTimeout',
          label: t('schedulingProfile.DeployingTimeout'),
          value: editing ? (
            <Form.Item
              name="defaultDeployingTimeoutSeconds"
              style={{ marginBottom: 0 }}
            >
              <BAINumberInput
                aria-label={t('schedulingProfile.DeployingTimeout')}
                units={t('schedulingProfile.Seconds')}
                min={1}
                max={2147483647}
                isIntegerOnly
                hasClear={false}
              />
            </Form.Item>
          ) : (
            t('schedulingProfile.SecondsValue', {
              value: deployment.defaultDeployingTimeoutSeconds,
            })
          ),
          description: t('schedulingProfile.DeployingTimeoutDesc'),
          isNotApplied: true,
        },
        {
          key: 'routeCleanup',
          label: t('schedulingProfile.RouteCleanup'),
          value: editing ? (
            <Form.Item
              name="routeCleanupTargetStatuses"
              style={{ marginBottom: 0, minWidth: 240 }}
            >
              <BAISelect
                mode="multiple"
                aria-label={t('schedulingProfile.RouteCleanup')}
                options={_.map(ROUTE_HEALTH_STATUSES, (value) => ({
                  label: value,
                  value,
                }))}
              />
            </Form.Item>
          ) : _.isEmpty(deployment.routeCleanupTargetStatuses) ? (
            t('general.None')
          ) : (
            <BAIFlex gap="xs" wrap="wrap">
              {_.map(deployment.routeCleanupTargetStatuses, (status) => (
                <Token key={status} label={status} />
              ))}
            </BAIFlex>
          ),
          description: t('schedulingProfile.RouteCleanupDesc'),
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
        [/defaultDeployingTimeoutSeconds/, 'defaultDeployingTimeoutSeconds'],
        [/route health status/, 'routeCleanupTargetStatuses'],
      ]}
    >
      {list}
    </SchedulingProfileEditForm>
  ) : (
    list
  );
};

export default SchedulingDeploymentDefaultSettings;
