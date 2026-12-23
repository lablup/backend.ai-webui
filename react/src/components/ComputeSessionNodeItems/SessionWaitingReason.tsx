/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionWaitingReasonFragment$key } from '../../__generated__/SessionWaitingReasonFragment.graphql';
import type { SessionWaitingReasonQuery } from '../../__generated__/SessionWaitingReasonQuery.graphql';
import { Banner } from '@lablup/ui-common/Banner';
import { BAIFlex, BAILink, BAIText } from 'backend.ai-ui';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';
import { useLocation } from 'react-router-dom';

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
  const location = useLocation();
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
  const { scopedTransitionHistories: history } =
    useLazyLoadQuery<SessionWaitingReasonQuery>(
      graphql`
        query SessionWaitingReasonQuery($id: UUID!) {
          scopedTransitionHistories(
            target: { type: "session", id: $id }
            limit: 1
          ) @catch(to: RESULT) {
            items {
              id
              message
              errorCode
            }
          }
        }
      `,
      { id: session.entityId },
      { fetchKey, fetchPolicy: 'store-and-network' },
    );
  const latest = history.ok ? history.value?.items[0] : undefined;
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
              {unfinished.map((dependency) => {
                const search = new URLSearchParams(location.search);
                search.set('sessionDetail', dependency.entityId);
                return (
                  <BAILink
                    key={dependency.entityId}
                    to={{
                      pathname: location.pathname,
                      search: search.toString(),
                    }}
                  >
                    {dependency.name}
                  </BAILink>
                );
              })}
            </BAIFlex>
          )}
          {!reason && unfinished.length === 0 && (
            <BAIText>
              {!history.ok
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
