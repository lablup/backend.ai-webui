/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionSchedulingHistoryTableQuery } from '../__generated__/SessionSchedulingHistoryTableQuery.graphql';
import {
  BAISchedulingHistoryNodes,
  type BAISchedulingHistoryNodesProps,
  filterOutNullAndUndefined,
} from 'backend.ai-ui';
import React from 'react';
import { type FetchPolicy, graphql, useLazyLoadQuery } from 'react-relay';

interface SessionSchedulingHistoryTableProps extends Omit<
  BAISchedulingHistoryNodesProps,
  'schedulingHistoryFrgmt' | 'pagination'
> {
  /** The session `entityId`. */
  sessionId: string;
  limit: number;
  offset: number;
  fetchKey: string;
  fetchPolicy: FetchPolicy;
  pagination: {
    current: number;
    pageSize: number;
    onChange: (current: number, pageSize: number) => void;
  };
}

/** One page of a session's scheduling history; the caller owns the paging. */
const SessionSchedulingHistoryTable: React.FC<
  SessionSchedulingHistoryTableProps
> = ({
  sessionId,
  limit,
  offset,
  fetchKey,
  fetchPolicy,
  pagination,
  ...tableProps
}) => {
  'use memo';
  const { scopedTransitionHistories } =
    useLazyLoadQuery<SessionSchedulingHistoryTableQuery>(
      graphql`
        query SessionSchedulingHistoryTableQuery(
          $sessionId: UUID!
          $limit: Int
          $offset: Int
        ) {
          scopedTransitionHistories(
            target: { type: "session", id: $sessionId }
            limit: $limit
            offset: $offset
          ) {
            totalCount
            items {
              ...BAISchedulingHistoryNodesFragment
            }
          }
        }
      `,
      { sessionId, limit, offset },
      { fetchKey, fetchPolicy },
    );

  return (
    <BAISchedulingHistoryNodes
      resizable
      {...tableProps}
      pagination={{
        ...pagination,
        total: scopedTransitionHistories?.totalCount ?? 0,
      }}
      schedulingHistoryFrgmt={filterOutNullAndUndefined(
        scopedTransitionHistories?.items,
      )}
    />
  );
};

export default SessionSchedulingHistoryTable;
