/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionDetailQuery } from '../../../__generated__/SessionDetailQuery.graphql';
import AstryxRouterLink from '../../../components/AstryxRouterLink';
import AutoUpdateFetchKeyButton from '../../../components/AutoUpdateFetchKeyButton';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import ConnectedKernelList from '../../../components/ComputeSessionNodeItems/ConnectedKernelList';
import EditableSessionName from '../../../components/ComputeSessionNodeItems/EditableSessionName';
import SessionActionButtons from '../../../components/ComputeSessionNodeItems/SessionActionButtons';
import SessionReservation from '../../../components/ComputeSessionNodeItems/SessionReservation';
import SessionStatusBadge from '../../../components/ComputeSessionNodeItems/SessionStatusBadge';
import { getErrorCode } from '../../../helper/forbiddenError';
import { useTabQuerySnapshot } from '../../../hooks';
import { useCurrentUserInfo } from '../../../hooks/backendai';
import { ProjectContextOrNull } from '../../../types/projectContext';
import SessionAuditLogTab from './SessionAuditLogTab';
import SessionLinkedItems from './SessionLinkedItems';
import SessionOverview from './SessionOverview';
import SessionSchedulingHistoryTab from './SessionSchedulingHistoryTab';
import SessionUsageTrend from './SessionUsageTrend';
import { Banner } from '@lablup/ui-common/Banner';
import { BreadcrumbItem, Breadcrumbs } from '@lablup/ui-common/Breadcrumbs';
import { Tab, TabList } from '@lablup/ui-common/TabList';
import { useQueryClient } from '@tanstack/react-query';
import {
  BAICard,
  BAIFlex,
  BAISkeleton,
  BAIText,
  INITIAL_FETCH_KEY,
  isPermissionDeniedCode,
  useBAIBreakpoint,
  useFetchKey,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import { parseAsStringLiteral } from 'nuqs';
import React, { Suspense, useState, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const tabParser = parseAsStringLiteral([
  'overview',
  'kernels',
  'scheduling-history',
  'linked-items',
  'audit-log',
]).withDefault('overview');

interface SessionDetailProps {
  sessionId: string;
  isValidId: boolean;
  project: ProjectContextOrNull;
  listPath: string;
}

const SessionDetail: React.FC<SessionDetailProps> = ({
  sessionId,
  isValidId,
  project,
  listPath,
}) => {
  'use memo';
  const { t } = useTranslation();
  const [currentUser] = useCurrentUserInfo();
  const { sm } = useBAIBreakpoint();
  const { currentTab, onTabChange } = useTabQuerySnapshot(tabParser);
  const [isPendingReload, startReloadTransition] = useTransition();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const queryClient = useQueryClient();
  // Relay rethrows a failed read for the same key without sending it again, so
  // a tab opened again after a failure needs a key of its own.
  const [failedTabReads, setFailedTabReads] = useState(0);
  const tabFetchKey = `${fetchKey}-${failedTabReads}`;

  const { session: result } = useLazyLoadQuery<SessionDetailQuery>(
    graphql`
      query SessionDetailQuery($id: UUID!, $isValidId: Boolean!) {
        session(id: $id) @include(if: $isValidId) @catch {
          entityId
          name
          state
          startedAt
          project {
            entityId
            domainId
          }
          user {
            entityId
            email
          }
          kernels(limit: 100) {
            items {
              ...ConnectedKernelListFragment
            }
          }
          ...EditableSessionNameFragment
          ...SessionStatusBadgeFragment
          ...SessionReservationFragment
          ...SessionActionButtonsFragment
          ...ContainerLogModalFragment
          ...SessionOverviewFragment
          ...SessionUsageTrendFragment
        }
      }
    `,
    {
      // The server rejects a non-UUID argument even when the field is skipped.
      id: isValidId ? sessionId : '00000000-0000-0000-0000-000000000000',
      isValidId,
    },
    {
      fetchKey,
      fetchPolicy:
        fetchKey === INITIAL_FETCH_KEY ? 'store-and-network' : 'network-only',
    },
  );

  // A refused or missing session is expected; any other failure is not the
  // page's to show.
  if (
    result &&
    !result.ok &&
    !result.errors.every((error) => {
      const code = getErrorCode(error) ?? '';
      return isPermissionDeniedCode(code) || code.endsWith('_not-found');
    })
  ) {
    throw new Error(
      result.errors.map((error) => getErrorCode(error)).join(', ') ||
        'SessionDetailQuery failed.',
    );
  }
  const session = result?.ok ? result.value : null;

  const breadcrumbs = (
    <Breadcrumbs variant="supporting">
      <BreadcrumbItem href={listPath} as={AstryxRouterLink}>
        {t('webui.menu.Sessions')}
      </BreadcrumbItem>
      <BreadcrumbItem isCurrent>{session?.name ?? sessionId}</BreadcrumbItem>
    </Breadcrumbs>
  );

  if (!session) {
    return (
      <BAIFlex direction="column" align="stretch" gap="md">
        {breadcrumbs}
        <Banner
          role="alert"
          status="error"
          title={t('session.SessionNotFound')}
          description={sessionId}
        />
      </BAIFlex>
    );
  }

  const isEnded = ['TERMINATED', 'CANCELLED'].includes(session.state);

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      {breadcrumbs}
      {project !== null && session.project?.entityId !== project.id && (
        <Banner
          role="alert"
          status="warning"
          title={t('session.NotInProject')}
        />
      )}
      <BAICard>
        <BAIFlex direction="column" align="stretch" gap="sm">
          <BAIFlex justify="between" align="start" gap="sm" wrap="wrap">
            <EditableSessionName
              sessionFrgmt={session}
              level={3}
              dimmed={isEnded}
              editable={!isEnded}
            />
            <BAIFlex gap="xs" align="center" justify="end" wrap="wrap">
              <AutoUpdateFetchKeyButton
                settingId="session-page"
                defaultAutoUpdateDelay={10_000}
                loading={isPendingReload}
                value={fetchKey}
                onChange={(newFetchKey) => {
                  startReloadTransition(() => {
                    updateFetchKey(newFetchKey);
                  });
                }}
              />
              <Suspense fallback={<BAISkeleton variant="input" size="small" />}>
                <SessionActionButtons
                  sessionFrgmt={session}
                  hiddenButtonKeys={[
                    'appLauncher',
                    'terminal',
                    'sftp',
                    'stop',
                    'start',
                  ]}
                  showLabels={sm}
                />
              </Suspense>
            </BAIFlex>
          </BAIFlex>
          <BAIFlex gap="md" align="center" wrap="wrap">
            <SessionStatusBadge sessionFrgmt={session} />
            {/* `user` is null for a deleted or unreadable owner. */}
            {session.user?.entityId !== currentUser.uuid && (
              <BAIFlex gap="xs">
                <BAIText type="secondary">{t('session.Owner')}</BAIText>
                <BAIText>{session.user?.email ?? '-'}</BAIText>
              </BAIFlex>
            )}
            <BAIFlex gap="xs">
              <BAIText type="secondary">{t('session.StartsAt')}</BAIText>
              <BAIText>
                {session.startedAt
                  ? dayjs(session.startedAt).format('lll')
                  : '-'}
              </BAIText>
            </BAIFlex>
            <BAIFlex gap="xs">
              <BAIText type="secondary">{t('session.ElapsedTime')}</BAIText>
              <SessionReservation
                mode="simple-elapsed"
                sessionFrgmt={session}
              />
            </BAIFlex>
          </BAIFlex>
          <TabList hasDivider value={currentTab} onChange={onTabChange}>
            <Tab value="overview" label={t('session.Overview')} />
            <Tab value="kernels" label={t('kernel.Kernels')} />
            <Tab
              value="scheduling-history"
              label={t('session.SchedulingHistory')}
            />
            <Tab value="linked-items" label={t('session.LinkedItems')} />
            <Tab value="audit-log" label={t('auditLog.AuditLog')} />
          </TabList>
        </BAIFlex>
      </BAICard>
      {currentTab === 'overview' && (
        <>
          <BAICard
            title={t('session.usageTrend.Title')}
            extra={
              <BAIText type="secondary">
                {isEnded
                  ? t('session.usageTrend.HourBeforeEnd')
                  : t('session.usageTrend.LastHour')}
              </BAIText>
            }
          >
            <BAIErrorBoundary
              resetKeys={[fetchKey]}
              // A failed first read would be thrown again, by a refresh or a
              // later visit, without being sent.
              onError={() =>
                queryClient.removeQueries({
                  queryKey: ['SessionUsageTrend', session.entityId],
                  predicate: (query) => query.state.data === undefined,
                })
              }
            >
              <Suspense fallback={<BAISkeleton />}>
                <SessionUsageTrend sessionFrgmt={session} fetchKey={fetchKey} />
              </Suspense>
            </BAIErrorBoundary>
          </BAICard>
          <SessionOverview sessionFrgmt={session} />
        </>
      )}
      {currentTab === 'kernels' && (
        <BAICard>
          <ConnectedKernelList
            kernelsFrgmt={session.kernels.items}
            sessionFrgmtForLogModal={session}
          />
        </BAICard>
      )}
      {currentTab === 'scheduling-history' && (
        <BAICard key="scheduling-history">
          <BAIErrorBoundary
            resetKeys={[fetchKey]}
            onError={() => setFailedTabReads((count) => count + 1)}
          >
            <Suspense fallback={<BAISkeleton />}>
              <SessionSchedulingHistoryTab
                sessionId={session.entityId}
                fetchKey={tabFetchKey}
              />
            </Suspense>
          </BAIErrorBoundary>
        </BAICard>
      )}
      {currentTab === 'linked-items' && (
        <BAICard key="linked-items">
          <BAIErrorBoundary
            resetKeys={[fetchKey]}
            onError={() => setFailedTabReads((count) => count + 1)}
          >
            <Suspense fallback={<BAISkeleton />}>
              <SessionLinkedItems
                sessionId={session.entityId}
                fetchKey={tabFetchKey}
                listPath={listPath}
              />
            </Suspense>
          </BAIErrorBoundary>
        </BAICard>
      )}
      {currentTab === 'audit-log' && (
        <BAICard key="audit-log">
          <SessionAuditLogTab
            sessionId={session.entityId}
            fetchKey={fetchKey}
            targetScope={{
              projectId: session.project?.entityId,
              domainId: session.project?.domainId,
            }}
          />
        </BAICard>
      )}
    </BAIFlex>
  );
};

export default SessionDetail;
