/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import SessionSchedulingHistoryTable from '../../../components/SessionSchedulingHistoryTable';
import { useBAIOffsetPageState } from '../../../hooks/reactPaginationQueryOptions';
import React, { useDeferredValue } from 'react';

const SessionSchedulingHistoryTab: React.FC<{
  sessionId: string;
  fetchKey: string;
}> = ({ sessionId, fetchKey }) => {
  'use memo';
  const { variables, tablePaginationOption, setTablePaginationOption } =
    useBAIOffsetPageState({ pageSize: 10, orderFields: [] });
  const deferredVariables = useDeferredValue(variables);

  return (
    <SessionSchedulingHistoryTable
      sessionId={sessionId}
      limit={deferredVariables.limit}
      offset={deferredVariables.offset}
      fetchKey={fetchKey}
      // A refresh keeps the rows on screen and the page's transition unblocked.
      fetchPolicy="store-and-network"
      loading={deferredVariables !== variables}
      pagination={{
        pageSize: tablePaginationOption.pageSize,
        current: tablePaginationOption.current,
        onChange: (current, pageSize) => {
          setTablePaginationOption({ current, pageSize });
        },
      }}
    />
  );
};

export default SessionSchedulingHistoryTab;
