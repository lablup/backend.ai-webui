/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 BAIProjectSelect: project picker over `myProjects`, the projects the caller
 belongs to, built on `BAIComplexSelect`. The value is the project `entityId`
 (UUID); the label is its name. `BAIAdminProjectSelect` lists every project.
*/
import { BAIProjectSelectPaginatedQuery } from '../../__generated__/BAIProjectSelectPaginatedQuery.graphql';
import { BAIProjectSelectValueQuery } from '../../__generated__/BAIProjectSelectValueQuery.graphql';
import { combineFilters } from '../../helper';
import useDebouncedDeferredValue from '../../helper/useDebouncedDeferredValue';
import { useControllableValue, useFetchKey } from '../../hooks';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import { useLazyOffsetPageQuery } from '../../hooks/usePaginatedQuery';
import BAIComplexSelect, {
  type BAIComplexSelectProps,
  type BAIComplexSelectValue,
  type BAILabeledValue,
} from '../BAIComplexSelect';
import * as _ from 'lodash-es';
import {
  useDeferredValue,
  useImperativeHandle,
  useState,
  useTransition,
} from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

export type BAIProjectSelectFilter = NonNullable<
  BAIProjectSelectPaginatedQuery['variables']['filter']
>;

export type AstryxProjectNode = NonNullable<
  BAIProjectSelectPaginatedQuery['response']['myProjects']
>['items'][number];

export interface BAIProjectSelectRef {
  refetch: () => void;
}

export interface BAIProjectSelectProps extends Omit<
  BAIComplexSelectProps,
  'options' | 'value' | 'onChange' | 'searchValue' | 'onSearch' | 'total'
> {
  /** Project `entityId` (UUID) or UUIDs. */
  value?: string | Array<string> | null;
  onChange?: (value: string | Array<string> | undefined) => void;
  /** The search term owns `name`. */
  filter?: BAIProjectSelectFilter;
  ref?: React.Ref<BAIProjectSelectRef>;
}

const BAIProjectSelect: React.FC<BAIProjectSelectProps> = ({
  filter,
  multiple = false,
  isLoading,
  ref,
  ...selectProps
}) => {
  'use memo';
  const { t } = useBAIi18n();
  const [controllableValue, setControllableValue] = useControllableValue<
    string | Array<string> | null | undefined
  >(selectProps as Record<string, unknown>, {
    valuePropName: 'value',
    trigger: 'onChange',
  });
  const [controllableOpen, setControllableOpen] = useControllableValue<boolean>(
    selectProps as Record<string, unknown>,
    {
      valuePropName: 'open',
      trigger: 'onOpenChange',
      defaultValuePropName: 'defaultOpen',
    },
  );

  const deferredOpen = useDeferredValue(controllableOpen);
  const [searchStr, setSearchStr] = useState<string>('');
  const debouncedDeferredValue = useDebouncedDeferredValue(searchStr);
  const [isPendingRefetch, startRefetchTransition] = useTransition();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredFetchKey = useDeferredValue(fetchKey);

  // Deferred so a fresh selection does not immediately re-run the value query.
  const deferredControllableValue = useDeferredValue(controllableValue);
  const selectedKeys = _.compact(_.castArray(deferredControllableValue ?? []));

  const { myProjects: selectedProjects } =
    useLazyLoadQuery<BAIProjectSelectValueQuery>(
      graphql`
        query BAIProjectSelectValueQuery(
          $selectedFilter: ScopedProjectFilter
          $limit: Int!
          $skipSelected: Boolean!
        ) {
          myProjects(filter: $selectedFilter, limit: $limit)
            @skip(if: $skipSelected) {
            items {
              id
              entityId
              name
            }
          }
        }
      `,
      {
        selectedFilter: combineFilters<BAIProjectSelectFilter>([
          { entityId: { in: selectedKeys } },
          filter,
        ]),
        limit: Math.max(selectedKeys.length, 1),
        skipSelected: selectedKeys.length === 0,
      },
      {
        fetchPolicy: selectedKeys.length ? 'store-or-network' : 'store-only',
        fetchKey: deferredFetchKey,
      },
    );

  const { paginationData, result, loadNext, isLoadingNext } =
    useLazyOffsetPageQuery<BAIProjectSelectPaginatedQuery, AstryxProjectNode>(
      graphql`
        query BAIProjectSelectPaginatedQuery(
          $offset: Int!
          $limit: Int!
          $filter: ScopedProjectFilter
          $orderBy: [ProjectOrderBy!]
        ) {
          myProjects(
            offset: $offset
            limit: $limit
            filter: $filter
            orderBy: $orderBy
          ) {
            totalCount
            items {
              id
              entityId
              name
            }
          }
        }
      `,
      { limit: 10 },
      {
        filter: combineFilters<BAIProjectSelectFilter>([
          filter,
          debouncedDeferredValue
            ? { name: { iContains: debouncedDeferredValue } }
            : null,
        ]),
        orderBy: [{ createdAt: 'DESC' }],
      },
      {
        fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
        fetchKey: deferredFetchKey,
      },
      { getPage: (r) => r.myProjects },
    );

  useImperativeHandle(
    ref,
    () => ({
      refetch: () => {
        startRefetchTransition(() => {
          updateFetchKey();
        });
      },
    }),
    [updateFetchKey, startRefetchTransition],
  );

  const options = _.map(paginationData, (item) => ({
    value: item.entityId,
    label: item.name,
  }));

  const labeledValue: BAIComplexSelectValue = (() => {
    const labeled: Array<BAILabeledValue> = _.map(selectedKeys, (key) => {
      const project = _.find(
        selectedProjects?.items,
        (p) => p.entityId === key,
      );
      return { label: project?.name ?? key, value: key };
    });
    if (multiple) return labeled;
    return labeled[0] ?? null;
  })();

  return (
    <BAIComplexSelect
      placeholder={t('comp:BAIProjectSelect.SelectProject')}
      {...selectProps}
      multiple={multiple}
      isLoading={
        isLoading ||
        controllableValue !== deferredControllableValue ||
        searchStr !== debouncedDeferredValue ||
        isPendingRefetch
      }
      isLoadingNext={isLoadingNext}
      total={result.myProjects?.totalCount}
      options={options}
      value={labeledValue}
      onChange={(next) => {
        const keys = _.map(_.compact(_.castArray(next ?? [])), (v) => v.value);
        setControllableValue(multiple ? keys : keys[0], undefined);
      }}
      searchValue={searchStr}
      onSearch={setSearchStr}
      onOpenChange={setControllableOpen}
      endReached={loadNext}
    />
  );
};

export default BAIProjectSelect;
