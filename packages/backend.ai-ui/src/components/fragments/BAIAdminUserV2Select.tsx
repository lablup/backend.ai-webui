/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 User picker on `adminUsers` (superadmin, monitor). The value is the email, or
 the user `entityId` (UUID) under `valuePropName="id"`. The filter is an
 `AdminUserFilter`.
*/
import { BAIAdminUserV2SelectPaginatedQuery } from '../../__generated__/BAIAdminUserV2SelectPaginatedQuery.graphql';
import { BAIAdminUserV2SelectValueQuery } from '../../__generated__/BAIAdminUserV2SelectValueQuery.graphql';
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

export type BAIAdminUserV2SelectFilter = NonNullable<
  BAIAdminUserV2SelectPaginatedQuery['variables']['filter']
>;

export type AdminUserV2Node = NonNullable<
  BAIAdminUserV2SelectPaginatedQuery['response']['adminUsers']
>['items'][number];

export interface BAIAdminUserV2SelectRef {
  refetch: () => void;
}

export interface BAIAdminUserV2SelectProps extends Omit<
  BAIComplexSelectProps,
  'options' | 'value' | 'onChange' | 'searchValue' | 'onSearch' | 'total'
> {
  /** Plain key(s): the email, or the user `entityId` (UUID) under `valuePropName="id"`. */
  value?: string | Array<string> | null;
  /**
   * P3C-1: the second `option` argument carries the labelInValue pair(s), so a
   * caller can show the email while the raw UUID goes into a mutation input.
   */
  onChange?: (
    value: string | Array<string> | undefined,
    option?: BAILabeledValue | Array<BAILabeledValue>,
  ) => void;
  filter?: BAIAdminUserV2SelectFilter;
  excludeInactive?: boolean;
  valuePropName?: 'id' | 'email';
  open?: boolean;
  defaultOpen?: boolean;
  ref?: React.Ref<BAIAdminUserV2SelectRef>;
}

const BAIAdminUserV2Select: React.FC<BAIAdminUserV2SelectProps> = ({
  filter: filterFromProps,
  excludeInactive = false,
  valuePropName = 'email',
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

  // `AdminUserFilter` has no merge semantics of its own — combine through `AND`.
  const baseFilter = combineFilters<BAIAdminUserV2SelectFilter>([
    excludeInactive ? { isActive: true } : null,
    filterFromProps,
  ]);

  // Deferred so a fresh selection does not immediately re-run the value query.
  const deferredControllableValue = useDeferredValue(controllableValue);
  const selectedKeys = _.compact(_.castArray(deferredControllableValue ?? []));

  /**
   * The selected-key -> label resolution query. Mandatory on Astryx (the
   * trigger reads its text from the VALUE, and a value chosen on page 1 is
   * not in `options` after `loadNext` has paged past it). Under
   * `valuePropName="email"` the key already IS the label, and `StringFilter`
   * has no `in` for emails, so the query is skipped outright.
   */
  const shouldResolveSelected =
    valuePropName === 'id' && selectedKeys.length > 0;
  const { adminUsers: selectedUsers } =
    useLazyLoadQuery<BAIAdminUserV2SelectValueQuery>(
      graphql`
        query BAIAdminUserV2SelectValueQuery(
          $selectedFilter: AdminUserFilter
          $limit: Int!
          $skipSelected: Boolean!
        ) {
          adminUsers(filter: $selectedFilter, limit: $limit)
            @skip(if: $skipSelected) {
            items {
              id
              entityId
              email
            }
          }
        }
      `,
      {
        selectedFilter: shouldResolveSelected
          ? combineFilters<BAIAdminUserV2SelectFilter>([
              { entityId: { in: selectedKeys } },
              baseFilter,
            ])
          : null,
        limit: Math.max(selectedKeys.length, 1),
        skipSelected: !shouldResolveSelected,
      },
      {
        fetchPolicy: shouldResolveSelected ? 'store-or-network' : 'store-only',
        fetchKey: deferredFetchKey,
      },
    );

  const { paginationData, result, loadNext, isLoadingNext } =
    useLazyOffsetPageQuery<BAIAdminUserV2SelectPaginatedQuery, AdminUserV2Node>(
      graphql`
        query BAIAdminUserV2SelectPaginatedQuery(
          $offset: Int!
          $limit: Int!
          $filter: AdminUserFilter
          $orderBy: [UserOrderBy!]
        ) {
          adminUsers(
            offset: $offset
            limit: $limit
            filter: $filter
            orderBy: $orderBy
          ) {
            totalCount
            items {
              id
              entityId
              username
              email
              fullName
            }
          }
        }
      `,
      { limit: 10 },
      {
        filter: combineFilters<BAIAdminUserV2SelectFilter>([
          baseFilter,
          debouncedDeferredValue
            ? { email: { iContains: debouncedDeferredValue } }
            : null,
        ]),
        orderBy: [{ email: 'ASC' }],
      },
      {
        // P26-6: the open state comes back out of the Astryx popup.
        fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
        fetchKey: deferredFetchKey,
      },
      { getPage: (r) => r.adminUsers },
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

  const keyOfNode = (
    node: { entityId: string; email?: string | null } | null | undefined,
  ): string | undefined => {
    if (!node) return undefined;
    return valuePropName === 'id' ? node.entityId : (node.email ?? undefined);
  };

  const options = _.compact(
    _.map(paginationData, (item) => {
      const key = keyOfNode(item);
      return key
        ? {
            value: key,
            label: item?.email ?? key,
            description: item?.fullName ?? undefined,
          }
        : null;
    }),
  );

  /** Plain keys -> labelInValue, resolving each label where we can. */
  const labeledValue: BAIComplexSelectValue = (() => {
    const emailByKey = new Map(
      _.compact(
        _.map(selectedUsers?.items, (user) => {
          const key = keyOfNode(user);
          return key ? ([key, user.email] as const) : null;
        }),
      ),
    );
    const labeled: Array<BAILabeledValue> = _.map(selectedKeys, (key) => {
      // Echoing the key as its own label is the antd fallback, made explicit.
      return { label: emailByKey.get(key) ?? key, value: key };
    });
    if (multiple) return labeled;
    return labeled[0] ?? null;
  })();

  return (
    <BAIComplexSelect
      placeholder={t('comp:BAIUserSelect.SelectUser')}
      {...selectProps}
      multiple={multiple}
      isLoading={
        isLoading ||
        controllableValue !== deferredControllableValue ||
        controllableOpen !== deferredOpen ||
        searchStr !== debouncedDeferredValue ||
        isPendingRefetch
      }
      isLoadingNext={isLoadingNext}
      total={result.adminUsers?.totalCount}
      options={options}
      value={labeledValue}
      onChange={(next) => {
        const labeled = _.compact(_.castArray(next ?? []));
        const keys = _.map(labeled, (v) => v.value);
        // P3C-1: second argument carries the labelInValue pair(s).
        setControllableValue(
          multiple ? keys : keys[0],
          multiple ? labeled : labeled[0],
        );
      }}
      searchValue={searchStr}
      onSearch={setSearchStr}
      onOpenChange={setControllableOpen}
      endReached={loadNext}
    />
  );
};

export default BAIAdminUserV2Select;
