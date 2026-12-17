/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 BAIAdminContainerRegistrySelect: container registry namespace picker over
 `adminContainerRegistryNamespaces` (superadmin, monitor). The value is the
 namespace `entityId` (UUID); the label is "registry name - namespace".
*/
import { BAIAdminContainerRegistrySelectPaginatedQuery } from '../../__generated__/BAIAdminContainerRegistrySelectPaginatedQuery.graphql';
import { BAIAdminContainerRegistrySelectValueQuery } from '../../__generated__/BAIAdminContainerRegistrySelectValueQuery.graphql';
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

export type BAIAdminContainerRegistrySelectFilter = NonNullable<
  BAIAdminContainerRegistrySelectPaginatedQuery['variables']['filter']
>;

export type AstryxContainerRegistryNode = NonNullable<
  BAIAdminContainerRegistrySelectPaginatedQuery['response']['adminContainerRegistryNamespaces']
>['items'][number];

export interface BAIAdminContainerRegistrySelectRef {
  refetch: () => void;
}

export interface BAIAdminContainerRegistrySelectProps extends Omit<
  BAIComplexSelectProps,
  'options' | 'value' | 'onChange' | 'searchValue' | 'onSearch' | 'total'
> {
  /** Container registry namespace `entityId` (UUID) or UUIDs. */
  value?: string | Array<string> | null;
  onChange?: (value: string | Array<string> | undefined) => void;
  /** The search term owns `namespace`. */
  filter?: BAIAdminContainerRegistrySelectFilter;
  open?: boolean;
  defaultOpen?: boolean;
  ref?: React.Ref<BAIAdminContainerRegistrySelectRef>;
}

const BAIAdminContainerRegistrySelect: React.FC<
  BAIAdminContainerRegistrySelectProps
> = ({ filter, multiple = false, isLoading, ref, ...selectProps }) => {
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

  /**
   * The selected-key -> label resolution query. In antd this was a NICETY
   * (antd renders the raw value when no option matches); on Astryx it is
   * MANDATORY infrastructure — the trigger reads its text from the VALUE,
   * and a value chosen on page 1 is not in `options` after `loadNext` has
   * paged past it.
   */
  const { adminContainerRegistryNamespaces: selectedNamespaces } =
    useLazyLoadQuery<BAIAdminContainerRegistrySelectValueQuery>(
      graphql`
        query BAIAdminContainerRegistrySelectValueQuery(
          $selectedFilter: AdminContainerRegistryNamespaceFilter
          $limit: Int!
          $skipSelected: Boolean!
        ) {
          adminContainerRegistryNamespaces(
            orderBy: [{ namespace: ASC }]
            filter: $selectedFilter
            limit: $limit
          ) @skip(if: $skipSelected) {
            items {
              id
              entityId
              namespace
              registry {
                registryName
              }
            }
          }
        }
      `,
      {
        selectedFilter: combineFilters<BAIAdminContainerRegistrySelectFilter>([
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
    useLazyOffsetPageQuery<
      BAIAdminContainerRegistrySelectPaginatedQuery,
      AstryxContainerRegistryNode
    >(
      graphql`
        query BAIAdminContainerRegistrySelectPaginatedQuery(
          $offset: Int!
          $limit: Int!
          $filter: AdminContainerRegistryNamespaceFilter
          $orderBy: [ContainerRegistryNamespaceOrderBy!]
        ) {
          adminContainerRegistryNamespaces(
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
              registry {
                registryName
              }
            }
          }
        }
      `,
      { limit: 10 },
      {
        filter: combineFilters<BAIAdminContainerRegistrySelectFilter>([
          filter,
          debouncedDeferredValue
            ? { namespace: { iContains: debouncedDeferredValue } }
            : null,
        ]),
        orderBy: [{ namespace: 'ASC' }],
      },
      {
        fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
        fetchKey: deferredFetchKey,
      },
      { getPage: (r) => r.adminContainerRegistryNamespaces },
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

  const formatLabel = (
    node:
      | { namespace: string; registry?: { registryName: string } | null }
      | null
      | undefined,
  ) =>
    node?.registry
      ? `${node.registry.registryName} - ${node.namespace}`
      : (node?.namespace ?? '');

  const options = _.map(paginationData, (item) => ({
    value: item.entityId,
    label: formatLabel(item),
  }));

  /** Plain keys -> labelInValue, resolving each label where we can. */
  const labeledValue: BAIComplexSelectValue = (() => {
    const labeled: Array<BAILabeledValue> = _.map(selectedKeys, (key) => {
      const node = _.find(
        selectedNamespaces?.items,
        (item) => item.entityId === key,
      );
      return { label: node ? formatLabel(node) : key, value: key };
    });
    if (multiple) return labeled;
    return labeled[0] ?? null;
  })();

  return (
    <BAIComplexSelect
      placeholder={t(
        'comp:BAIAdminContainerRegistrySelect.SelectContainerRegistry',
      )}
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
      total={result.adminContainerRegistryNamespaces?.totalCount}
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

export default BAIAdminContainerRegistrySelect;
