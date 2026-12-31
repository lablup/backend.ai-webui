/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { IngressGatewayGroupSelectQuery } from '../../../__generated__/IngressGatewayGroupSelectQuery.graphql';
import {
  BAIComplexSelect,
  BAIFlex,
  BAIText,
  useDebouncedDeferredValue,
  useLazyOffsetPageQuery,
} from 'backend.ai-ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql } from 'react-relay';

export type IngressGatewayGroupOption = NonNullable<
  IngressGatewayGroupSelectQuery['response']['project']
>['usableIngressGatewayGroups']['items'][number];

export interface IngressGatewayGroupSelectProps {
  projectId: string;
  /** Lists the groups of this purpose only. */
  purpose?: 'PUBLIC' | 'AUTHENTICATED';
  /** Injected by `Form.Item`. */
  value?: IngressGatewayGroupOption;
  onChange?: (value: IngressGatewayGroupOption | undefined) => void;
}

const IngressGatewayGroupSelect: React.FC<IngressGatewayGroupSelectProps> = ({
  projectId,
  purpose,
  value,
  onChange,
  ...selectProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const deferredSearch = useDebouncedDeferredValue(search);

  const { paginationData, result, loadNext, isLoadingNext } =
    useLazyOffsetPageQuery<
      IngressGatewayGroupSelectQuery,
      IngressGatewayGroupOption
    >(
      graphql`
        query IngressGatewayGroupSelectQuery(
          $projectId: UUID!
          $limit: Int!
          $offset: Int!
          $filter: IngressGatewayGroupFilter
        ) {
          project(id: $projectId) {
            usableIngressGatewayGroups(
              limit: $limit
              offset: $offset
              filter: $filter
              orderBy: [{ name: ASC }]
            ) {
              totalCount
              items {
                id
                entityId
                name
                purpose
                network
                wildcardDomain
                httpsPorts
              }
            }
          }
        }
      `,
      { limit: 10 },
      {
        projectId,
        filter:
          deferredSearch || purpose
            ? {
                ...(deferredSearch
                  ? { name: { iContains: deferredSearch } }
                  : {}),
                ...(purpose ? { purpose: { equals: purpose } } : {}),
              }
            : undefined,
      },
      { fetchPolicy: 'network-only' },
      { getPage: (r) => r.project?.usableIngressGatewayGroups },
    );

  // `null` when the server refuses the read, which is not an empty list.
  const groups = result.project?.usableIngressGatewayGroups;
  const total = groups?.totalCount ?? 0;
  const labelOf = (group: IngressGatewayGroupOption) =>
    [
      group.name,
      // Every option has the purpose asked for.
      purpose
        ? null
        : group.purpose === 'PUBLIC'
          ? t('ingressGatewayGroup.Public')
          : t('ingressGatewayGroup.Authenticated'),
      group.network === 'INTERNAL'
        ? t('ingressGatewayGroup.Internal')
        : t('ingressGatewayGroup.External'),
    ]
      .filter(Boolean)
      .join(', ');

  return (
    <BAIFlex direction="column" align="stretch" gap="xxs">
      <BAIComplexSelect
        {...selectProps}
        label={t('ingressGatewayGroup.IngressGatewayGroup')}
        isLabelHidden
        options={(paginationData ?? []).map((group) => ({
          value: group.entityId,
          label: labelOf(group),
        }))}
        value={value ? { value: value.entityId, label: labelOf(value) } : null}
        onChange={(next) =>
          onChange?.(
            paginationData?.find(
              (group) => !Array.isArray(next) && group.entityId === next?.value,
            ),
          )
        }
        total={total}
        searchValue={search}
        onSearch={setSearch}
        isLoading={search !== deferredSearch}
        isLoadingNext={isLoadingNext}
        endReached={loadNext}
      />
      {!groups ? (
        <BAIText type="danger">{t('appAddress.GroupsUnreadable')}</BAIText>
      ) : !deferredSearch && total === 0 ? (
        <BAIText type="warning">{t('appAddress.NoUsableGroup')}</BAIText>
      ) : null}
    </BAIFlex>
  );
};

export default IngressGatewayGroupSelect;
