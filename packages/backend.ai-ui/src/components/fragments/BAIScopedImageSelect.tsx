/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 BAIScopedImageSelect: image picker over `publicImages` and `scopedImages`,
 merged into one list. The namespaces the `scope` (domain, project) reaches
 are read first and their images are listed next to the public ones. The
 value is the image `entityId` (UUID); options are labelled
 `"<name>@<architecture>"`, and a selected id missing from the loaded pages
 falls back to the UUID as its label.
*/
import {
  BAIScopedImageSelectNamespacesQuery,
  ContainerRegistryNamespaceScope,
} from '../../__generated__/BAIScopedImageSelectNamespacesQuery.graphql';
import {
  BAIScopedImageSelectPaginatedQuery,
  ImageFilter,
} from '../../__generated__/BAIScopedImageSelectPaginatedQuery.graphql';
import { BAIScopedImageSelectValueQuery } from '../../__generated__/BAIScopedImageSelectValueQuery.graphql';
import useDebouncedDeferredValue from '../../helper/useDebouncedDeferredValue';
import { useControllableValue, useFetchKey } from '../../hooks';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import { useEventNotStable } from '../../hooks/useEventNotStable';
import BAIComplexSelect, {
  type BAIComplexSelectProps,
  type BAIComplexSelectValue,
  type BAILabeledValue,
} from '../BAIComplexSelect';
import BAIImageNodeSimpleTagV2 from './BAIImageNodeSimpleTagV2';
import * as _ from 'lodash-es';
import {
  useDeferredValue,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useTransition,
} from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

type PublicImagePage = NonNullable<
  BAIScopedImageSelectPaginatedQuery['response']['publicImages']
>;

export type AstryxImageV2Node = PublicImagePage['items'][number] & {
  /** Read from `publicImages`, not from the project's namespaces. */
  isPublic: boolean;
};

export interface BAIScopedImageSelectRef {
  refetch: () => void;
}

export interface BAIScopedImageSelectProps extends Omit<
  BAIComplexSelectProps,
  'options' | 'value' | 'onChange' | 'searchValue' | 'onSearch' | 'total'
> {
  /** Image `entityId` (UUID) or UUIDs. */
  value?: string | Array<string> | null;
  /** The second argument is the picked option, so a `renderInput` filter can
   * label its token with the image name while the UUID serializes. */
  onChange?: (
    value: string | Array<string> | undefined,
    option?: BAILabeledValue | Array<BAILabeledValue>,
  ) => void;
  /** Additional filter to narrow both the public and the scoped images. */
  filter?: ImageFilter;
  open?: boolean;
  defaultOpen?: boolean;
  /**
   * The registry namespaces of these domains and projects are listed next to
   * the public images: `{ ...useCurrentScope().domain, ...useCurrentScope().project }`.
   */
  scope: ContainerRegistryNamespaceScope;
  ref?: React.Ref<BAIScopedImageSelectRef>;
}

// The picker's labels and the copied image references read
// `<name>@<architecture>`, but `name` holds the canonical name alone.
export const toImageNameSearch = (input: string): string =>
  input
    .trim()
    .replace(/@[^@/:]*$/, '')
    .trimEnd();

const NAMESPACE_LIMIT = 100;
const SELECTED_LIMIT = 100;

const IMAGE_PAGE_LIMIT = 20;

interface UseScopedImagePagesOptions {
  filter: ImageFilter;
  namespaceIds: Array<string>;
  skipScoped: boolean;
  fetchPolicy: 'network-only' | 'store-only';
  fetchKey: string;
}

/**
 * Pages the public images first and the images of the scope's namespaces
 * after them. A page reads only the next rows of the list being read, so a
 * new page is always appended at the end of the loaded options.
 */
