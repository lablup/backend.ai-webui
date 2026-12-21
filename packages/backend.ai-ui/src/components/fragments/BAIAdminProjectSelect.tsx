/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 BAIAdminProjectSelect — ticket-27 Astryx sibling of the antd
 `BAIAdminProjectSelect` (Relay-paginated, id-valued select pattern B,
 following the recipe used across the Astryx migration).

 FRONTIER RULE (MIGRATION-SPEC §0 "번역 프런티어" / 래퍼 정책): the antd
 `BAIAdminProjectSelect` is NOT touched by this file. It keeps serving every
 unmigrated call site until a later ticket moves them over. This file is the
 Astryx-native sibling, and its OUTER value contract is deliberately the same
 plain key (`string` / `string[]`) the antd wrapper exposes — labelInValue
 lives strictly between the wrapper and `BAIComplexSelect`, exactly as it
 does between `BAIUserSelect`/`BAIUserSelect` and `BAISelect`.

 PILOT-DECISIONs:
  - P26-6 The `open ? 'network-only' : 'store-only'` fetchPolicy switch is
    kept — `BAIComplexSelect.onOpenChange` re-exposes the open state that
    `ComplexSelector` otherwise keeps private.
  - P26-7 antd's `notFoundContent={<Skeleton.Input/>}` first-load placeholder
    is dropped: the empty state is the shared "No results" text.
  - This wrapper's antd original had no `optionRender`/`labelRender`, so
    there is no rich-content-to-`description` migration to record here.
*/
import {
  BAIAdminProjectSelectPaginatedQuery,
  ScopedProjectFilter,
} from '../../__generated__/BAIAdminProjectSelectPaginatedQuery.graphql';
import { BAIAdminProjectSelectValueQuery } from '../../__generated__/BAIAdminProjectSelectValueQuery.graphql';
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

export type AstryxAdminProjectNode = NonNullable<
  BAIAdminProjectSelectPaginatedQuery['response']['adminProjects']
>['items'][number];

export interface BAIAdminProjectSelectRef {
  refetch: () => void;
}

export interface BAIAdminProjectSelectProps extends Omit<
  BAIComplexSelectProps,
  'options' | 'value' | 'onChange' | 'searchValue' | 'onSearch' | 'total'
> {
  /** Project `entityId` (UUID) or UUIDs. */
  value?: string | Array<string> | null;
  /**
   * P3C-1: like `BAIUserSelect`, this wrapper keeps antd's second
   * `option` argument because it is used inside
   * `BAIGraphQLPropertyFilter.renderInput`, where the filter chip must show
   * the project NAME while the raw UUID goes into the GraphQL filter.
   */
  onChange?: (
    value: string | Array<string> | undefined,
    option?: BAILabeledValue | Array<BAILabeledValue>,
  ) => void;
  /** Spread into the page query filter; the search term owns `name`. */
  filter?: Omit<
    NonNullable<BAIAdminProjectSelectPaginatedQuery['variables']['filter']>,
    'name'
  >;
  /**
   * UUID of a domain. When set, the list reads `scopedProjects` of that domain
   * instead of `adminProjects`, for a caller (a domain admin) that the admin
   * search refuses.
   */
  scopeDomainId?: string;
  ref?: React.Ref<BAIAdminProjectSelectRef>;
}

const BAIAdminProjectSelect: React.FC<BAIAdminProjectSelectProps> = ({
  filter: filterFromProps,
  scopeDomainId,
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
  const isScoped = !!scopeDomainId;
  const scope = { domainIds: scopeDomainId ? [scopeDomainId] : [] };
  const selectedProjectsData =
    useLazyLoadQuery<BAIAdminProjectSelectValueQuery>(
      graphql`
        query BAIAdminProjectSelectValueQuery(
          $projectIds: [UUID!]!
          $skipAdmin: Boolean!
          $skipScoped: Boolean!
          $scope: ProjectScope!
        ) {
          adminProjects(filter: { entityId: { in: $projectIds } }, limit: 100)
            @skip(if: $skipAdmin) {
            items {
              id
              entityId
              name
            }
          }
          scopedProjects(
            scope: $scope
            filter: { entityId: { in: $projectIds } }
            limit: 100
          ) @skip(if: $skipScoped) {
            items {
              id
              entityId
              name
            }
          }
        }
      `,
      {
        projectIds: selectedIds,
        skipAdmin: selectedIds.length === 0 || isScoped,
        skipScoped: selectedIds.length === 0 || !isScoped,
        scope,
      },
      {
        fetchPolicy: selectedIds.length > 0 ? 'store-or-network' : 'store-only',
        fetchKey: deferredFetchKey,
      },
    );
  const selectedProjects =
    selectedProjectsData.scopedProjects ?? selectedProjectsData.adminProjects;

  const pageFilter = {
    ...(filterFromProps ?? {}),
    ...(debouncedDeferredValue
      ? { name: { contains: debouncedDeferredValue } }
      : {}),
  };

  const { paginationData, result, loadNext, isLoadingNext } =
    useLazyOffsetPageQuery<
      BAIAdminProjectSelectPaginatedQuery,
      AstryxAdminProjectNode
    >(
      graphql`
        query BAIAdminProjectSelectPaginatedQuery(
          $offset: Int!
          $limit: Int!
          $filter: AdminProjectFilter
          $scopedFilter: ScopedProjectFilter
          $scope: ProjectScope!
          $isScoped: Boolean!
        ) {
          adminProjects(
            offset: $offset
            limit: $limit
            filter: $filter
            orderBy: [{ name: ASC }]
          ) @skip(if: $isScoped) {
            totalCount
            items {
              id
              entityId
              name
            }
          }
          scopedProjects(
            scope: $scope
            offset: $offset
            limit: $limit
            filter: $scopedFilter
            orderBy: [{ name: ASC }]
          ) @include(if: $isScoped) {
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
        filter: pageFilter,
        scopedFilter: pageFilter as ScopedProjectFilter,
        scope,
        isScoped,
      },
      {
        // P26-6: the open state comes back out of the Astryx popup.
        fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
        fetchKey: deferredFetchKey,
      },
      {
        getPage: (r) => r.scopedProjects ?? r.adminProjects,
        getId: (item) => item?.entityId,
      },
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
  ): string | undefined => node?.entityId;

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
      const project = _.find(
        selectedProjects?.items,
        (p) => keyOfNode(p) === key,
      );
      // Echoing the key as its own label is the antd fallback, made explicit.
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
        // The open-driven `network-only` refetch is a deferred update and
        // raises no pending flag of its own (FR-3724). Only the opening
        // half counts; closing would flash the spinner for nothing.
        (!!controllableOpen && !deferredOpen) ||
        controllableValue !== deferredControllableValue ||
        searchStr !== debouncedDeferredValue ||
        isPendingRefetch
      }
      isLoadingNext={isLoadingNext}
      total={(result.scopedProjects ?? result.adminProjects)?.totalCount}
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

export default BAIAdminProjectSelect;
