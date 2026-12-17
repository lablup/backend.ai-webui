/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 BAIObjectStorageSelect: object storage picker over `adminArtifactStorages`
 (superadmin, monitor), built on `BAIComplexSelect`. Single-select. The value
 is the artifact storage `entityId` (UUID); the label is its name.
*/
import { BAIObjectStorageSelectQuery } from '../../__generated__/BAIObjectStorageSelectQuery.graphql';
import { BAIObjectStorageSelectValueQuery } from '../../__generated__/BAIObjectStorageSelectValueQuery.graphql';
import useDebouncedDeferredValue from '../../helper/useDebouncedDeferredValue';
import { useControllableValue } from '../../hooks';
import { useLazyOffsetPageQuery } from '../../hooks/usePaginatedQuery';
import BAIComplexSelect, {
  type BAIComplexSelectProps,
  type BAIComplexSelectValue,
} from '../BAIComplexSelect';
import * as _ from 'lodash-es';
import { useDeferredValue, useState } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

export type AstryxObjectStorageNode = NonNullable<
  BAIObjectStorageSelectQuery['response']['adminArtifactStorages']
>['items'][number];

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
  /** Artifact storage `entityId` (UUID). */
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

  const { artifactStorage: selectedObjectStorage } =
    useLazyLoadQuery<BAIObjectStorageSelectValueQuery>(
      graphql`
        query BAIObjectStorageSelectValueQuery(
          $id: UUID!
          $skipSelected: Boolean!
        ) {
          artifactStorage(id: $id) @skip(if: $skipSelected) {
            id
            entityId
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
    result: { adminArtifactStorages },
    loadNext,
    isLoadingNext,
  } = useLazyOffsetPageQuery<
    BAIObjectStorageSelectQuery,
    AstryxObjectStorageNode
  >(
    graphql`
      query BAIObjectStorageSelectQuery(
        $offset: Int!
        $limit: Int!
        $filter: AdminArtifactStorageFilter
        $orderBy: [ArtifactStorageOrderBy!]
      ) {
        adminArtifactStorages(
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
      filter: debouncedDeferredValue
        ? { name: { iContains: debouncedDeferredValue } }
        : null,
      orderBy: [{ name: 'ASC' }],
    },
    {
      fetchKey,
      fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
    },
    { getPage: (r) => r.adminArtifactStorages },
  );

  const options = _.map(paginationData, (item) => ({
    value: item.entityId,
    label: item.name,
  }));

  const labeledValue: BAIComplexSelectValue = deferredControllableValue
    ? {
        label:
          selectedObjectStorage?.entityId === deferredControllableValue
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
      total={adminArtifactStorages?.totalCount}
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
