/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { BAIComputeSessionNodeNotificationItemFragment$key } from '../__generated__/BAIComputeSessionNodeNotificationItemFragment.graphql';
import { useWebUINavigate } from '../hooks';
import {
  NotificationState,
  useSetBAINotification,
} from '../hooks/useBAINotification';
import { useProjectPath } from '../hooks/useRouteScope';
import './BAINodeNotificationItem.css';
import SessionActionButtons, {
  PrimaryAppOption,
} from './ComputeSessionNodeItems/SessionActionButtons';
import SessionStatusBadge from './ComputeSessionNodeItems/SessionStatusBadge';
import {
  BAIFlex,
  BAILink,
  BAINotificationItem,
  BAIText,
  useUpdateEffect,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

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
        ...SessionActionButtonsFragment
        ...SessionStatusBadgeFragment
      }
    `,
    sessionFrgmt,
  );

  // TODO(needs-backend): no v2 session event subscription; state refreshes on refetch only.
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
