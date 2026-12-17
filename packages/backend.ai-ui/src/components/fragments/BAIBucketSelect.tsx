/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 BAIBucketSelect: bucket (storage namespace) picker over
 `adminStorageNamespaces` (superadmin, monitor) of one object storage, built
 on `BAIComplexSelect`. `objectStorageId` is the artifact storage `entityId`
 (UUID). The value is the storage namespace `entityId` (UUID); the label is
 its namespace.
*/
import { BAIBucketSelectQuery } from '../../__generated__/BAIBucketSelectQuery.graphql';
import useDebouncedDeferredValue from '../../helper/useDebouncedDeferredValue';
import { useControllableValue } from '../../hooks';
import { useLazyOffsetPageQuery } from '../../hooks/usePaginatedQuery';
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
  /** Artifact storage `entityId` (UUID). */
  objectStorageId: string;
  fetchKey?: string;
  /** Storage namespace `entityId` (UUID) or UUIDs. */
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
    result: { adminStorageNamespaces },
    loadNext,
    isLoadingNext,
  } = useLazyOffsetPageQuery<
    BAIBucketSelectQuery,
    NonNullable<
      BAIBucketSelectQuery['response']['adminStorageNamespaces']
    >['items'][number]
  >(
    graphql`
      query BAIBucketSelectQuery(
        $offset: Int!
        $limit: Int!
        $filter: AdminStorageNamespaceFilter
        $orderBy: [StorageNamespaceOrderBy!]
      ) {
        adminStorageNamespaces(
          offset: $offset
          limit: $limit
          filter: $filter
          orderBy: $orderBy
        ) {
          totalCount
          items {
            id
            entityId
            namespace
          }
        }
      }
    `,
    { limit: 10 },
    {
      filter: {
        artifactStorageId: { equals: objectStorageId },
        ...(debouncedDeferredValue
          ? { namespace: { iContains: debouncedDeferredValue } }
          : {}),
      },
      orderBy: [{ namespace: 'ASC' }],
    },
    {
      fetchKey,
      fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
    },
    { getPage: (r) => r.adminStorageNamespaces },
  );

  const options = _.map(paginationData, (item) => ({
    value: item.entityId,
    label: item.namespace,
  }));

  /**
   * Plain keys -> labelInValue. There is no value-resolution query, so only
   * keys in the loaded window get their namespace as the label; any other key
   * echoes itself.
   */
  const labeledValue: BAIComplexSelectValue = (() => {
    const labeled: Array<BAILabeledValue> = _.map(selectedKeys, (key) => {
      const item = _.find(paginationData, { entityId: key });
      return { label: item?.namespace ?? key, value: key };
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
      total={adminStorageNamespaces?.totalCount}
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
