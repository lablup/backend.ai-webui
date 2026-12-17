/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 BAIAvailablePresetSelect — Relay-paginated, id-valued select (pattern B,
 the recipe used across the Astryx migration). The OUTER value contract is
 the plain key (`string` / `string[]`); labelInValue lives strictly
 between this wrapper and `BAIComplexSelect`.

 PILOT-DECISIONs:
  - P26-3 the antd `optionRender` (name + secondary `description` line via
    `BAIFlex`/`Typography.Text`) moves into `BAIComplexSelectOption.description`
    — a `ReactNode` slot is not needed here, the description is plain text.
  - The antd original grouped options into per-`runtimeVariant` optgroups
    (`_.groupBy` + nested `DefaultOptionType.options`) whenever more than one
    variant appeared on the loaded page. `BAIComplexSelectOption` has no
    group/section concept (flat `{value,label,description,extra,disabled}[]`
    only), so the grouping is DROPPED — options render as one flat list in
    the server's `RANK` order, same as when only one variant was present
    before. `runtimeVariantId` remains a filter prop that narrows the whole
    list to one variant, which is the primary way this grouping was used by
    callers.
  - P26-6 The `open ? 'network-only' : 'store-only'` fetchPolicy switch is
    kept — `BAIComplexSelect.onOpenChange` re-exposes the open state that
    `ComplexSelector` otherwise keeps private.
  - P26-7 antd's `notFoundContent={<Skeleton.Input/>}` first-load placeholder
    is dropped: the empty state is the shared "No results" text.
*/
import { BAIAvailablePresetSelectCardScopedQuery } from '../../__generated__/BAIAvailablePresetSelectCardScopedQuery.graphql';
import { BAIAvailablePresetSelectPaginatedQuery } from '../../__generated__/BAIAvailablePresetSelectPaginatedQuery.graphql';
import { BAIAvailablePresetSelectValueQuery } from '../../__generated__/BAIAvailablePresetSelectValueQuery.graphql';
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

export type AstryxDeploymentRevisionPresetNode = NonNullable<
  BAIAvailablePresetSelectPaginatedQuery['response']['publicDeploymentRevisionPresets']
>['items'][number];

export interface BAIAvailablePresetSelectRef {
  refetch: () => void;
}

export interface BAIAvailablePresetSelectProps extends Omit<
  BAIComplexSelectProps,
  'options' | 'value' | 'onChange' | 'searchValue' | 'onSearch' | 'total'
> {
  /** Deployment revision preset `entityId` (UUID) or UUIDs. */
  value?: string | Array<string> | null;
  onChange?: (value: string | Array<string> | undefined) => void;
  /** Runtime variant `entityId` (UUID). */
  runtimeVariantId?: string;
  /**
   * When set, scope the options to the presets a specific model card is
   * resource-compatible with, via `modelCard.availablePresets` — the same
   * server-filtered subset a model card deploys against. When omitted, the
   * options are the `publicDeploymentRevisionPresets` list. Pass the model
   * card `entityId` (UUID).
   */
  modelCardId?: string;
  ref?: React.Ref<BAIAvailablePresetSelectRef>;
}

