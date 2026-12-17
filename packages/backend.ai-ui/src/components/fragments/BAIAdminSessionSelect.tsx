/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 BAIAdminSessionSelect — ticket-27 Astryx sibling of the antd
 `BAIAdminSessionSelect` (Relay-paginated, id-valued select pattern B,
 following the recipe used across the Astryx migration).

 FRONTIER RULE (MIGRATION-SPEC §0 "번역 프런티어" / 래퍼 정책): the antd
 `BAIAdminSessionSelect` is NOT touched by this file. It keeps serving every
 unmigrated call site until a later ticket moves them over. This file is the
 Astryx-native sibling, and its OUTER value contract is deliberately the same
 plain key (`string` / `string[]`) the antd wrapper exposes — labelInValue
 lives strictly between the wrapper and `BAIComplexSelect`.

 PILOT-DECISIONs:
  - P26-6 The `open ? 'network-only' : 'store-only'` fetchPolicy switch is
    kept — `BAIComplexSelect.onOpenChange` re-exposes the open state that
    `ComplexSelector` otherwise keeps private.
  - P26-7 antd's `notFoundContent={<Skeleton.Input/>}` first-load placeholder
    is dropped: the empty state is the shared "No results" text.
  - The antd original's explicit `onChange?: (value, option: any) => void`
    override is dropped in favor of the single-argument plain-key contract
    used by every other Astryx sibling (`BAIUserSelect` included) — no
    call site of this new component can rely on the antd `option` argument.
  - This wrapper's antd original had no `optionRender`/`labelRender`, so
    there is no rich-content-to-`description` migration to record here.
*/
import { BAIAdminSessionSelectPaginatedQuery } from '../../__generated__/BAIAdminSessionSelectPaginatedQuery.graphql';
import { BAIAdminSessionSelectValueQuery } from '../../__generated__/BAIAdminSessionSelectValueQuery.graphql';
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

export type AstryxAdminSessionNode = NonNullable<
  BAIAdminSessionSelectPaginatedQuery['response']['adminSessions']
>['items'][number];

export interface BAIAdminSessionSelectRef {
  refetch: () => void;
}

export interface BAIAdminSessionSelectProps extends Omit<
  BAIComplexSelectProps,
  'options' | 'value' | 'onChange' | 'searchValue' | 'onSearch' | 'total'
> {
  /** Session `entityId` (UUID) or UUIDs. */
  value?: string | Array<string> | null;
  onChange?: (value: string | Array<string> | undefined) => void;
  ref?: React.Ref<BAIAdminSessionSelectRef>;
}

const BAIAdminSessionSelect: React.FC<BAIAdminSessionSelectProps> = ({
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
  const selectedIds = _.compact(_.castArray(deferredControllableValue ?? []));

  /**
   * The selected-id -> label resolution query. Mandatory on Astryx (the
   * trigger reads its text from the VALUE, and a value chosen on page 1 is
   * not in `options` after `loadNext` has paged past it).
   */
  const { adminSessions: selectedSessions } =
    useLazyLoadQuery<BAIAdminSessionSelectValueQuery>(
      graphql`
        query BAIAdminSessionSelectValueQuery(
          $filter: AdminSessionFilter
          $limit: Int!
          $skipSelected: Boolean!
        ) {
          adminSessions(filter: $filter, limit: $limit)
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
        filter: selectedIds.length
          ? {
              entityId: { in: selectedIds },
              state: {
                notIn: ['TERMINATING', 'TERMINATED', 'CANCELLED'],
              },
            }
          : null,
        limit: Math.max(selectedIds.length, 1),
        skipSelected: selectedIds.length === 0,
      },
      {
        fetchPolicy: selectedIds.length > 0 ? 'store-or-network' : 'store-only',
        fetchKey: deferredFetchKey,
      },
    );

  const { paginationData, result, loadNext, isLoadingNext } =
    useLazyOffsetPageQuery<
      BAIAdminSessionSelectPaginatedQuery,
      AstryxAdminSessionNode
    >(
      graphql`
        query BAIAdminSessionSelectPaginatedQuery(
          $offset: Int!
          $limit: Int!
          $filter: AdminSessionFilter
          $orderBy: [SessionOrderBy!]
        ) {
          adminSessions(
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
        filter: {
          state: {
            notIn: ['TERMINATING', 'TERMINATED', 'CANCELLED'],
          },
          ...(debouncedDeferredValue
            ? { name: { contains: debouncedDeferredValue } }
            : {}),
        },
        orderBy: [{ createdAt: 'DESC' }],
      },
      {
        // P26-6: the open state comes back out of the Astryx popup.
        fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
        fetchKey: deferredFetchKey,
      },
      { getPage: (r) => r.adminSessions },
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

  // id-valued (class B): the raw UUID (`entityId`), never the Relay global id.
  const keyOfNode = (
    node: { entityId: string } | null | undefined,
  ): string | undefined => node?.entityId || undefined;

  const options = _.compact(
    _.map(paginationData, (item) => {
      const key = keyOfNode(item);
      return key
        ? {
            value: key,
            label: item?.name ?? key,
          }
        : null;
    }),
  );

  /** Plain keys -> labelInValue, resolving each label where we can. */
  const labeledValue: BAIComplexSelectValue = (() => {
    const labeled: Array<BAILabeledValue> = _.map(selectedIds, (key) => {
      const session = _.find(
        selectedSessions?.items,
        (item) => keyOfNode(item) === key,
      );
      // Echoing the key as its own label is the antd fallback, made explicit.
      return { label: session?.name ?? key, value: key };
    });
    if (multiple) return labeled;
    return labeled[0] ?? null;
  })();

  return (
    <BAIComplexSelect
      placeholder={t('comp:BAIAdminSessionSelect.SelectSession')}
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
      total={result.adminSessions?.totalCount}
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

export default BAIAdminSessionSelect;
