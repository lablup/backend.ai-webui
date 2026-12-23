/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AutoScalingRuleMetricPreviewQuery } from '../../../__generated__/AutoScalingRuleMetricPreviewQuery.graphql';
import {
  extractErrorMessage,
  formatPreviewValue,
} from '../../../components/PrometheusQueryTemplatePreview';
import { BAIButton, BAIFlex, BAIText, useFetchKey } from 'backend.ai-ui';
import { LoaderCircle, RotateCw } from 'lucide-react';
import React, { Suspense, useDeferredValue } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface AutoScalingRuleMetricPreviewProps {
  /** The query of the selected metric preset. */
  queryTemplate: string;
  deploymentId: string;
}

/**
 * The current value of a metric preset's query for one deployment
 * (`scopedSessionMetric`). Server errors (no permission, no metric
 * store) are shown inline.
 */
const AutoScalingRuleMetricPreview: React.FC<
  AutoScalingRuleMetricPreviewProps
> = ({ queryTemplate, deploymentId }) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <ErrorBoundary
      resetKeys={[queryTemplate, deploymentId]}
      fallbackRender={({ error }) => (
        <BAIText type="danger">
          {extractErrorMessage(
            error,
            t('autoScalingRule.QueryExecutionFailed'),
          )}
        </BAIText>
      )}
    >
      <Suspense
        fallback={<LoaderCircle className="bai-icon-spin" size="1em" />}
      >
        <AutoScalingRuleMetricPreviewContent
          queryTemplate={queryTemplate}
          deploymentId={deploymentId}
        />
      </Suspense>
    </ErrorBoundary>
  );
};

const AutoScalingRuleMetricPreviewContent: React.FC<
  AutoScalingRuleMetricPreviewProps
> = ({ queryTemplate, deploymentId }) => {
  'use memo';
  const { t } = useTranslation();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredKey = useDeferredValue(fetchKey);

  const { scopedSessionMetric } =
    useLazyLoadQuery<AutoScalingRuleMetricPreviewQuery>(
      graphql`
        query AutoScalingRuleMetricPreviewQuery(
          $deploymentId: UUID!
          $query: String!
        ) {
          scopedSessionMetric(
            scope: { deploymentId: $deploymentId }
            input: { query: $query }
          ) {
            status
            result {
              values {
                timestamp
                value
              }
            }
          }
        }
      `,
      { deploymentId, query: queryTemplate },
      { fetchPolicy: 'network-only', fetchKey: deferredKey },
    );

  const hadDomainError = scopedSessionMetric.status !== 'success';

  return hadDomainError ? (
    <BAIText type="danger">{t('autoScalingRule.QueryExecutionFailed')}</BAIText>
  ) : (
    <BAIFlex gap="xxs">
      <BAIText type="secondary">{t('autoScalingRule.CurrentValue')}:</BAIText>
      <BAIText type="secondary">
        {formatPreviewValue(scopedSessionMetric.result, t) ??
          t('autoScalingRule.NoDataAvailable')}
      </BAIText>
      <BAIButton
        type="link"
        size="small"
        icon={<RotateCw size="1em" />}
        loading={fetchKey !== deferredKey}
        onClick={() => updateFetchKey()}
        title={t('autoScalingRule.RefreshPreview')}
        aria-label={t('autoScalingRule.RefreshPreview')}
      />
    </BAIFlex>
  );
};

export default AutoScalingRuleMetricPreview;