export const useScopedImagePages = ({
  filter,
  namespaceIds,
  skipScoped,
  fetchPolicy,
  fetchKey,
}: UseScopedImagePagesOptions) => {
  const [isLoadingNext, startLoadingNextTransition] = useTransition();
  const [cursor, setCursor] = useState({ publicOffset: 0, scopedOffset: 0 });
  const loaded = useRef<Array<AstryxImageV2Node>>([]);
  const previousKey = useRef({ filter, namespaceIds, fetchKey });

  const queryKey = { filter, namespaceIds, fetchKey };
  /* eslint-disable react-hooks/refs -- render-phase previous-page tracking, as in useLazyOffsetPageQuery */
  const isNewQuery = !_.isEqual(previousKey.current, queryKey);
  const current = isNewQuery ? { publicOffset: 0, scopedOffset: 0 } : cursor;

  const result = useLazyLoadQuery<BAIScopedImageSelectPaginatedQuery>(
    graphql`
      query BAIScopedImageSelectPaginatedQuery(
        $publicOffset: Int!
        $scopedOffset: Int!
        $limit: Int!
        $filter: ImageFilter
        $scopedFilter: ScopedImageFilter
        $namespaceIds: [UUID!]!
        $skipScoped: Boolean!
      ) {
        publicImages(
          offset: $publicOffset
          limit: $limit
          filter: $filter
          orderBy: [{ name: ASC }]
        ) {
          totalCount
          items {
            id
            entityId
            name
            architecture
            ...BAIImageNodeSimpleTagV2Fragment
          }
        }
        scopedImages(
          scope: { containerRegistryNamespaceIds: $namespaceIds }
          offset: $scopedOffset
          limit: $limit
          filter: $scopedFilter
          orderBy: [{ name: ASC }]
        ) @skip(if: $skipScoped) {
          totalCount
          items {
            id
            entityId
            name
            architecture
            ...BAIImageNodeSimpleTagV2Fragment
          }
        }
      }
    `,
    {
      limit: IMAGE_PAGE_LIMIT,
      publicOffset: current.publicOffset,
      scopedOffset: current.scopedOffset,
      filter,
      scopedFilter: filter,
      namespaceIds,
      skipScoped,
    },
    { fetchPolicy, fetchKey },
  );

  const publicTotal = result.publicImages?.totalCount ?? 0;
  const scopedTotal = result.scopedImages?.totalCount ?? 0;
  // The scoped rows follow once the page being read reaches the end of the public ones.
  const isPublicDone = current.publicOffset + IMAGE_PAGE_LIMIT >= publicTotal;

  const data = useMemo(() => {
    if (isNewQuery) loaded.current = [];
    const page: Array<AstryxImageV2Node> = [
      ...(result.publicImages?.items ?? []).map((item) => ({
        ...item,
        isPublic: true,
      })),
      ...(isPublicDone
        ? (result.scopedImages?.items ?? []).map((item) => ({
            ...item,
            isPublic: false,
          }))
        : []),
    ];
    return _.uniqBy([...loaded.current, ...page], 'entityId');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result]);

  const hasNext =
    !isPublicDone ||
    (!skipScoped && current.scopedOffset + IMAGE_PAGE_LIMIT < scopedTotal);

  const loadNext = useEventNotStable(() => {
    if (isLoadingNext || !hasNext) return;
    loaded.current = data;
    startLoadingNextTransition(() => {
      setCursor(
        isPublicDone
          ? {
              publicOffset: current.publicOffset,
              scopedOffset: current.scopedOffset + IMAGE_PAGE_LIMIT,
            }
          : {
              publicOffset: current.publicOffset + IMAGE_PAGE_LIMIT,
              scopedOffset: 0,
            },
      );
    });
  });
  /* eslint-enable react-hooks/refs */

  useEffect(() => {
    if (isNewQuery) {
      previousKey.current = { filter, namespaceIds, fetchKey };
      // eslint-disable-next-line react-hooks/set-state-in-effect -- cursor reset on variable change, as in useLazyOffsetPageQuery
      setCursor({ publicOffset: 0, scopedOffset: 0 });
    }
  }, [isNewQuery, filter, namespaceIds, fetchKey]);

  return {
    paginationData: data,
    result,
    loadNext,
    hasNext,
    isLoadingNext,
  };
};

