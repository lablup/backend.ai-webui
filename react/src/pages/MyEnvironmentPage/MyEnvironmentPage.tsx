/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import CustomizedImageList from '../../components/CustomizedImageList';
import { BAISkeleton, BAICard } from 'backend.ai-ui';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';

const MyEnvironmentPage = () => {
  'use memo';
  const { t } = useTranslation();
  const [curTabKey, setCurTabKey] = useQueryState(
    'tab',
    parseAsStringLiteral(['image']).withDefault('image'),
  );

  return (
    <BAICard
      activeTabKey={curTabKey}
      onTabChange={(key) => {
        if (key === 'image') {
          void setCurTabKey(key);
        }
      }}
      tabList={[{ key: 'image', label: t('environment.Images') }]}
    >
      <Suspense fallback={<BAISkeleton rows={4} />}>
        {curTabKey === 'image' && <CustomizedImageList />}
      </Suspense>
    </BAICard>
  );
};

export default MyEnvironmentPage;
