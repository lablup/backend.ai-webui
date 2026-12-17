/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 BAIAdminResourceGroupSelect: resource group picker over `adminResourceGroups`
 (superadmin, monitor), built on `BAIComplexSelect`. The value is the resource
 group `entityId` (UUID); the label is its name.
*/
import {
  AdminResourceGroupFilter,
  BAIAdminResourceGroupSelectPaginatedQuery,
} from '../../__generated__/BAIAdminResourceGroupSelectPaginatedQuery.graphql';
import { BAIAdminResourceGroupSelectValueQuery } from '../../__generated__/BAIAdminResourceGroupSelectValueQuery.graphql';
import { combineFilters } from '../../helper';
import useDebouncedDeferredValue from '../../helper/useDebouncedDeferredValue';
import { useControllableValue } from '../../hooks';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import { useLazyOffsetPageQuery } from '../../hooks/usePaginatedQuery';
import BAIComplexSelect, {
  type BAIComplexSelectProps,
  type BAIComplexSelectValue,
} from '../BAIComplexSelect';
import * as _ from 'lodash-es';
import { useDeferredValue, useState } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

export type BAIAdminResourceGroupSelectFilter = AdminResourceGroupFilter;

type AdminResourceGroupNode = NonNullable<
  BAIAdminResourceGroupSelectPaginatedQuery['response']['adminResourceGroups']
>['items'][number];

export interface BAIAdminResourceGroupSelectProps extends Omit<
  BAIComplexSelectProps,
  'options' | 'value' | 'onChange' | 'searchValue' | 'onSearch' | 'total'
> {
  /** Resource group `entityId` (UUID) or UUIDs. */
  value?: string | Array<string> | null;
  onChange?: (value: string | Array<string> | undefined) => void;
  filter?: BAIAdminResourceGroupSelectFilter;
  open?: boolean;
  defaultOpen?: boolean;
}

const PAGE_SIZE = 10;

const BAIAdminResourceGroupSelect: React.FC<
  BAIAdminResourceGroupSelectProps
> = ({ filter, multiple = false, isLoading, ...selectProps }) => {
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

  // Deferred so a fresh selection does not immediately re-run the value query.
  const deferredControllableValue = useDeferredValue(controllableValue);
  const selectedKeys = _.compact(_.castArray(deferredControllableValue ?? []));

  // The trigger reads its text from the VALUE, and a resource group chosen on
  // page 1 is not in `options` once `loadNext` paged past it.
  const selected = useLazyLoadQuery<BAIAdminResourceGroupSelectValueQuery>(
    graphql`
      query BAIAdminResourceGroupSelectValueQuery(
        $selectedFilter: AdminResourceGroupFilter
        $limit: Int!
        $skipSelected: Boolean!
      ) {
        adminResourceGroups(filter: $selectedFilter, limit: $limit)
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
      selectedFilter: { entityId: { in: selectedKeys } },
      limit: Math.max(selectedKeys.length, 1),
      skipSelected: selectedKeys.length === 0,
    },
    {
      fetchPolicy: selectedKeys.length > 0 ? 'store-or-network' : 'store-only',
    },
  );

  const { paginationData, result, loadNext, isLoadingNext } =
    useLazyOffsetPageQuery<
      BAIAdminResourceGroupSelectPaginatedQuery,
      AdminResourceGroupNode
    >(
      graphql`
        query BAIAdminResourceGroupSelectPaginatedQuery(
          $offset: Int!
          $limit: Int!
          $filter: AdminResourceGroupFilter
          $orderBy: [ResourceGroupOrderBy!]
        ) {
          adminResourceGroups(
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
      { limit: PAGE_SIZE },
      {
        filter: combineFilters<BAIAdminResourceGroupSelectFilter>([
          filter,
          debouncedDeferredValue
            ? { name: { iContains: debouncedDeferredValue } }
            : null,
        ]),
        orderBy: [{ name: 'ASC' }],
      },
      {
        fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
      },
      { getPage: (r) => r.adminResourceGroups },
    );

  const options = _.map(paginationData, (item) => ({
    value: item.entityId,
    label: item.name,
  }));

  const nameByKey = new Map(
    _.map(
      selected.adminResourceGroups?.items,
      (item) => [item.entityId, item.name] as const,
    ),
  );
  const labeled = _.map(selectedKeys, (key) => ({
    label: nameByKey.get(key) ?? key,
    value: key,
  }));
  const labeledValue: BAIComplexSelectValue = multiple
    ? labeled
    : (labeled[0] ?? null);

  return (
    <BAIComplexSelect
      placeholder={t('comp:BAIAdminResourceGroupSelect.PlaceHolder')}
      {...selectProps}
      multiple={multiple}
      isLoading={
        isLoading ||
        (!!controllableOpen && !deferredOpen) ||
        controllableValue !== deferredControllableValue ||
        searchStr !== debouncedDeferredValue
      }
      isLoadingNext={isLoadingNext}
      total={result.adminResourceGroups?.totalCount}
      options={options}
      value={labeledValue}
      onChange={(next) => {
        const keys = _.map(_.compact(_.castArray(next ?? [])), 'value');
        setControllableValue(multiple ? keys : keys[0]);
      }}
      searchValue={searchStr}
      onSearch={setSearchStr}
      onOpenChange={setControllableOpen}
      endReached={loadNext}
    />
  );
};

export default BAIAdminResourceGroupSelect;
