/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import AllocationHistoryStatistics from './AllocationHistoryStatistics';
import { Banner } from '@lablup/ui-common/Banner';
import {
  BAISkeleton,
  useUpdatableState,
  BAIFlex,
  BAIFetchKeyButton,
} from 'backend.ai-ui';
import { Suspense, useTransition } from 'react';
import { useTranslation } from 'react-i18next';

const AllocationHistory: React.FC = () => {
  const { t } = useTranslation();

  const [usageFetchKey, updateUsageFetchKey] = useUpdatableState('first');
  const [isPendingUsageTransition, startUsageTransition] = useTransition();

  return (
    <BAIFlex direction="column" align="stretch" gap={'md'}>
      <Banner
        role="status"
        status="info"
        title={t('statistics.UsageHistoryNote')}
      />
      <BAIFlex gap={'sm'} justify="end">
        <BAIFetchKeyButton
          loading={isPendingUsageTransition}
          value={usageFetchKey}
          onChange={() => {
            startUsageTransition(() => {
              updateUsageFetchKey();
            });
          }}
        />
      </BAIFlex>
      <Suspense fallback={<BAISkeleton />}>
        <AllocationHistoryStatistics fetchKey={usageFetchKey} />
      </Suspense>
    </BAIFlex>
  );
};

export default AllocationHistory;
