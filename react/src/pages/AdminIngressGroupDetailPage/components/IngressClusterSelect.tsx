/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { IngressClusterSelectQuery } from '../../../__generated__/IngressClusterSelectQuery.graphql';
import {
  BAIComplexSelect,
  type BAILabeledValue,
  useDebouncedDeferredValue,
  useLazyOffsetPageQuery,
} from 'backend.ai-ui';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql } from 'react-relay';

// The largest page the server gives. A taken cluster beyond it is refused on register.
const MAX_INGRESSES = 100;

type Cluster =
  IngressClusterSelectQuery['response']['adminExecutionEnvironments']['items'][number];

interface IngressClusterSelectProps {
  ingressGatewayGroupId: string;
  /** Execution environment `entityId`, injected by `Form.Item`. */
  value?: string;
  onChange?: (value: string | undefined) => void;
  onSelectNamespace: (namespace: string) => void;
}

const IngressClusterSelect: React.FC<IngressClusterSelectProps> = ({
  ingressGatewayGroupId,
  value,
  onChange,
  onSelectNamespace,
  ...selectProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const deferredSearch = useDebouncedDeferredValue(search);
  const deferredValue = useDeferredValue(value);
  // A searched cluster can be missing from the list once the search is cleared.
  const [pickedName, setPickedName] = useState<BAILabeledValue['label']>();

  const { paginationData, result, loadNext, isLoadingNext } =
    useLazyOffsetPageQuery<IngressClusterSelectQuery, Cluster>(
      graphql`
        query IngressClusterSelectQuery(
          $limit: Int!
          $offset: Int!
          $filter: AdminExecutionEnvironmentFilter
          $ingressGatewayGroupId: UUID!
          $ingressLimit: Int!
        ) {
          adminExecutionEnvironments(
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
              namespace
            }
          }
          ingressGatewayGroup(id: $ingressGatewayGroupId) {
            ingressGateways(limit: $ingressLimit) {
              items {
                executionEnvironmentId
              }
            }
          }
        }
      `,
      { limit: 10 },
      {
        filter: {
          kind: { equals: 'kubernetes' },
          ...(deferredSearch ? { name: { iContains: deferredSearch } } : {}),
        },
        ingressGatewayGroupId,
        ingressLimit: MAX_INGRESSES,
      },
      { fetchPolicy: 'network-only' },
      { getPage: (r) => r.adminExecutionEnvironments },
    );

  const taken = new Set(
    result.ingressGatewayGroup?.ingressGateways.items.map(
      (ingressGateway) => ingressGateway.executionEnvironmentId,
    ),
  );
  const options = (paginationData ?? []).map((cluster) => {
    const reason = taken.has(cluster.entityId)
      ? t('ingressGroup.ClusterHasIngress')
      : !cluster.namespace
        ? t('ingressGroup.ClusterHasNoNamespace')
        : undefined;
    return {
      value: cluster.entityId,
      label: cluster.name,
      description: reason,
      disabled: !!reason,
    };
  });

  return (
    <BAIComplexSelect
      {...selectProps}
      label={t('ingressGroup.Cluster')}
      isLabelHidden
      placeholder={t('ingressGroup.SelectCluster')}
      options={options}
      value={
        deferredValue
          ? {
              value: deferredValue,
              label: pickedName ?? deferredValue,
            }
          : null
      }
      onChange={(next) => {
        const id = Array.isArray(next)
          ? undefined
          : (next?.value as string | undefined);
        onChange?.(id);
        setPickedName(Array.isArray(next) ? undefined : next?.label);
        onSelectNamespace(
          paginationData?.find((cluster) => cluster.entityId === id)
            ?.namespace ?? '',
        );
      }}
      total={result.adminExecutionEnvironments.totalCount}
      searchValue={search}
      onSearch={setSearch}
      isLoading={search !== deferredSearch}
      isLoadingNext={isLoadingNext}
      endReached={loadNext}
    />
  );
};

export default IngressClusterSelect;
