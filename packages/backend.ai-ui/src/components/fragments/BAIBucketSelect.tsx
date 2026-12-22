/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import { BAIBucketSelectQuery } from '../../__generated__/BAIBucketSelectQuery.graphql';
import useDebouncedDeferredValue from '../../helper/useDebouncedDeferredValue';
import { useControllableValue } from '../../hooks';
import { useLazyPaginatedQuery } from '../../hooks/usePaginatedQuery';
import BAIComplexSelect, {
  type BAIComplexSelectProps,
  type BAIComplexSelectValue,
  type BAILabeledValue,
} from '../BAIComplexSelect';
import * as _ from 'lodash-es';
import { useDeferredValue, useState } from 'react';
import { graphql } from 'react-relay';

export interface BAIBucketSelectProps extends Omit<
  BAIComplexSelectProps,
  'options' | 'value' | 'onChange' | 'searchValue' | 'onSearch' | 'total'
> {
  objectStorageId: string;
  fetchKey?: string;
  /** Plain key(s), as the antd `BAIBucketSelect` exposes. */
  value?: string | Array<string> | null;
  onChange?: (value: string | Array<string> | undefined) => void;
}

const BAIBucketSelect: React.FC<BAIBucketSelectProps> = ({
  objectStorageId,
  fetchKey,
  multiple = false,
  isLoading,
  ...selectProps
}) => {
  'use memo';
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

  const deferredControllableValue = useDeferredValue(controllableValue);
  const selectedKeys = _.compact(_.castArray(deferredControllableValue ?? []));

  const {
    paginationData,
    result: { objectStorage },
    loadNext,
    isLoadingNext,
  } = useLazyPaginatedQuery<
    BAIBucketSelectQuery,
    NonNullable<
      NonNullable<
        BAIBucketSelectQuery['response']['objectStorage']
      >['namespaces']
    >['edges'][number]
  >(
    graphql`
      query BAIBucketSelectQuery(
        $offset: Int!
        $limit: Int!
        $objectStorageId: ID!
        $first: Int
        $last: Int
        $before: String
        $after: String
      ) {
        objectStorage(id: $objectStorageId) {
          namespaces(
            offset: $offset
            limit: $limit
            first: $first
            last: $last
            before: $before
            after: $after
          ) {
            count
            edges {
              node {
                id
                namespace
              }
            }
          }
        }
      }
    `,
    {
      limit: 1,
    },
    {
      objectStorageId,
      first: null,
      last: null,
      before: null,
      after: null,
    },
    {
      fetchKey,
      fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
    },
    {
      getTotal: (result) => result.objectStorage?.namespaces?.count,
      getItem: (result) => result.objectStorage?.namespaces?.edges,
      getId: (item) => item?.node.id,
    },
  );

  // id-valued: the raw Relay node id, exactly as the antd original used it
  // (never converted via `toLocalId`).
  const options = _.compact(
    _.map(paginationData, (item) => {
      const key = item?.node?.id;
      return key ? { value: key, label: item?.node?.namespace ?? key } : null;
    }),
  );

  const labeledValue: BAIComplexSelectValue = (() => {
    const labeled: Array<BAILabeledValue> = _.map(selectedKeys, (key) => {
      const edge = _.find(paginationData, (item) => item?.node?.id === key);
      return { label: edge?.node?.namespace ?? key, value: key };
    });
    if (multiple) return labeled;
    return labeled[0] ?? null;
  })();

  return (
    <BAIComplexSelect
      {...selectProps}
      multiple={multiple}
      isLoading={
        isLoading ||
        controllableValue !== deferredControllableValue ||
        searchStr !== debouncedDeferredValue
      }
      isLoadingNext={isLoadingNext}
      total={objectStorage?.namespaces?.count ?? undefined}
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

export default BAIBucketSelect;
