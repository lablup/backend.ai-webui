/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SessionIdleChecksNodeFragment$key } from '../../__generated__/SessionIdleChecksNodeFragment.graphql';
import { formatDurationAsDays } from '../../helper';
import { Badge } from '@lablup/ui-common/Badge';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIFlex,
  BAIDoubleBadge,
  type AstryxBadgeVariant,
  badgeVariantForTagColor,
  BAIIntervalView,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { graphql, useFragment } from 'react-relay';

export type IdleCheckItem = {
  /** The checker name. */
  name: string;
  /** The checker type, e.g. `network_timeout`. */
  type: string;
  lastStatus: string;
  expireAt: string | null;
};

interface SessionIdleChecksProps {
  sessionNodeFrgmt: SessionIdleChecksNodeFragment$key | null;
  direction?: 'row' | 'column';
}

/** The badge color of the seconds left before an idle check ends the session. */
export function getIdleChecksBadgeVariant(
  remainingSec: number | null | undefined,
): AstryxBadgeVariant {
  if (!remainingSec || remainingSec < 3600) {
    return badgeVariantForTagColor('red');
  } else if (remainingSec < 3600 * 4) {
    return badgeVariantForTagColor('orange');
  }
  return badgeVariantForTagColor('green');
}

/** Seconds from now to `expireAt`, or null when there is no deadline. */
export const getRemainingSeconds = (expireAt: string | null | undefined) =>
  expireAt ? Math.max(0, dayjs(expireAt).diff(dayjs(), 'second')) : null;

const SessionIdleCheckItem: React.FC<{ check: IdleCheckItem }> = ({
  check,
}) => {
  'use memo';
  const remainingSec = getRemainingSeconds(check.expireAt);
  const badgeVariant = getIdleChecksBadgeVariant(remainingSec);

  return (
    <BAIFlex style={{ flex: 1 }} direction="column" align="stretch">
      <Text>{check.name}</Text>
      {check.expireAt ? (
        <BAIIntervalView
          delay={1000}
          callback={() =>
            dayjs(check.expireAt).diff() > 0
              ? formatDurationAsDays(dayjs().toISOString(), check.expireAt)
              : '00:00:00'
          }
          render={(remainingTime) => (
            <BAIDoubleBadge
              values={[
                { label: check.lastStatus, variant: badgeVariant },
                { label: remainingTime, variant: badgeVariant },
              ]}
            />
          )}
        />
      ) : (
        <Badge label={check.lastStatus} />
      )}
    </BAIFlex>
  );
};

const SessionIdleChecks: React.FC<SessionIdleChecksProps> = ({
  sessionNodeFrgmt = null,
  direction = 'row',
}) => {
  const sessionNode = useFragment(
    graphql`
      fragment SessionIdleChecksNodeFragment on Session {
        id
        idleChecks(limit: 20) {
          items {
            lastStatus
            expireAt
            idleChecker {
              name
              type
            }
          }
        }
      }
    `,
    sessionNodeFrgmt,
  );

  return (
    <BAIFlex direction={direction} align="stretch" gap="sm">
      {_.map(sessionNode?.idleChecks.items, (item, index) => (
        <SessionIdleCheckItem
          key={`${item.idleChecker?.type ?? 'check'}-${index}`}
          check={{
            name: item.idleChecker?.name ?? '-',
            type: item.idleChecker?.type ?? '',
            lastStatus: item.lastStatus,
            expireAt: item.expireAt ?? null,
          }}
        />
      ))}
    </BAIFlex>
  );
};

export default SessionIdleChecks;
