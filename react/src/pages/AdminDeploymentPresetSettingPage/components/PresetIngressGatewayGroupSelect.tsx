/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { PresetIngressGatewayGroupSelectQuery } from '../../../__generated__/PresetIngressGatewayGroupSelectQuery.graphql';
import type { PresetIngressGatewayGroupSelectSelectedQuery } from '../../../__generated__/PresetIngressGatewayGroupSelectSelectedQuery.graphql';
import type { AdminDeploymentPresetFormValue } from '../../../components/AdminDeploymentPresetFormTypes';
import {
  BAIComplexSelect,
  BAIFlex,
  BAIText,
  useDebouncedDeferredValue,
  useLazyOffsetPageQuery,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

type FrontendsValue = AdminDeploymentPresetFormValue['ingressFrontends'];

export interface PresetIngressGatewayGroupSelectProps {
  /** The saved value, or in a new preset the one seeded from a revision. */
  storedFrontends: FrontendsValue;
  /** Injected by `Form.Item`. */
  value?: FrontendsValue;
  onChange?: (value: FrontendsValue) => void;
}

type GroupOption = NonNullable<
  PresetIngressGatewayGroupSelectQuery['response']['adminIngressGatewayGroups']
>['items'][number];

const PresetIngressGatewayGroupSelect: React.FC<
  PresetIngressGatewayGroupSelectProps
> = ({ storedFrontends, value, onChange, ...selectProps }) => {
  'use memo';
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const deferredSearch = useDebouncedDeferredValue(search);

  const { paginationData, result, loadNext, isLoadingNext } =
    useLazyOffsetPageQuery<PresetIngressGatewayGroupSelectQuery, GroupOption>(
      graphql`
        query PresetIngressGatewayGroupSelectQuery(
          $limit: Int!
          $offset: Int!
          $filter: AdminIngressGatewayGroupFilter
        ) {
          adminIngressGatewayGroups(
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
            }
          }
        }
      `,
      { limit: 10 },
      {
        filter: deferredSearch
          ? { name: { iContains: deferredSearch } }
          : undefined,
      },
      { fetchPolicy: 'network-only' },
      { getPage: (r) => r.adminIngressGatewayGroups },
    );
  // The names of the selected groups, which the searched pages may not hold.
  const { adminIngressGatewayGroups: allGroups } =
    useLazyLoadQuery<PresetIngressGatewayGroupSelectSelectedQuery>(
      graphql`
        query PresetIngressGatewayGroupSelectSelectedQuery {
          adminIngressGatewayGroups(limit: 100) {
            items {
              entityId
              name
              purpose
            }
          }
        }
      `,
      {},
      { fetchPolicy: 'store-and-network' },
    );

  const selectedIds = _.uniq((value ?? []).map((f) => f.ingressGatewayGroupId));
  const knownGroups = [...(allGroups?.items ?? []), ...(paginationData ?? [])];
  const selected = selectedIds.map((id) => ({
    id,
    group:
      knownGroups.find((g) => g.entityId === id) ??
      value?.find((f) => f.ingressGatewayGroupId === id && f.name),
  }));

  return (
    <BAIFlex direction="column" align="stretch" gap="xxs">
      <BAIComplexSelect
        {...selectProps}
        multiple
        allowClear
        label={t('ingressGatewayGroup.IngressGatewayGroup')}
        isLabelHidden
        options={(paginationData ?? []).map((group) => ({
          value: group.entityId,
          label: group.name,
          description:
            group.purpose === 'PUBLIC'
              ? t('ingressGatewayGroup.Public')
              : t('ingressGatewayGroup.Authenticated'),
        }))}
        value={selected.map(({ id, group }) => ({
          value: id,
          label: group?.name ?? id,
        }))}
        onChange={(next) => {
          const ids = _.castArray(next ?? []).map((option) => option.value);
          // A group that stays keeps its entries and their ports.
          const kept = (value ?? []).filter((f) =>
            ids.includes(f.ingressGatewayGroupId),
          );
          const added = _.difference(ids, selectedIds).flatMap((id) => {
            // A stored group picked again gets its entries and ports back.
            const stored = (storedFrontends ?? []).filter(
              (f) => f.ingressGatewayGroupId === id,
            );
            const entries = stored.length
              ? stored
              : [{ targetPort: null, ingressGatewayGroupId: id }];
            // A searched group may be in no later read; keep what names it.
            const group = knownGroups.find((g) => g.entityId === id);
            return entries.map((f) => ({
              ...f,
              name: group?.name,
              purpose: group?.purpose,
            }));
          });
          const frontends = [...kept, ...added];
          onChange?.(
            frontends.length || storedFrontends?.length === 0
              ? frontends
              : null,
          );
        }}
        total={result.adminIngressGatewayGroups?.totalCount ?? 0}
        searchValue={search}
        onSearch={setSearch}
        isLoading={search !== deferredSearch}
        isLoadingNext={isLoadingNext}
        endReached={loadNext}
      />
      {selected.some(({ group }) => group?.purpose === 'PUBLIC') ? (
        <BAIText type="secondary">{t('appAddress.PublicNotice')}</BAIText>
      ) : null}
    </BAIFlex>
  );
};

export default PresetIngressGatewayGroupSelect;
