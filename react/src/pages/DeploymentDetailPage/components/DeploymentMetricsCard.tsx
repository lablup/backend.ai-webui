/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import PanelRangeSelect from '../../../components/DashboardPanels/PanelRangeSelect';
import { isStoredRange } from '../../../components/DashboardPanels/panelSettings';
import DeploymentMetricCharts from './DeploymentMetricCharts';
import { Heading } from '@lablup/ui-common/Heading';
import {
  BAICard,
  BAIFetchKeyButton,
  BAIFlex,
  BAIQuestionIconWithTooltip,
  BAISkeleton,
  useFetchKey,
} from 'backend.ai-ui';
import { parseAsString, useQueryStates } from 'nuqs';
import React, { Suspense, useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';

const DEFAULT_METRICS_RANGE = 'now-1h';

interface DeploymentMetricsCardProps {
  /** The deployment's UUID. */
  deploymentId: string;
}

const DeploymentMetricsCard: React.FC<DeploymentMetricsCardProps> = ({
  deploymentId,
}) => {
  'use memo';
  const { t } = useTranslation();
  // `mt*` keys: the page's tab snapshot (ADR 0021) restores them when the user
  // comes back to this tab.
  const [{ range: rangeInUrl }, setQueryParams] = useQueryStates(
    { range: parseAsString },
    { history: 'replace', urlKeys: { range: 'mtRange' } },
  );
  const range = isStoredRange(rangeInUrl) ? rangeInUrl : DEFAULT_METRICS_RANGE;
  // A relative range ends here; it moves only on a refresh or a new range.
  const [now, setNow] = useState(Date.now);
  const [fetchKey, updateFetchKey] = useFetchKey();
  // A new range or a refresh keeps the last charts on screen until the new
  // ones arrive, instead of showing the skeleton.
  const deferredRange = useDeferredValue(range);
  const deferredNow = useDeferredValue(now);
  const deferredFetchKey = useDeferredValue(fetchKey);
  const isPending =
    deferredRange !== range ||
    deferredNow !== now ||
    deferredFetchKey !== fetchKey;

  return (
    <BAICard
      title={
        <BAIFlex gap="xs" align="center">
          <Heading level={5}>{t('deployment.tab.Metrics')}</Heading>
          <BAIQuestionIconWithTooltip
            title={t('deployment.tab.description.Metrics')}
          />
        </BAIFlex>
      }
      extra={
        <BAIFlex gap="xs" align="center" wrap="wrap">
          <PanelRangeSelect
            size="sm"
            isCompactLabel
            aria-label={t('dashboard.settings.TimeRange')}
            value={range}
            onChange={(next) => {
              setNow(Date.now());
              setQueryParams({
                range: next === DEFAULT_METRICS_RANGE ? null : next,
              });
            }}
          />
          <BAIFetchKeyButton
            loading={isPending}
            value={fetchKey}
            onChange={(key) => {
              setNow(Date.now());
              updateFetchKey(key);
            }}
          />
        </BAIFlex>
      }
    >
      <BAIErrorBoundary resetKeys={[deferredFetchKey, deferredRange]}>
        <Suspense fallback={<BAISkeleton />}>
          <DeploymentMetricCharts
            deploymentId={deploymentId}
            range={deferredRange}
            now={deferredNow}
            fetchKey={deferredFetchKey}
          />
        </Suspense>
      </BAIErrorBoundary>
    </BAICard>
  );
};

export default DeploymentMetricsCard;
