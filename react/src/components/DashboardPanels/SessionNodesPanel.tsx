/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { resourceRegistrySessionQuery } from '../../__generated__/resourceRegistrySessionQuery.graphql';
import { useBAIPaginationOptionState } from '../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../hooks/useBAISetting';
import { chartTableFilter } from './chartSources';
import { readPrimary } from './panelPermission';
import { resourceRegistry } from './resourceRegistry';
import type { PanelDescriptor } from './types';
import { useDashboardQueryScope } from './useDashboardFilters';
import { useOpenSessionDetail } from './useOpenSessionDetail';
import { useResetPageOn } from './useResetPageOn';
import {
  BAILink,
  BAISessionNodesV2,
  type SessionV2InList,
} from 'backend.ai-ui';
import React, { useDeferredValue } from 'react';
import { useLazyLoadQuery } from 'react-relay';

/**
 * Session panel content = the sessions page's own {@link BAISessionNodesV2}
 * table over the same fragment, so badges, column settings and pagination
 * behave like the page. The name opens the shared `sessionDetail` drawer.
 * Column settings persist across all session panels under one
 * `table_column_overrides` key.
 */
export const SessionNodesPanelContent: React.FC<{
  descriptor: PanelDescriptor;
  fetchKey?: string;
  onChangeOrder?: (nextOrder?: string) => void;
  /** Modal preview: keep rows inert (no detail-drawer navigation). */
  disableSessionDetail?: boolean;
}> = ({ descriptor, fetchKey, onChangeOrder, disableSessionDetail }) => {
  'use memo';
  const queryScope = useDashboardQueryScope();
  const openSessionDetail = useOpenSessionDetail();
  const config = resourceRegistry.session;
  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.DashboardSessionPanel',
  );
  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionState({ current: 1, pageSize: 10 });
  useResetPageOn(
    [
      descriptor.filter,
      descriptor.range,
      descriptor.resourceGroups,
      queryScope,
    ],
    setTablePaginationOption,
  );

  // The query falls back to the default order; the table shows only a chosen one,
  // so its sort cycle can reach ascending instead of snapping back to the default.
  const order = descriptor.order ?? config.defaultOrder;
  const variables = config.buildVariables({
    filter:
      chartTableFilter(descriptor.filter, descriptor.tableWindow ?? null) ??
      undefined,
    order,
    limit: baiPaginationOption.limit,
    offset: baiPaginationOption.offset,
    ...queryScope,
    resourceGroups: descriptor.resourceGroups,
  });
  const deferredVariables = useDeferredValue(variables);
  const deferredFetchKey = useDeferredValue(fetchKey);
  const data = useLazyLoadQuery<resourceRegistrySessionQuery>(
    config.query,
    deferredVariables,
    {
      fetchPolicy: 'store-and-network',
      fetchKey: deferredFetchKey,
    },
  );
  const connection = readPrimary(data.scopedSessions);
  const sessions = connection?.items ?? [];

  return (
    <BAISessionNodesV2
      sessionsFrgmt={sessions}
      order={descriptor.order ?? undefined}
      disableSorter={!onChangeOrder}
      onChangeOrder={
        onChangeOrder ? (next) => onChangeOrder(next ?? undefined) : undefined
      }
      loading={deferredVariables !== variables || deferredFetchKey !== fetchKey}
      customizeColumns={(columns) =>
        columns.map((column) =>
          column.key === 'name' && openSessionDetail && !disableSessionDetail
            ? {
                ...column,
                render: (_value: unknown, session: SessionV2InList) => (
                  <BAILink
                    type="hover"
                    onClick={() => openSessionDetail(session.entityId)}
                  >
                    {session.name}
                  </BAILink>
                ),
              }
            : column,
        )
      }
      pagination={{
        pageSize: tablePaginationOption.pageSize,
        current: tablePaginationOption.current,
        total: connection?.totalCount ?? 0,
        onChange: (current, pageSize) => {
          setTablePaginationOption({ current, pageSize });
        },
      }}
      tableSettings={{
        columnOverrides,
        onColumnOverridesChange: setColumnOverrides,
      }}
    />
  );
};

export default SessionNodesPanelContent;
