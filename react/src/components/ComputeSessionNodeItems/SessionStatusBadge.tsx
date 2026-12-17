/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { SessionStatusBadgeFragment$key } from '../../__generated__/SessionStatusBadgeFragment.graphql';
import { SessionStatusBadgeReasonQuery } from '../../__generated__/SessionStatusBadgeReasonQuery.graphql';
import {
  getSessionKernelBreakdown,
  getSessionKernelProgress,
  getEffectiveSessionState,
  isTransitionalSessionStatus,
} from '../../helper/sessionStatus';
import { Badge } from '@lablup/ui-common/Badge';
import { HoverCard } from '@lablup/ui-common/HoverCard';
import { Text } from '@lablup/ui-common/Text';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  BAIFlex,
  BAIKernelProgressBreakdown,
  BAIProgressRing,
  BAISkeleton,
  badgeVariantForStatus,
} from 'backend.ai-ui';
import React, { Suspense, useState } from 'react';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

/**
 * The latest STATE transition of the session, which says why it is in the
 * state it is in. It is mounted only after the badge was hovered or focused,
 * so a list does not query once per row.
 */
const SessionStatusReason: React.FC<{ sessionId: string }> = ({
  sessionId,
}) => {
  'use memo';
  const { scopedTransitionHistories } =
    useLazyLoadQuery<SessionStatusBadgeReasonQuery>(
      graphql`
        query SessionStatusBadgeReasonQuery($id: UUID!) {
          scopedTransitionHistories(
            target: { type: "session", id: $id }
            filter: { category: { equals: STATE } }
            limit: 1
          ) {
            items {
              id
              toState
              errorCode
              message
              createdAt
            }
          }
        }
      `,
      { id: sessionId },
      { fetchPolicy: 'network-only' },
    );
  const latest = scopedTransitionHistories.items[0];
  if (!latest) return <Text>-</Text>;
  return (
    <BAIFlex direction="column" align="start" gap="xxs">
      {latest.message ? <Text>{latest.message}</Text> : null}
      {latest.errorCode ? (
        <Text type="supporting">{latest.errorCode}</Text>
      ) : null}
      {!latest.message && !latest.errorCode ? (
        <Text>{latest.toState}</Text>
      ) : null}
    </BAIFlex>
  );
};

interface SessionStatusBadgeProps {
  sessionFrgmt?: SessionStatusBadgeFragment$key | null;
  showTooltip?: boolean;
}

const SessionStatusBadge: React.FC<SessionStatusBadgeProps> = ({
  sessionFrgmt,
  showTooltip = true,
}) => {
  const [isReasonRequested, setIsReasonRequested] = useState(false);

  const session = useFragment(
    graphql`
      fragment SessionStatusBadgeFragment on Session {
        id
        entityId
        state
        desiredState
        clusterSize
        kernels(limit: 100) {
          items {
            fieldId
            state
          }
        }
      }
    `,
    sessionFrgmt,
  );

  if (!session) {
    return null;
  }

  const displayState =
    getEffectiveSessionState(session.state, session.desiredState) ??
    session.state;

  const progress = getSessionKernelProgress({
    status: displayState,
    cluster_size: session.clusterSize,
    kernel_nodes: {
      edges: session.kernels.items.map((kernel) => ({
        node: { status: kernel.state },
      })),
    },
  });

  // One icon for all three render paths below, so they cannot drift apart. The
  // ring is determinate only where `getSessionKernelProgress` can trust the
  // fraction; elsewhere it spins like the glyph it replaces.
  const statusIcon = isTransitionalSessionStatus(displayState) ? (
    <BAIProgressRing
      percent={progress.percent}
      // Only the determinate ring is a `progressbar`, and a progressbar needs
      // a name; naming the indeterminate one would announce a decoration.
      aria-label={progress.percent === undefined ? undefined : displayState}
    />
  ) : undefined;

  const { phase } = progress;
  // The breakdown only says something a cluster session's badge does not: one
  // kernel has no distribution, and a settled one is not moving. Edge COUNT is
  // not proof of data, so the buckets themselves decide. `showTooltip={false}`
  // opts the badge out of every overlay (the notification item relies on
  // that), so it opts out of the breakdown hover card too.
  const kernelBreakdown = getSessionKernelBreakdown({
    status: displayState,
    cluster_size: session.clusterSize,
    kernel_nodes: {
      edges: session.kernels.items.map((kernel) => ({
        node: { status: kernel.state },
      })),
    },
  });
  const kernelBreakdownPhase =
    showTooltip &&
    phase !== null &&
    progress.total > 1 &&
    kernelBreakdown.some((bucket) => bucket.count > 0)
      ? phase
      : null;

  const reasonContent = isReasonRequested ? (
    <Suspense fallback={<BAISkeleton variant="input" size="small" />}>
      <SessionStatusReason sessionId={session.entityId} />
    </Suspense>
  ) : (
    '-'
  );

  /**
   * One overlay per badge. A transitional badge can carry both the transition
   * reason and the kernel breakdown, and a Tooltip and a HoverCard on the same
   * element open on the same hover and overlap, so where the breakdown applies
   * the hover card takes the reason as its first line and the tooltip stands
   * down.
   */
  const withStatusOverlay = (
    badge: React.ReactElement<{
      tabIndex?: number;
      style?: React.CSSProperties;
    }>,
  ) => {
    if (!showTooltip) return badge;
    if (kernelBreakdownPhase) {
      return (
        <HoverCard
          hasHoverIndication={false}
          content={
            <BAIFlex direction="column" align="stretch" gap="xs">
              {reasonContent}
              <BAIKernelProgressBreakdown
                phase={kernelBreakdownPhase}
                done={progress.done}
                total={progress.total}
                segments={kernelBreakdown}
              />
            </BAIFlex>
          }
        >
          {/* `Badge` is a bare <span>, and HoverCard's `focusTrigger="auto"`
              only attaches to a naturally focusable element, so without this
              the breakdown is unreachable by keyboard. */}
          {React.cloneElement(badge, {
            tabIndex: 0,
            style: { cursor: 'help', ...badge.props.style },
          })}
        </HoverCard>
      );
    }
    return <Tooltip content={reasonContent}>{badge}</Tooltip>;
  };

  const statusBadge = (
    <Badge
      variant={badgeVariantForStatus('session', displayState)}
      icon={statusIcon}
      label={displayState || ' '}
    />
  );

  return (
    <span
      style={{ display: 'inline-flex' }}
      onMouseEnter={() => setIsReasonRequested(true)}
      onFocus={() => setIsReasonRequested(true)}
    >
      {withStatusOverlay(statusBadge)}
    </span>
  );
};

export default SessionStatusBadge;
