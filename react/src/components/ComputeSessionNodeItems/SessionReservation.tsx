/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SessionReservationFragment$key } from '../../__generated__/SessionReservationFragment.graphql';
import { formatDurationAsDays } from '../../helper';
import { Text } from '@lablup/ui-common/Text';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { BAIDoubleBadge, BAIIntervalView } from 'backend.ai-ui';
import dayjs from 'dayjs';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const SessionReservation: React.FC<{
  sessionFrgmt: SessionReservationFragment$key;
  mode?: 'simple-elapsed' | 'detail';
}> = ({ sessionFrgmt, mode = 'detail' }) => {
  const { t } = useTranslation();
  const session = useFragment(
    graphql`
      fragment SessionReservationFragment on Session {
        id
        createdAt
        startedAt
        terminatedAt
      }
    `,
    sessionFrgmt,
  );

  const formattedCreatedAt = dayjs(session.createdAt).format('lll');
  return (
    <>
      {mode !== 'simple-elapsed' && <Text>{formattedCreatedAt}</Text>}
      <BAIIntervalView
        key={session.id}
        callback={() => {
          const begin = session?.startedAt || session?.createdAt;
          return begin && dayjs(begin).isBefore()
            ? formatDurationAsDays(begin, session?.terminatedAt)
            : '-';
        }}
        delay={1000}
        render={(intervalValue) =>
          mode === 'simple-elapsed' ? (
            <Tooltip content={formattedCreatedAt || ''}>
              <Text>{intervalValue}</Text>
            </Tooltip>
          ) : (
            <BAIDoubleBadge
              values={[
                { label: t('session.ElapsedTime') },
                { label: intervalValue },
              ]}
            />
          )
        }
      />
    </>
  );
};

export default SessionReservation;
