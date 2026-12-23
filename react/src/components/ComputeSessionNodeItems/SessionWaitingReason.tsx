/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionWaitingReasonFragment$key } from '../../__generated__/SessionWaitingReasonFragment.graphql';
import type { SessionWaitingReasonQuery } from '../../__generated__/SessionWaitingReasonQuery.graphql';
import { useTanQuery } from '../../hooks/reactQueryAlias';
import { useProjectPath } from '../../hooks/useRouteScope';
import { Banner } from '@lablup/ui-common/Banner';
import { BAIFlex, BAILink, BAIText } from 'backend.ai-ui';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useFragment,
  useRelayEnvironment,
} from 'react-relay';

/**
 * Why a session that has not run yet waits, from what the server tells: the
 * message of its latest transition record and the sessions it waits for. The
 * server records nothing for a session that waits for a limit or for room.
 */
const SessionWaitingReason: React.FC<{
  sessionFrgmt: SessionWaitingReasonFragment$key;
  fetchKey?: string;
  sessionPagePath: string;
}> = ({ sessionFrgmt, fetchKey, sessionPagePath }) => {
  'use memo';
  const { t } = useTranslation();
  const buildProjectPath = useProjectPath();
  const environment = useRelayEnvironment();
  const session = useFragment(
    graphql`
      fragment SessionWaitingReasonFragment on Session {
        entityId
        state
        dependencies {
          entityId
          name
          state
        }
      }
    `,
    sessionFrgmt,
  );
  // Not `useLazyLoadQuery`: the field is non-null, so an error answers with no
  // data at all, which Relay throws and `@catch` cannot take.
  const {
    data: history,
    isError,
    refetch,
  } = useTanQuery({
    queryKey: ['SessionWaitingReason', session.entityId],
    queryFn: async () =>
      (await fetchQuery<SessionWaitingReasonQuery>(
        environment,
        graphql`
          query SessionWaitingReasonQuery($id: UUID!) {
            scopedTransitionHistories(
              target: { type: "session", id: $id }
              limit: 1
            ) {
              items {
                id
                message
                errorCode
              }
            }
          }
        `,
        { id: session.entityId },
        { fetchPolicy: 'network-only' },
      ).toPromise()) ?? null,
    retry: false,
    throwOnError: false,
  });
  // A refresh of the drawer reads again; the last records stay meanwhile.
  useEffect(() => {
    void refetch({ cancelRefetch: false });
  }, [fetchKey, refetch]);
  const latest = history?.scopedTransitionHistories.items[0];
  const reason = latest?.message || latest?.errorCode;
  const unfinished = session.dependencies.filter(
    (dependency) =>
      !['TERMINATED', 'CANCELLED'].includes(dependency.state ?? ''),
  );

  return (
    <Banner
      status="warning"
      title={t('session.WaitingReason')}
      description={
        <BAIFlex direction="column" align="start" gap="xxs">
          {reason ? (
            <BAIText style={{ wordBreak: 'break-word' }}>{reason}</BAIText>
          ) : null}
          {unfinished.length > 0 && (
            <BAIFlex gap="xs" wrap="wrap">
              <BAIText>{t('session.WaitingForDependencies')}</BAIText>
              {unfinished.map((dependency) => (
                <BAILink
                  key={dependency.entityId}
                  to={buildProjectPath(`session/${dependency.entityId}`)}
                >
                  {dependency.name}
                </BAILink>
              ))}
            </BAIFlex>
          )}
          {!reason && unfinished.length === 0 && (history || isError) && (
            <BAIText>
              {!history
                ? t('session.WaitingReasonUnavailable')
                : ['PREPARING', 'CREATING'].includes(session.state)
                  ? t('session.WaitingNoReasonPreparing')
                  : t('session.WaitingNoReasonPending')}
            </BAIText>
          )}
          <BAILink
            to={{ pathname: sessionPagePath, search: 'tab=scheduling-history' }}
          >
            {t('session.SessionSchedulingHistory')}
          </BAILink>
        </BAIFlex>
      }
    />
  );
};

export default SessionWaitingReason;
