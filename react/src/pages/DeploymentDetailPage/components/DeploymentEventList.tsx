/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentEventListQuery } from '../../../__generated__/DeploymentEventListQuery.graphql';
import { useBAIPaginationOptionState } from '../../../hooks/reactPaginationQueryOptions';
import { useBAISettingUserState } from '../../../hooks/useBAISetting';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIDeploymentSchedulingHistoryTable,
  BAIFlex,
  BAIText,
  BAITextInput,
  INITIAL_FETCH_KEY,
  useDebounce,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import { Search } from 'lucide-react';
import React, { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const SEARCH_DEBOUNCE_MS = 300;
const COLUMNS_HIDDEN_BY_DEFAULT = [
  'createdAt',
  'phase',
  'fromStatus',
  'toStatus',
  'attempts',
  'errorCode',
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
  'use memo';
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim(), {
    wait: SEARCH_DEBOUNCE_MS,
  });
  const [expandMode, setExpandMode] = useBAISettingUserState(
    'schedulingHistoryExpandMode',
  );
  const [columnOverrides, setColumnOverrides] = useBAISettingUserState(
    'table_column_overrides.DeploymentEvents',
  );
  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionState({ current: 1, pageSize: 10 });

  const queryVariables: DeploymentEventListQuery['variables'] = {
    scope: { deploymentId },
    filter: debouncedSearch
      ? { message: { iContains: debouncedSearch } }
      : null,
    orderBy: [{ field: 'UPDATED_AT', direction: 'DESC' }],
    limit: baiPaginationOption.limit,
    offset: baiPaginationOption.offset,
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
          setTablePaginationOption({ current: 1 });
        }}
      />
      {/* TODO(needs-backend): the history records no auto-scaling rule changes,
          access token expiry or the revision a row applied, so none is shown (#12029). */}
      {/* No sideways scroll in a half-width card: the other columns get fixed
          widths and the message wraps in the rest. */}
      <BAIDeploymentSchedulingHistoryTable
        scroll={{}}
        textOverflow="wrap"
        loading={deferredQueryVariables !== queryVariables}
        expandMode={expandMode ?? undefined}
        onExpandModeChange={setExpandMode}
        tableSettings={{
          columnOverrides,
          onColumnOverridesChange: setColumnOverrides,
        }}
        customizeColumns={(columns) =>
          columns.map((column) => {
            if (column.key === 'message') {
              return { ...column, minWidth: 160 };
            }
            if (column.key === 'updatedAt') {
              return {
                ...column,
                width: 120,
                render: (value: string) => (
                  <BAIText title={dayjs(value).format('ll LTS')}>
                    {dayjs(value).fromNow()}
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
          pageSize: tablePaginationOption.pageSize,
          current: tablePaginationOption.current,
          total: histories?.count ?? 0,
          onChange: (current, pageSize) => {
            setTablePaginationOption({ current, pageSize });
          },
        }}
        schedulingHistoryFrgmt={histories?.edges.map((edge) => edge.node) ?? []}
      />
    </BAIFlex>
  );
};

export default DeploymentEventList;
