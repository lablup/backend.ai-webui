/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { IngressGatewayClusterSelectQuery } from '../../../__generated__/IngressGatewayClusterSelectQuery.graphql';
import {
  BAIComplexSelect,
  type BAILabeledValue,
  useDebouncedDeferredValue,
  useLazyOffsetPageQuery,
} from 'backend.ai-ui';
import { useDeferredValue, useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql } from 'react-relay';

// The largest page the server gives. A taken cluster beyond it is refused on register.
const MAX_INGRESS_GATEWAYS = 100;

type Cluster =
  IngressGatewayClusterSelectQuery['response']['adminExecutionEnvironments']['items'][number];

interface IngressGatewayClusterSelectProps {
  ingressGatewayGroupId: string;
  /** Execution environment `entityId`, injected by `Form.Item`. */
  value?: string;
  onChange?: (value: string | undefined) => void;
  onSelectNamespace: (namespace: string) => void;
  /** `true` once the cluster list is read and the field is on screen. */
  onReadyChange: (ready: boolean) => void;
}

const IngressGatewayClusterSelect: React.FC<
  IngressGatewayClusterSelectProps
> = ({
  ingressGatewayGroupId,
  value,
  onChange,
  onSelectNamespace,
  onReadyChange,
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
    useLazyOffsetPageQuery<IngressGatewayClusterSelectQuery, Cluster>(
      graphql`
        query IngressGatewayClusterSelectQuery(
          $limit: Int!
          $offset: Int!
          $filter: AdminExecutionEnvironmentFilter
          $ingressGatewayGroupId: UUID!
          $ingressGatewayLimit: Int!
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
            ingressGateways(limit: $ingressGatewayLimit) {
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
        ingressGatewayLimit: MAX_INGRESS_GATEWAYS,
      },
      { fetchPolicy: 'network-only' },
      { getPage: (r) => r.adminExecutionEnvironments },
    );

  const taken = new Set(
    result.ingressGatewayGroup?.ingressGateways.items.map(
      (ingressGateway) => ingressGateway.executionEnvironmentId,
    ),
  );
  const reportReady = useEffectEvent(onReadyChange);
  useEffect(() => {
    reportReady(true);
    return () => reportReady(false);
  }, []);

  const options = (paginationData ?? []).map((cluster) => {
    const reason = taken.has(cluster.entityId)
      ? t('ingressGatewayGroup.ClusterHasIngressGateway')
      : !cluster.namespace
        ? t('ingressGatewayGroup.ClusterHasNoNamespace')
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
      label={t('ingressGatewayGroup.Cluster')}
      isLabelHidden
      placeholder={t('ingressGatewayGroup.SelectCluster')}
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

export default IngressGatewayClusterSelect;
