/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import WebUINavigate from '../../components/WebUINavigate';
import { useTabQuerySnapshot } from '../../hooks';
import FairShareList from './components/FairShareItems/FairShareList';
import { isInvalidFairShareUrlError } from './components/FairShareItems/invalidUrl';
import SchedulingProfileCreateModal from './components/SchedulingProfileCreateModal';
import SchedulingProfileList from './components/SchedulingProfileList';
import { Button } from '@lablup/ui-common/Button';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import {
  BAIButton,
  BAICard,
  BAISkeleton,
  BAIUnmountAfterClose,
  useToggle,
} from 'backend.ai-ui';
import { PlusIcon, TriangleAlertIcon } from 'lucide-react';
import { parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Trans, useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

const tabParser = parseAsStringLiteral(['profiles', 'fair-share']).withDefault(
  'profiles',
);

const FAIR_SHARE_STEP_KEYS = ['resourceGroup', 'domain', 'project'];

const SchedulerPage: React.FC = () => {
  'use memo';
  const { search } = useLocation();
  const params = new URLSearchParams(search);

  // A Fair Share step address written before the tabs carries no `tab`.
  if (
    !params.has('tab') &&
    FAIR_SHARE_STEP_KEYS.some((key) => params.has(key))
  ) {
    params.set('tab', 'fair-share');
    return <WebUINavigate to={{ search: `?${params}` }} replace />;
  }

  return <SchedulerTabs />;
};

const SchedulerTabs: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const { currentTab, onTabChange } = useTabQuerySnapshot(tabParser);
  const [isCreateOpen, { toggle: toggleCreate }] = useToggle(false);

  return (
    <BAICard
      title={t('webui.menu.Scheduler')}
      extra={
        currentTab === 'profiles' ? (
          <BAIButton type="primary" icon={<PlusIcon />} onClick={toggleCreate}>
            {t('schedulingProfile.CreateProfile')}
          </BAIButton>
        ) : undefined
      }
      activeTabKey={currentTab}
      onTabChange={onTabChange}
      tabList={[
        {
          key: 'profiles',
          label: t('schedulingProfile.SchedulingProfiles'),
        },
        {
          key: 'fair-share',
          label: t('fairShare.FairShareSetting'),
          tooltip: <Trans i18nKey={t('fairShare.SchedulerDescription')} />,
        },
      ]}
    >
      <Suspense fallback={<BAISkeleton />}>
        {currentTab === 'profiles' && (
          <BAIErrorBoundary>
            <SchedulingProfileList />
          </BAIErrorBoundary>
        )}
        {currentTab === 'fair-share' && (
          <ErrorBoundary
            fallbackRender={({ error, resetErrorBoundary }) => {
              const isWrongParameterError = isInvalidFairShareUrlError(error);

              return (
                <FairShareErrorFallback
                  isInvalidURLParameterError={isWrongParameterError}
                  onReset={resetErrorBoundary}
                />
              );
            }}
          >
            <FairShareList />
          </ErrorBoundary>
        )}
      </Suspense>
      <BAIUnmountAfterClose>
        <SchedulingProfileCreateModal
          open={isCreateOpen}
          onRequestClose={toggleCreate}
        />
      </BAIUnmountAfterClose>
    </BAICard>
  );
};

export default SchedulerPage;

const FairShareErrorFallback: React.FC<{
  isInvalidURLParameterError: boolean;
  onReset: () => void;
}> = ({ isInvalidURLParameterError, onReset }) => {
  const { t } = useTranslation();
  const [, setStepQueryParams] = useQueryStates(
    {
      resourceGroup: parseAsString,
      domain: parseAsString,
      project: parseAsString,
    },
    { history: 'push' },
  );

  return (
    // antd `Result status="warning"` -> Astryx `EmptyState`, the same route
    // `BAIErrorBoundary` already took: `subTitle` -> `description`, `extra` ->
    // `actions`, and the status illustration becomes an explicit lucide icon.
    <EmptyState
      icon={<TriangleAlertIcon size={40} />}
      title={
        isInvalidURLParameterError
          ? t('fairShare.InvalidParameterTitle')
          : t('fairShare.UnknownErrorOccurred')
      }
      description={
        isInvalidURLParameterError
          ? t('fairShare.InvalidParameterDescription')
          : t('fairShare.UnknownErrorDescription')
      }
      actions={
        <Button
          variant="primary"
          label={t('fairShare.GoBackToFirstStep')}
          onClick={() => {
            setStepQueryParams({
              resourceGroup: null,
              domain: null,
              project: null,
            });
            onReset();
          }}
        />
      }
    />
  );
};
