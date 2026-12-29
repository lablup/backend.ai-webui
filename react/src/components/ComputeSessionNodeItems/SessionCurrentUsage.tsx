/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionCurrentUsageFragment$key } from '../../__generated__/SessionCurrentUsageFragment.graphql';
import { selectAllocatedResource } from '../../helper/sessionAllocatedResource';
import { toCpuUtilizationPercent } from '../../helper/sessionUtilization';
import {
  UTILIZATION_ERROR_PERCENT,
  UTILIZATION_WARNING_PERCENT,
} from '../../helper/utilizationThresholds';
import { useResourceSlotsDetails } from '../../hooks/backendai';
import {
  getUtilizationMetricName,
  useSessionUtilization,
} from '../../hooks/useSessionUtilization';
import { ResourceNumbersOfSession } from '../ResourceNumbersOfSession';
import { selectDisplaySlots } from './SessionSlotCell';
import { ProgressBar } from '@lablup/ui-common/ProgressBar';
import { BAIFlex, BAIText, formatNumber } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

/**
 * The current utilization of a running session, the values of the session
 * list. Without one, the allocated resources.
 */
const SessionCurrentUsage: React.FC<{
  sessionFrgmt: SessionCurrentUsageFragment$key;
}> = ({ sessionFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  const { mergedResourceSlots } = useResourceSlotsDetails();
  const session = useFragment(
    graphql`
      fragment SessionCurrentUsageFragment on Session {
        entityId
        state
        tag
        resourceAllocation {
          requested {
            slotName
            quantity
          }
          used {
            slotName
            quantity
          }
        }
      }
    `,
    sessionFrgmt,
  );

  const slots = selectDisplaySlots(
    session.state,
    session.resourceAllocation.used,
    session.resourceAllocation.requested,
  ) as Record<string, string>;
  const accelerators = _.keys(
    _.pickBy(_.omit(slots, ['cpu', 'mem']), (quantity) => Number(quantity) > 0),
  );
  const metrics = [
    {
      name: getUtilizationMetricName('cpu'),
      label: t('session.launcher.CPU'),
    },
    {
      name: getUtilizationMetricName('mem'),
      label: t('session.launcher.Memory'),
    },
    ...accelerators.flatMap((slot) => {
      const name = mergedResourceSlots[slot]?.human_readable_name ?? slot;
      return [
        {
          name: getUtilizationMetricName(slot),
          label: t('session.usageTrend.AcceleratorUtilization', { name }),
        },
        {
          name: `${slot.split('.')[0]}_mem`,
          label: t('session.usageTrend.AcceleratorMemory', { name }),
        },
      ];
    }),
  ];
  const utilization = useSessionUtilization(
    { sessionId: session.entityId },
    metrics.map((metric) => metric.name),
    session.state === 'RUNNING',
  )[session.entityId];

  const values = _.uniqBy(metrics, 'name').flatMap((metric) => {
    const value = utilization?.[metric.name];
    if (value === undefined) return [];
    return [
      {
        ...metric,
        percent:
          metric.name === getUtilizationMetricName('cpu')
            ? toCpuUtilizationPercent(value, Number(slots.cpu))
            : value,
      },
    ];
  });

  return values.length > 0 ? (
    <BAIFlex direction="column" align="stretch" gap="sm">
      {values.map((metric) => (
        <ProgressBar
          key={metric.name}
          label={metric.label}
          value={metric.percent}
          max={100}
          hasValueLabel
          formatValueLabel={(value) => `${formatNumber(value)}%`}
          variant={
            metric.percent < UTILIZATION_WARNING_PERCENT
              ? 'accent'
              : metric.percent < UTILIZATION_ERROR_PERCENT
                ? 'warning'
                : 'error'
          }
        />
      ))}
    </BAIFlex>
  ) : (
    <BAIFlex gap="sm" wrap="wrap" align="center">
      <BAIText type="secondary">
        {t('session.launcher.ResourceAllocation')}
      </BAIText>
      <ResourceNumbersOfSession
        {...selectAllocatedResource(
          session.resourceAllocation.requested,
          session.resourceAllocation.used,
          session.tag,
        )}
        showDividers
      />
    </BAIFlex>
  );
};

export default SessionCurrentUsage;