const BAIScopedImageSelect: React.FC<BAIScopedImageSelectProps> = ({
  filter: filterFromProps,
  scope,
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
  const nameSearch = toImageNameSearch(debouncedDeferredValue);
  const [isPendingRefetch, startRefetchTransition] = useTransition();
  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredFetchKey = useDeferredValue(fetchKey);

  const deferredControllableValue = useDeferredValue(controllableValue);
  const selectedKeys = _.compact(_.castArray(deferredControllableValue ?? []));

  // The namespaces the scope reaches. The global ones are left out: their
  // images are the public images.
  const { scopedContainerRegistryNamespaces } =
    useLazyLoadQuery<BAIScopedImageSelectNamespacesQuery>(
      graphql`
        query BAIScopedImageSelectNamespacesQuery(
          $scope: ContainerRegistryNamespaceScope!
          $limit: Int!
        ) {
          scopedContainerRegistryNamespaces(
            orderBy: [{ namespace: ASC }]
            scope: $scope
            filter: { isGlobal: false }
            limit: $limit
          ) {
            items {
              id
              entityId
            }
          }
        }
      `,
      { scope, limit: NAMESPACE_LIMIT },
      {
        fetchPolicy: 'store-or-network',
        fetchKey: deferredFetchKey,
      },
    );
  const namespaceIds = _.map(
    scopedContainerRegistryNamespaces?.items,
    'entityId',
  );
  const skipScoped = namespaceIds.length === 0;

  const selectedImageData = useLazyLoadQuery<BAIScopedImageSelectValueQuery>(
    graphql`
      query BAIScopedImageSelectValueQuery(
        $ids: [UUID!]
        $namespaceIds: [UUID!]!
        $limit: Int!
        $skipSelected: Boolean!
        $skipScoped: Boolean!
      ) {
        publicImages(filter: { entityId: { in: $ids } }, limit: $limit)
          @skip(if: $skipSelected) {
          items {
            id
            entityId
            name
            architecture
          }
        }
        scopedImages(
          scope: { containerRegistryNamespaceIds: $namespaceIds }
          filter: { entityId: { in: $ids } }
          limit: $limit
        ) @skip(if: $skipScoped) {
          items {
            id
            entityId
            name
            architecture
          }
        }
      }
    `,
    {
      ids: selectedKeys,
      namespaceIds,
      limit: SELECTED_LIMIT,
      skipSelected: selectedKeys.length === 0,
      skipScoped: selectedKeys.length === 0 || skipScoped,
    },
    {
      fetchPolicy: selectedKeys.length ? 'store-or-network' : 'store-only',
      fetchKey: deferredFetchKey,
    },
  );
  const selectedImageMap = _.keyBy(
    [
      ...(selectedImageData.publicImages?.items ?? []),
      ...(selectedImageData.scopedImages?.items ?? []),
    ],
    (node) => node.entityId,
  );

  const imageFilter = {
    ...(filterFromProps ?? {}),
    ...(nameSearch ? { name: { contains: nameSearch } } : {}),
  };

  const { paginationData, result, loadNext, isLoadingNext } =
    useScopedImagePages({
      filter: imageFilter,
      namespaceIds,
      skipScoped,
      fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
      fetchKey: deferredFetchKey,
    });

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

  // Compose the option label as "<canonicalName>@<architecture>" (Backend.AI's
  // canonical image reference format) so admins can distinguish images by CPU
  // architecture (e.g. aarch64 vs x86_64) when nodes of mixed architectures are present.
  const getImageLabel = (image?: { name: string; architecture: string }) =>
    image ? `${image.name}@${image.architecture}` : '';

  // The option row is the project-wide image row, so the picker reads like
  // the session launcher. `label` stays the canonical reference —
  // the trigger text, the accessible name and the filter chip's text — while
  // the popup draws the row in its place.
  const options = _.compact(
    _.map(paginationData, (item) => {
      const key = item?.entityId;
      return key
        ? {
            value: key,
            label: getImageLabel(item),
            extra: item?.isPublic
              ? t('comp:BAIImageSelect.PublicImages')
              : t('comp:BAIImageSelect.ProjectImages'),
            labelContent: item ? (
              <BAIImageNodeSimpleTagV2 imageFrgmt={item} copyable={false} />
            ) : undefined,
          }
        : null;
    }),
  );

  /** Plain keys -> labelInValue, resolving each label where we can. */
  const labeledValue: BAIComplexSelectValue = (() => {
    const labeled: Array<BAILabeledValue> = _.map(selectedKeys, (key) => {
      const resolved = selectedImageMap[key];
      return {
        label: resolved ? getImageLabel(resolved) : key,
        value: key,
      };
    });
    if (multiple) return labeled;
    return labeled[0] ?? null;
  })();

  return (
    <BAIComplexSelect
      placeholder={t('comp:BAIImageSelect.SelectImage')}
      {...selectProps}
      multiple={multiple}
      isLoading={
        isLoading ||
        controllableValue !== deferredControllableValue ||
        searchStr !== debouncedDeferredValue ||
        isPendingRefetch
      }
      isLoadingNext={isLoadingNext}
      total={
        (result.publicImages?.totalCount ?? 0) +
        (result.scopedImages?.totalCount ?? 0)
      }
      options={options}
      value={labeledValue}
      onChange={(next) => {
        const labeled = _.compact(_.castArray(next ?? []));
        const keys = _.map(labeled, (v) => v.value);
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

export default BAIScopedImageSelect;
