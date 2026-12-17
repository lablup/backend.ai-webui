/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { BAIComputeSessionNodeNotificationItemFailureQuery } from '../__generated__/BAIComputeSessionNodeNotificationItemFailureQuery.graphql';
import { BAIComputeSessionNodeNotificationItemFragment$key } from '../__generated__/BAIComputeSessionNodeNotificationItemFragment.graphql';
import { useWebUINavigate } from '../hooks';
import {
  NotificationState,
  useSetBAINotification,
} from '../hooks/useBAINotification';
import { useProjectPath } from '../hooks/useRouteScope';
import { useSessionStatusPolling } from '../hooks/useSessionStatusPolling';
import './BAINodeNotificationItem.css';
import SessionActionButtons, {
  PrimaryAppOption,
} from './ComputeSessionNodeItems/SessionActionButtons';
import SessionStatusBadge from './ComputeSessionNodeItems/SessionStatusBadge';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIFlex,
  BAILink,
  BAINotificationItem,
  BAIText,
  useUpdateEffect,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

interface BAINodeNotificationItemProps {
  notification: NotificationState;
  sessionFrgmt: BAIComputeSessionNodeNotificationItemFragment$key | null;
  showDate?: boolean;
  primaryAppOption?: PrimaryAppOption;
}

const BAIComputeSessionNodeNotificationItem: React.FC<
  BAINodeNotificationItemProps
> = ({ sessionFrgmt, showDate, notification, primaryAppOption }) => {
  'use memo';
  const { closeNotification } = useSetBAINotification();
  const { t } = useTranslation();
  const navigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const node = useFragment(
    graphql`
      fragment BAIComputeSessionNodeNotificationItemFragment on Session {
        id
        entityId
        name
        state
        desiredState
        result
        ...SessionActionButtonsFragment
        ...SessionStatusBadgeFragment
      }
    `,
    sessionFrgmt,
  );

  // The sessions in transition are refreshed through `nodes(ids)`.
  useSessionStatusPolling(
    node
      ? [{ id: node.id, state: node.state, desiredState: node.desiredState }]
      : [],
  );

  useUpdateEffect(() => {
    if (node?.state === 'TERMINATED' || node?.state === 'CANCELLED') {
      setTimeout(() => {
        closeNotification(notification.key);
      }, 3000);
    }
  }, [node?.state]);

  return (
    node && (
      <>
        <BAINotificationItem
          className="bai-node-notification-item"
          title={
            <BAIText ellipsis>
              {t('general.Session')}:&nbsp;
              <BAILink
                style={{
                  fontWeight: 'normal',
                }}
                title={node.name || ''}
                onClick={() => {
                  navigate(
                    `${buildProjectPath('session', { scope: 'project' })}${node.entityId ? `?${new URLSearchParams({ sessionDetail: node.entityId }).toString()}` : ''}`,
                  );
                  closeNotification(notification.key);
                }}
              >
                {node.name}
              </BAILink>
            </BAIText>
          }
          description={
            <BAIFlex direction="column" gap="xs" style={{ width: '100%' }}>
              <BAIFlex justify="between" style={{ width: '100%' }}>
                <SessionStatusBadge
                  sessionFrgmt={node || null}
                  showTooltip={false}
                />
                <SessionActionButtons
                  compact
                  size="small"
                  sessionFrgmt={node || null}
                  hiddenButtonKeys={['containerCommit']}
                  primaryAppOption={primaryAppOption}
                />
              </BAIFlex>
              {node.result === 'FAILURE' || node.state === 'CANCELLED' ? (
                <Suspense fallback={null}>
                  <SessionFailureReason sessionId={node.entityId} />
                </Suspense>
              ) : null}
            </BAIFlex>
          }
          footer={
            showDate ? dayjs(notification.created).format('lll') : undefined
          }
        />
      </>
    )
  );
};

export default BAIComputeSessionNodeNotificationItem;

/** The latest FAILURE transition of the session: its message, or its error code. */
const SessionFailureReason: React.FC<{ sessionId: string }> = ({
  sessionId,
}) => {
  'use memo';
  const { token } = useTheme();
  const { scopedTransitionHistories } =
    useLazyLoadQuery<BAIComputeSessionNodeNotificationItemFailureQuery>(
      graphql`
        query BAIComputeSessionNodeNotificationItemFailureQuery($id: UUID!) {
          scopedTransitionHistories(
            target: { type: "session", id: $id }
            filter: { result: { equals: FAILURE } }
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
      { id: sessionId },
      { fetchPolicy: 'network-only' },
    );
  const latest = scopedTransitionHistories.items[0];
  const reason = latest?.message || latest?.errorCode;
  if (!reason) return null;
  return (
    <BAIText
      type="secondary"
      style={{ fontSize: token('--font-size-sm'), wordBreak: 'break-word' }}
    >
      {reason}
    </BAIText>
  );
};
