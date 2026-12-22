/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import { BAIProjectVfolderSelectPaginatedQuery } from '../../__generated__/BAIProjectVfolderSelectPaginatedQuery.graphql';
import { BAIProjectVfolderSelectValueQuery } from '../../__generated__/BAIProjectVfolderSelectValueQuery.graphql';
import { combineFilters, convertToUUID } from '../../helper';
import useDebouncedDeferredValue from '../../helper/useDebouncedDeferredValue';
import { useControllableValue, useFetchKey } from '../../hooks';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import { useLazyPaginatedQuery } from '../../hooks/usePaginatedQuery';
import BAIComplexSelect, {
  type BAIComplexSelectProps,
  type BAIComplexSelectValue,
} from '../BAIComplexSelect';
import * as _ from 'lodash-es';
import {
  useDeferredValue,
  useImperativeHandle,
  useState,
  useTransition,
} from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

export type ProjectVfolderNode = NonNullable<
  NonNullable<
    BAIProjectVfolderSelectPaginatedQuery['response']['projectVfolders']
  >['edges'][number]
>['node'];

export type BAIProjectVfolderSelectFilter = NonNullable<
  BAIProjectVfolderSelectPaginatedQuery['variables']['filter']
>;

export interface BAIProjectVfolderSelectRef {
  refetch: () => void;
}

export interface BAIProjectVfolderSelectProps extends Omit<
  BAIComplexSelectProps,
  'options' | 'value' | 'onChange' | 'searchValue' | 'onSearch' | 'total'
> {
  /** Plain key, as the antd `BAIProjectVfolderSelect` exposes. */
  value?: string | null;
  onChange?: (value: string | undefined) => void;
  projectId: string;
  filter?: BAIProjectVfolderSelectFilter | null;
  excludeDeleted?: boolean;
  ref?: React.Ref<BAIProjectVfolderSelectRef>;
}

const EXCLUDED_DELETION_STATUSES = [
  'DELETE_PENDING',
  'DELETE_ONGOING',
  'DELETE_ERROR',
  'DELETE_COMPLETE',
] as const;

const BAIProjectVfolderSelect: React.FC<BAIProjectVfolderSelectProps> = ({
  projectId,
  filter,
  excludeDeleted,
  isLoading,
  ref,
  ...selectProps
}) => {
  'use memo';
  const { t } = useBAIi18n();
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
      defaultValuePropName: 'defaultOpen',
    },
  );

  const deferredOpen = useDeferredValue(controllableOpen);
  const [searchStr, setSearchStr] = useState<string>('');
  const debouncedDeferredValue = useDebouncedDeferredValue(searchStr);
  const [isPendingRefetch, startRefetchTransition] = useTransition();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredFetchKey = useDeferredValue(fetchKey);

  const deferredControllableValue = useDeferredValue(controllableValue);

  // `VFolderFilter` allows each field at most once at the top level, so the
  // caller's `filter` is composed with the search / `excludeDeleted`
  // shortcuts via the `AND` combinator (unchanged from the antd original).
  const mergedFilter = combineFilters<BAIProjectVfolderSelectFilter>([
    filter,
    excludeDeleted ? { status: { notIn: EXCLUDED_DELETION_STATUSES } } : null,
    debouncedDeferredValue
      ? { name: { iContains: debouncedDeferredValue } }
      : null,
  ]);

  // Selected-value name lookup. `VFolderFilter` does not expose an id
  // filter, so the single selected vfolder is resolved via the
  // `vfolderV2(vfolderId:)` point lookup. `@skip` collapses the request when
  // nothing is selected.
  const selectedUuid = deferredControllableValue
    ? convertToUUID(_.toString(deferredControllableValue))
    : '';
  const { vfolderV2: selectedVfolder } =
    useLazyLoadQuery<BAIProjectVfolderSelectValueQuery>(
      graphql`
        query BAIProjectVfolderSelectValueQuery(
          $vfolderId: UUID!
          $skip: Boolean!
        ) {
          vfolderV2(vfolderId: $vfolderId) @skip(if: $skip) {
            id
            metadata {
              name
            }
          }
        }
      `,
      {
        vfolderId: selectedUuid,
        skip: !selectedUuid,
      },
      {
        fetchPolicy: selectedUuid ? 'store-or-network' : 'store-only',
        fetchKey: deferredFetchKey,
      },
    );

  const { paginationData, result, loadNext, isLoadingNext } =
    useLazyPaginatedQuery<
      BAIProjectVfolderSelectPaginatedQuery,
      ProjectVfolderNode
    >(
      graphql`
        query BAIProjectVfolderSelectPaginatedQuery(
          $offset: Int!
          $limit: Int!
          $projectId: UUID!
          $filter: VFolderFilter
        ) {
          projectVfolders(
            projectId: $projectId
            offset: $offset
            limit: $limit
            filter: $filter
            orderBy: [{ field: CREATED_AT, direction: DESC }]
          ) {
            count
            edges {
              node {
                id
                entityId
                metadata {
                  name
                }
              }
            }
          }
        }
      `,
      { limit: 10 },
      {
        projectId: convertToUUID(projectId),
        filter: mergedFilter,
      },
      {
        fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
        fetchKey: deferredFetchKey,
      },
      {
        getTotal: (r) => r.projectVfolders?.count ?? undefined,
        getItem: (r) => r.projectVfolders?.edges?.map((edge) => edge?.node),
        getId: (item) => item?.id,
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

  const options = _.compact(
    _.map(paginationData, (item) => {
      // The UUID that `vfolderV2` and the deploy mutations take.
      const key = item?.entityId;
      return key
        ? {
            value: key,
            label: item?.metadata?.name ?? key,
            description: key,
          }
        : null;
    }),
  );

  /** Plain key -> labelInValue, resolving the label where we can. */
  const labeledValue: BAIComplexSelectValue = deferredControllableValue
    ? {
        label:
          selectedVfolder?.metadata?.name ??
          _.toString(deferredControllableValue),
        value: _.toString(deferredControllableValue),
      }
    : null;

  return (
    <BAIComplexSelect
      placeholder={t('comp:BAIProjectVfolderSelect.SelectFolder')}
      {...selectProps}
      isLoading={
        isLoading ||
        controllableValue !== deferredControllableValue ||
        searchStr !== debouncedDeferredValue ||
        isPendingRefetch
      }
      isLoadingNext={isLoadingNext}
      total={result.projectVfolders?.count ?? undefined}
      options={options}
      value={labeledValue}
      onChange={(next) => {
        const v = _.isArray(next) ? next[0] : next;
        setControllableValue(v?.value, undefined);
      }}
      searchValue={searchStr}
      onSearch={setSearchStr}
      onOpenChange={setControllableOpen}
      endReached={loadNext}
    />
  );
};

export default BAIProjectVfolderSelect;
