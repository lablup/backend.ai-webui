/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ScopedAuditLogQuery as ScopedAuditLogQueryType } from '../../../__generated__/ScopedAuditLogQuery.graphql';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import ScopedAuditLog, {
  ScopedAuditLogQuery,
} from '../../../components/ScopedAuditLog';
import { BAISkeleton } from 'backend.ai-ui';
import React, { Suspense, useEffect, useEffectEvent } from 'react';
import { useQueryLoader } from 'react-relay';

const SessionAuditLogTab: React.FC<{
  sessionId: string;
  fetchKey: string;
  targetScope: React.ComponentProps<typeof ScopedAuditLog>['targetScope'];
}> = ({ sessionId, fetchKey, targetScope }) => {
  'use memo';
  const [queryRef, loadQuery] =
    useQueryLoader<ScopedAuditLogQueryType>(ScopedAuditLogQuery);

  // Reads on mount and again on each page refresh, keeping filter and page.
  const load = useEffectEvent(() => {
    loadQuery(
      queryRef?.variables ?? {
        target: { entity: { type: 'session', id: sessionId } },
        limit: 10,
        offset: 0,
      },
      { fetchPolicy: queryRef ? 'network-only' : 'store-and-network' },
    );
  });
  useEffect(() => {
    load();
  }, [fetchKey]);

  return queryRef ? (
    <BAIErrorBoundary resetKeys={[queryRef]}>
      <Suspense fallback={<BAISkeleton />}>
        <ScopedAuditLog
          queryRef={queryRef}
          onReload={loadQuery}
          targetScope={targetScope}
          tableSettings={{}}
        />
      </Suspense>
    </BAIErrorBoundary>
  ) : (
    <BAISkeleton />
  );
};

export default SessionAuditLogTab;
