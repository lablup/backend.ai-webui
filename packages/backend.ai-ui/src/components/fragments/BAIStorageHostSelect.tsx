/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 BAIStorageHostSelect: storage volume picker over `adminStorageVolumes`
 (superadmin, monitor), built on `BAIComplexSelect`. `mode="multiple"` is
 supported. The value is the storage volume `entityId` (UUID); the label is
 its name.
*/
import { BAIStorageHostSelectPaginatedQuery } from '../../__generated__/BAIStorageHostSelectPaginatedQuery.graphql';
import { BAIStorageHostSelectValueQuery } from '../../__generated__/BAIStorageHostSelectValueQuery.graphql';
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

export type BAIStorageHostSelectFilter = NonNullable<
  BAIStorageHostSelectPaginatedQuery['variables']['filter']
>;

export type StorageHostNode = NonNullable<
  BAIStorageHostSelectPaginatedQuery['response']['adminStorageVolumes']
>['items'][number];

export interface BAIStorageHostSelectRef {
  refetch: () => void;
}

export interface BAIStorageHostSelectProps extends Omit<
  BAIComplexSelectProps,
  'options' | 'value' | 'onChange' | 'searchValue' | 'onSearch' | 'total'
> {
  /** Storage volume `entityId` (UUID) or UUIDs. */
  value?: string | Array<string> | null;
  onChange?: (value: string | Array<string> | undefined) => void;
  /** The search term owns `name`. */
  filter?: BAIStorageHostSelectFilter;
  ref?: React.Ref<BAIStorageHostSelectRef>;
}

const BAIStorageHostSelect: React.FC<BAIStorageHostSelectProps> = ({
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

  // Defer query refetch to prevent flickering during user selection
  const deferredControllableValue = useDeferredValue(controllableValue);
  const selectedKeys = _.compact(_.castArray(deferredControllableValue ?? []));

  // ValueQuery: fetch selected storage hosts by id filter
  const { adminStorageVolumes: selectedStorageVolumes } =
    useLazyLoadQuery<BAIStorageHostSelectValueQuery>(
      graphql`
        query BAIStorageHostSelectValueQuery(
          $filter: AdminStorageVolumeFilter
          $limit: Int!
          $skipSelected: Boolean!
        ) {
          adminStorageVolumes(filter: $filter, limit: $limit)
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
        filter: { entityId: { in: selectedKeys } },
        limit: Math.max(selectedKeys.length, 1),
        skipSelected: selectedKeys.length === 0,
      },
      {
        fetchPolicy: selectedKeys.length ? 'store-or-network' : 'store-only',
        fetchKey: deferredFetchKey,
      },
    );

  const { paginationData, result, loadNext, isLoadingNext } =
    useLazyOffsetPageQuery<BAIStorageHostSelectPaginatedQuery, StorageHostNode>(
      graphql`
        query BAIStorageHostSelectPaginatedQuery(
          $offset: Int!
          $limit: Int!
          $filter: AdminStorageVolumeFilter
          $orderBy: [StorageVolumeOrderBy!]
        ) {
          adminStorageVolumes(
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
        filter: combineFilters<BAIStorageHostSelectFilter>([
          filter,
          debouncedDeferredValue
            ? { name: { iContains: debouncedDeferredValue } }
            : null,
        ]),
        orderBy: [{ name: 'ASC' }],
      },
      {
        fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
        fetchKey: deferredFetchKey,
      },
      { getPage: (r) => r.adminStorageVolumes },
    );

  // Expose refetch function through ref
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

  /** Plain keys -> labelInValue, resolving each label where we can. */
  const labeledValue: BAIComplexSelectValue = (() => {
    const labeled: Array<BAILabeledValue> = _.map(selectedKeys, (key) => {
      const item = _.find(selectedStorageVolumes?.items, { entityId: key });
      return { label: item?.name ?? key, value: key };
    });
    if (multiple) return labeled;
    return labeled[0] ?? null;
  })();

  return (
    <BAIComplexSelect
      placeholder={t('comp:BAIStorageHostSelect.SelectStorageHost')}
      {...selectProps}
      multiple={multiple}
      isLoading={
        isLoading ||
        // The open-driven `network-only` refetch is a deferred update and
        // raises no pending flag of its own (FR-3724). Only the opening
        // half counts; closing would flash the spinner for nothing.
        (!!controllableOpen && !deferredOpen) ||
        controllableValue !== deferredControllableValue ||
        searchStr !== debouncedDeferredValue ||
        isPendingRefetch
      }
      isLoadingNext={isLoadingNext}
      total={result.adminStorageVolumes?.totalCount}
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

export default BAIStorageHostSelect;
