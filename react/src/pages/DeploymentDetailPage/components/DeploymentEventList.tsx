/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentEventListQuery } from '../../../__generated__/DeploymentEventListQuery.graphql';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIDeploymentSchedulingHistoryTable,
  BAIFlex,
  BAIIntervalView,
  BAIText,
  BAITextInput,
  INITIAL_FETCH_KEY,
  useDebounceFn,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import { Search } from 'lucide-react';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';
import React, { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const SEARCH_DEBOUNCE_MS = 300;
// A relative time ("3 minutes ago") is worked out again this often.
const RELATIVE_TIME_TICK_MS = 30_000;
const COLUMNS_HIDDEN_BY_DEFAULT = [
  'createdAt',
  'phase',
  'fromStatus',
  'toStatus',
  'attempts',
];

interface DeploymentEventListProps {
  /** The deployment's UUID; the history scope does not take a global id. */
  deploymentId: string;
  fetchKey: string;
}

const DeploymentEventList: React.FC<DeploymentEventListProps> = ({
  deploymentId,
  fetchKey,
}) => {
  const { t } = useTranslation();
  // `ev*` keys: the page's tab snapshot (ADR 0021) restores them when the user
  // comes back to this tab.
  const [{ searchTerm, current, pageSize }, setQueryParams] = useQueryStates(
    {
      searchTerm: parseAsString.withDefault(''),
      current: parseAsInteger.withDefault(1),
      pageSize: parseAsInteger.withDefault(10),
    },
    {
      history: 'replace',
      urlKeys: {
        searchTerm: 'evSearch',
        current: 'evCurrent',
        pageSize: 'evPageSize',
      },
    },
  );
  const [search, setSearch] = useState(searchTerm);
  const [expandMode, setExpandMode] = useBAISettingUserState(
    'schedulingHistoryExpandMode',
  );
  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.DeploymentEvents',
  );
  // The term and the first page change in one update, so no request goes out
  // for page 1 of the previous term.
  const { run: applySearch } = useDebounceFn(
    (value: string) => {
      const nextTerm = value.trim();
      if (nextTerm === searchTerm) return;
      setQueryParams({ searchTerm: nextTerm || null, current: null });
    },
    { wait: SEARCH_DEBOUNCE_MS },
  );

  const queryVariables: DeploymentEventListQuery['variables'] = {
    scope: { deploymentId },
    // The message cell shows the error code too, so the search covers both.
    filter: searchTerm
      ? {
          OR: [
            { message: { iContains: searchTerm } },
            { errorCode: { iContains: searchTerm } },
          ],
        }
      : null,
    orderBy: [{ field: 'UPDATED_AT', direction: 'DESC' }],
    limit: pageSize,
    offset: current > 1 ? (current - 1) * pageSize : 0,
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const { deploymentScopedSchedulingHistories: histories } =
    useLazyLoadQuery<DeploymentEventListQuery>(
      graphql`
        query DeploymentEventListQuery(
          $scope: DeploymentScope!
          $filter: DeploymentHistoryFilter
          $orderBy: [DeploymentHistoryOrderBy!]
          $limit: Int
          $offset: Int
        ) {
          deploymentScopedSchedulingHistories(
            scope: $scope
            filter: $filter
            orderBy: $orderBy
            limit: $limit
            offset: $offset
          ) {
            count
            edges {
              node {
                ...BAIDeploymentSchedulingHistoryTableFragment
              }
            }
          }
        }
      `,
      deferredQueryVariables,
      {
        fetchKey,
        fetchPolicy:
          fetchKey === INITIAL_FETCH_KEY ? 'store-and-network' : 'network-only',
      },
    );

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      {/* TODO(needs-backend): narrow by kind once `DeploymentHistoryFilter` takes
          `category`; `phase` holds handler names that were renamed across releases (#12029). */}
      <BAITextInput
        aria-label={t('deployment.events.SearchMessages')}
        placeholder={t('deployment.events.SearchMessages')}
        startIcon={Search}
        hasClear
        value={search}
        onChange={(value) => {
          setSearch(value);
          applySearch(value);
        }}
      />
      {/* TODO(needs-backend): the history records no auto-scaling rule changes,
          access token expiry or the revision a row applied, so none is shown (#12029). */}
      {/* TODO(needs-backend): a Related column (revision drawer, replica session) needs
          `revisionId` and `routeId` on `DeploymentHistory`; it carries no id to link (#12029). */}
      {/* No sideways scroll in a card that shares its row: the other columns
          get fixed widths and the message wraps in the rest. */}
      <BAIDeploymentSchedulingHistoryTable
        scroll={{}}
        textOverflow="wrap"
        loading={deferredQueryVariables !== queryVariables}
        expandMode={expandMode ?? undefined}
        onExpandModeChange={setExpandMode}
        keepsRowTogglesOnRefresh
        tableSettings={{
          columnOverrides,
          onColumnOverridesChange: setColumnOverrides,
        }}
        customizeColumns={(columns) =>
          // The record's error code heads its message, so a failed row shows
          // both without a column the narrow card has no room for.
          columns
            .filter((column) => column.key !== 'errorCode')
            .map((column) => {
              if (column.key === 'message') {
                return {
                  ...column,
                  minWidth: 160,
                  render: (value, record, index) => (
                    <BAIFlex direction="column" align="stretch" gap="xxs">
                      {record.errorCode ? (
                        <BAIText
                          monospace
                          type="danger"
                          style={{ overflowWrap: 'anywhere' }}
                        >
                          {record.errorCode}
                        </BAIText>
                      ) : null}
                      {record.message || !record.errorCode
                        ? column.render?.(value, record, index)
                        : null}
                    </BAIFlex>
                  ),
                };
              }
              if (column.key === 'updatedAt') {
                return {
                  ...column,
                  width: 120,
                  render: (value: string) => (
                    <BAIText title={dayjs(value).format('ll LTS')}>
                      <BAIIntervalView
                        callback={() => dayjs(value).fromNow()}
                        delay={RELATIVE_TIME_TICK_MS}
                        triggerKey={value}
                      />
                    </BAIText>
                  ),
                };
              }
              if (column.key === 'result') {
                return { ...column, width: 120 };
              }
              if (column.key === 'category') {
                return {
                  ...column,
                  width: 96,
                  render: (value: string) => (
                    <Token
                      label={
                        value === 'lifecycle'
                          ? t('deployment.Lifecycle')
                          : value === 'scaling'
                            ? t('deployment.events.CategoryScaling')
                            : value
                      }
                    />
                  ),
                };
              }
              return COLUMNS_HIDDEN_BY_DEFAULT.includes(String(column.key))
                ? { ...column, defaultHidden: true }
                : column;
            })
        }
        pagination={{
          pageSize,
          current,
          total: histories?.count ?? 0,
          onChange: (nextCurrent, nextPageSize) => {
            setQueryParams({ current: nextCurrent, pageSize: nextPageSize });
          },
        }}
        schedulingHistoryFrgmt={histories?.edges.map((edge) => edge.node) ?? []}
      />
    </BAIFlex>
  );
};

export default DeploymentEventList;