const BAIAvailablePresetSelect: React.FC<BAIAvailablePresetSelectProps> = ({
  runtimeVariantId,
  modelCardId,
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
  const deferredSearchStr = useDebouncedDeferredValue(searchStr);
  const [isPendingRefetch, startRefetchTransition] = useTransition();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredFetchKey = useDeferredValue(fetchKey);

  // Deferred so a fresh selection does not immediately re-run the value query.
  const deferredControllableValue = useDeferredValue(controllableValue);

  const selectedIds = _.compact(_.castArray(deferredControllableValue ?? []));

  /**
   * The selected-id -> label resolution query. Mandatory on Astryx (the
   * trigger reads its text from the VALUE, and a value chosen on page 1 is
   * not in `options` after `loadNext` has paged past it). Not paginated —
   * `limit` is sized exactly to the selection so all labels arrive together.
   */
  const { publicDeploymentRevisionPresets: selectedPresets } =
    useLazyLoadQuery<BAIAvailablePresetSelectValueQuery>(
      graphql`
        query BAIAvailablePresetSelectValueQuery(
          $ids: [UUID!]
          $limit: Int!
          $skip: Boolean!
        ) {
          publicDeploymentRevisionPresets(
            filter: { entityId: { in: $ids } }
            limit: $limit
          ) @skip(if: $skip) {
            items {
              id
              entityId
              name
              description
            }
          }
        }
      `,
      {
        ids: selectedIds,
        limit: Math.max(selectedIds.length, 1),
        skip: selectedIds.length === 0,
      },
      {
        fetchPolicy: selectedIds.length > 0 ? 'store-or-network' : 'store-only',
        fetchKey: deferredFetchKey,
      },
    );

  // Fields set on a single filter object are AND-ed together, so runtime
  // variant + search conditions merge onto one object. `null` when no filter
  // is active so the query field receives the schema default.
  const mergedFilter: NonNullable<
    BAIAvailablePresetSelectPaginatedQuery['variables']['filter']
  > | null =
    runtimeVariantId || deferredSearchStr
      ? {
          ...(runtimeVariantId
            ? { runtimeVariantId: { equals: runtimeVariantId } }
            : {}),
          ...(deferredSearchStr
            ? { name: { iContains: deferredSearchStr } }
            : {}),
        }
      : null;

  // The preset list has two mutually-exclusive sources, each its own
  // self-fetching paginated query: the `publicDeploymentRevisionPresets`
  // (default) and, when a model card is selected, its resource-compatible
  // subset via `modelCard.availablePresets`. Only the active source runs on the
  // network; the other stays `store-only` so its query never fires — the same
  // gating `ModelCardSelect` uses to keep an unscoped `projectId` off the wire
  // (so no placeholder/sentinel UUID is needed).
  const isCardScoped = !!modelCardId;

  const projectScopedPresets = useLazyOffsetPageQuery<
    BAIAvailablePresetSelectPaginatedQuery,
    AstryxDeploymentRevisionPresetNode
  >(
    graphql`
      query BAIAvailablePresetSelectPaginatedQuery(
        $offset: Int!
        $limit: Int!
        $filter: DeploymentRevisionPresetFilter
      ) {
        publicDeploymentRevisionPresets(
          offset: $offset
          limit: $limit
          filter: $filter
          orderBy: [{ rank: ASC }]
        ) {
          totalCount
          items {
            id
            entityId
            name
            description
            rank
            runtimeVariantId
            runtimeVariant {
              name
            }
          }
        }
      }
    `,
    { limit: 10 },
    {
      filter: mergedFilter,
    },
    {
      // P26-6: the open state comes back out of the Astryx popup.
      fetchPolicy:
        !isCardScoped && deferredOpen ? 'network-only' : 'store-only',
      fetchKey: deferredFetchKey,
    },
    { getPage: (r) => r.publicDeploymentRevisionPresets },
  );

  const cardScopedPresets = useLazyOffsetPageQuery<
    BAIAvailablePresetSelectCardScopedQuery,
    AstryxDeploymentRevisionPresetNode
  >(
    graphql`
      query BAIAvailablePresetSelectCardScopedQuery(
        $offset: Int!
        $limit: Int!
        $filter: DeploymentRevisionPresetFilter
        $modelCardId: UUID!
        $skipCard: Boolean!
      ) {
        modelCard(id: $modelCardId) @skip(if: $skipCard) {
          id
          availablePresets(
            offset: $offset
            limit: $limit
            filter: $filter
            orderBy: [{ rank: ASC }]
          ) {
            totalCount
            items {
              id
              entityId
              name
              description
              rank
              runtimeVariantId
              runtimeVariant {
                name
              }
            }
          }
        }
      }
    `,
    { limit: 10 },
    {
      filter: mergedFilter,
      // `modelCardId ?? ''` is only ever an empty string when this query is
      // `store-only` (no card selected), so the empty value never reaches the
      // server for coercion.
      modelCardId: modelCardId ?? '',
      skipCard: !modelCardId,
    },
    {
      fetchPolicy: isCardScoped && deferredOpen ? 'network-only' : 'store-only',
      fetchKey: deferredFetchKey,
    },
    { getPage: (r) => r.modelCard?.availablePresets },
  );

  const { paginationData, loadNext, isLoadingNext } = isCardScoped
    ? cardScopedPresets
    : projectScopedPresets;
  const activePresetConnection = isCardScoped
    ? cardScopedPresets.result.modelCard?.availablePresets
    : projectScopedPresets.result.publicDeploymentRevisionPresets;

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

  // Flat list, RANK-ordered — see header PILOT-DECISION on the dropped
  // runtime-variant optgroup grouping.
  const options = _.compact(
    _.map(paginationData, (item) => {
      const key = keyOfNode(item);
      return key
        ? {
            value: key,
            label: item?.name ?? key,
            description: item?.description ?? undefined,
          }
        : null;
    }),
  );

  /** Plain keys -> labelInValue, resolving each label where we can. */
  const labeledValue: BAIComplexSelectValue = (() => {
    const selectedIdKeys = _.compact(
      _.castArray(deferredControllableValue ?? []),
    );
    const labeled: Array<BAILabeledValue> = _.map(selectedIdKeys, (key) => {
      const preset = _.find(
        selectedPresets?.items,
        (item) => keyOfNode(item) === key,
      );
      // Echoing the key as its own label is the antd fallback, made explicit.
      return { label: preset?.name ?? key, value: key };
    });
    if (multiple) return labeled;
    return labeled[0] ?? null;
  })();

  return (
    <BAIComplexSelect
      placeholder={t('comp:BAIAvailablePresetSelect.SelectPreset')}
      {...selectProps}
      multiple={multiple}
      isLoading={
        isLoading ||
        controllableValue !== deferredControllableValue ||
        searchStr !== deferredSearchStr ||
        isPendingRefetch
      }
      isLoadingNext={isLoadingNext}
      total={activePresetConnection?.totalCount}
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

export default BAIAvailablePresetSelect;
