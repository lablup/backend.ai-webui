/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionMonitorItemFragment$key } from '../../__generated__/SessionMonitorItemFragment.graphql';
import { convertToBinaryUnit, formatDurationAsDays } from '../../helper';
import {
  ATTENTION_THRESHOLD_SEC,
  isRunningStatus,
  type SessionMonitorEntry,
} from '../../helper/sessionMonitor';
import { useResourceSlotsDetails } from '../../hooks/backendai';
import { getIdleChecksBadgeVariant } from '../ComputeSessionNodeItems/SessionIdleChecks';
import SessionStatusBadge from '../ComputeSessionNodeItems/SessionStatusBadge';
import { Badge } from '@lablup/ui-common/Badge';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIFlex, BAIIntervalView, BAILink } from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import React from 'react';
import { graphql, useFragment } from 'react-relay';

interface SessionMonitorItemProps {
  sessionFrgmt: SessionMonitorItemFragment$key;
  entry: SessionMonitorEntry;
  /** The session list the row's detail link opens on. */
  /** Opens the session's detail drawer in place, without leaving the page. */
  onOpenDetail?: (sessionId: string) => void;
}

const SessionMonitorItem: React.FC<SessionMonitorItemProps> = ({
  sessionFrgmt,
  entry,
  onOpenDetail,
}) => {
  'use memo';
  const { token } = useTheme();
  const { mergedResourceSlots } = useResourceSlotsDetails();

  const session = useFragment(
    graphql`
      fragment SessionMonitorItemFragment on Session {
        id
        entityId
        name
        state
        createdAt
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
        ...SessionStatusBadgeFragment
      }
    `,
    sessionFrgmt,
  );

  const { nearest, deadline } = entry;
  const isRunning = isRunningStatus(session.state);

  // "GPU 2 · RAM 32G": the allocation, or the request while starting.
  const slots = _.fromPairs(
    _.map(
      isRunning
        ? session.resourceAllocation.used
        : session.resourceAllocation.requested,
      (slot) => [slot.slotName, String(slot.quantity)],
    ),
  );
  const allocation = _.compact(
    _.map(slots, (value, key) => {
      if (!value) return null;
      const name = mergedResourceSlots?.[key]?.human_readable_name ?? key;
      if (key === 'mem') {
        const gib = convertToBinaryUnit(value, 'g', 1)?.number ?? 0;
        return `${name} ${Number.isInteger(gib) ? gib : gib.toFixed(1)}G`;
      }
      return `${name} ${parseFloat(value)}`;
    }),
  ).join(' · ');
  const elapsed = session.createdAt
    ? dayjs(session.createdAt).fromNow(true)
    : null;

  return (
    <BAIFlex
      direction="row"
      align="center"
      gap="sm"
      style={{
        padding: `${token('--spacing-1-5')} ${token('--spacing-3')}`,
        borderTop: `1px solid ${token('--color-border')}`,
        background:
          nearest && nearest.remaining <= ATTENTION_THRESHOLD_SEC
            ? token('--color-error-muted')
            : undefined,
      }}
    >
      <BAIFlex
        direction="column"
        align="stretch"
        gap="xxs"
        style={{ flex: 1, minWidth: 0 }}
      >
        <BAIFlex direction="row" align="center" gap="xs">
          <BAILink
            onClick={() => onOpenDetail?.(session.entityId)}
            ellipsis
            style={{ minWidth: 0, fontWeight: 500 }}
          >
            {session.name}
          </BAILink>
        </BAIFlex>
        <BAIFlex direction="row" align="center" gap="xs">
          <Text
            type="supporting"
            maxLines={1}
            style={{ flex: '0 1 auto', minWidth: 0 }}
          >
            {allocation}
          </Text>
          {elapsed && (
            <Text type="supporting" textWrap="nowrap">
              {allocation ? `· ${elapsed}` : elapsed}
            </Text>
          )}
        </BAIFlex>
      </BAIFlex>
      {
        <BAIFlex
          direction="column"
          align="stretch"
          gap="xxs"
          style={{ width: 140, flex: 'none', textAlign: 'end' }}
        >
          <BAIFlex justify="end">
            <SessionStatusBadge sessionFrgmt={session} />
          </BAIFlex>
          {nearest && deadline !== null && (
            <>
              <BAIIntervalView
                delay={1000}
                callback={() => {
                  const remainingSec = Math.max(
                    0,
                    Math.round((deadline - Date.now()) / 1000),
                  );
                  return {
                    remainingSec,
                    text:
                      remainingSec > 0
                        ? formatDurationAsDays(
                            dayjs().toISOString(),
                            dayjs(deadline).toISOString(),
                          )
                        : '00:00:00',
                  };
                }}
                render={({ remainingSec, text }) => (
                  <BAIFlex justify="end">
                    <Badge
                      variant={getIdleChecksBadgeVariant(remainingSec)}
                      label={text}
                    />
                  </BAIFlex>
                )}
              />
              <Text type="supporting" maxLines={1} justify="end">
                {nearest.name}
              </Text>
            </>
          )}
        </BAIFlex>
      }
    </BAIFlex>
  );
};

export default SessionMonitorItem;
