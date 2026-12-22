/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import { BAIObjectStorageSelectQuery } from '../../__generated__/BAIObjectStorageSelectQuery.graphql';
import { BAIObjectStorageSelectValueQuery } from '../../__generated__/BAIObjectStorageSelectValueQuery.graphql';
import useDebouncedDeferredValue from '../../helper/useDebouncedDeferredValue';
import { useControllableValue } from '../../hooks';
import { useLazyPaginatedQuery } from '../../hooks/usePaginatedQuery';
import BAIComplexSelect, {
  type BAIComplexSelectProps,
  type BAIComplexSelectValue,
} from '../BAIComplexSelect';
import * as _ from 'lodash-es';
import { useDeferredValue, useState } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

export type AstryxObjectStorageNode = NonNullable<
  NonNullable<
    BAIObjectStorageSelectQuery['response']['objectStorages']
  >['edges'][number]
>['node'];

export interface BAIObjectStorageSelectProps extends Omit<
  BAIComplexSelectProps,
  | 'options'
  | 'value'
  | 'onChange'
  | 'searchValue'
  | 'onSearch'
  | 'total'
  | 'multiple'
> {
  /** Plain key, as the antd `BAIObjectStorageSelect` exposes. */
  value?: string | null;
  onChange?: (value: string | undefined) => void;
  fetchKey?: string;
}

const BAIObjectStorageSelect: React.FC<BAIObjectStorageSelectProps> = ({
  fetchKey,
  isLoading,
  ...selectProps
}) => {
  'use memo';
  const [controllableValue, setControllableValue] = useControllableValue<
    string | null | undefined
  >(selectProps as Record<string, unknown>, {
    valuePropName: 'value',
    trigger: 'onChange',
  });
  const [controllableOpen, setControllableOpen] = useControllableValue<boolean>(
    selectProps as Record<string, unknown>,
    {
      valuePropName: 'open',
      trigger: 'onOpenChange',
    },
  );

  const deferredOpen = useDeferredValue(controllableOpen);
  const [searchStr, setSearchStr] = useState<string>('');
  const debouncedDeferredValue = useDebouncedDeferredValue(searchStr);

  // Deferred so a fresh selection does not immediately re-run the value query.
  const deferredControllableValue = useDeferredValue(controllableValue);
  const skipSelected = !deferredControllableValue;

  const { objectStorage: selectedObjectStorage } =
    useLazyLoadQuery<BAIObjectStorageSelectValueQuery>(
      graphql`
        query BAIObjectStorageSelectValueQuery(
          $id: ID!
          $skipSelected: Boolean!
        ) {
          objectStorage(id: $id) @skip(if: $skipSelected) {
            id
            name
          }
        }
      `,
      {
        id: deferredControllableValue ?? '',
        skipSelected,
      },
      {
        fetchPolicy: !skipSelected ? 'store-or-network' : 'store-only',
        fetchKey,
      },
    );

  const {
    paginationData,
    result: { objectStorages },
    loadNext,
    isLoadingNext,
  } = useLazyPaginatedQuery<
    BAIObjectStorageSelectQuery,
    AstryxObjectStorageNode
  >(
    graphql`
      query BAIObjectStorageSelectQuery($offset: Int!, $limit: Int!) {
        objectStorages(offset: $offset, limit: $limit) {
          count
          edges {
            node {
              id
              name
            }
          }
        }
      }
    `,
    // Preserved verbatim from the antd original — do not widen the page size.
    { limit: 1 },
    {},
    {
      fetchKey,
      fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
    },
    {
      getTotal: (r) => r.objectStorages?.count ?? undefined,
      getItem: (r) => r.objectStorages?.edges?.map((edge) => edge?.node),
      getId: (item) => item?.id,
    },
  );

  const options = _.compact(
    _.map(paginationData, (item) => {
      const key = item?.id;
      return key
        ? {
            value: key,
            label: item?.name ?? key,
          }
        : null;
    }),
  );

  const labeledValue: BAIComplexSelectValue = deferredControllableValue
    ? {
        label:
          selectedObjectStorage?.id === deferredControllableValue
            ? (selectedObjectStorage?.name ?? deferredControllableValue)
            : deferredControllableValue,
        value: deferredControllableValue,
      }
    : null;

  return (
    <BAIComplexSelect
      placeholder="Select Storage"
      {...selectProps}
      isLoading={
        isLoading ||
        controllableValue !== deferredControllableValue ||
        searchStr !== debouncedDeferredValue
      }
      isLoadingNext={isLoadingNext}
      total={objectStorages?.count ?? undefined}
      options={options}
      value={labeledValue}
      onChange={(next) => {
        const picked = _.isArray(next) ? next[0] : next;
        setControllableValue(picked?.value, undefined);
      }}
      searchValue={searchStr}
      onSearch={setSearchStr}
      onOpenChange={setControllableOpen}
      endReached={loadNext}
    />
  );
};

export default BAIObjectStorageSelect;
