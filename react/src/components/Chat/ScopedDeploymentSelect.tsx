/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  ScopedDeploymentSelectQuery,
  type DeploymentSearchScope,
} from '../../__generated__/ScopedDeploymentSelectQuery.graphql';
import { useSuspendedBackendaiClient } from '../../hooks';
import DeploymentSelect, {
  type DeploymentListSelectProps,
} from './DeploymentSelect';
import {
  type BAIComplexSelectOption,
  useLazyPaginatedQuery,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useDeferredValue, useState } from 'react';
import { graphql } from 'react-relay';

export interface ScopedDeploymentSelectProps extends DeploymentListSelectProps {
  /** Lists every deployment chat can talk to in this scope (ADR 0012). */
  scope: DeploymentSearchScope;
}

export type { DeploymentSearchScope };

const ScopedDeploymentSelect: React.FC<ScopedDeploymentSelectProps> = ({
  scope,
  fetchKey,
  isLoading,
  ...props
}) => {
  'use memo';
  const baiClient = useSuspendedBackendaiClient();
  const [open, setOpen] = useState(false);
  const deferredOpen = useDeferredValue(open);
  const [searchStr, setSearchStr] = useState<string>('');
  const deferredSearchStr = useDeferredValue(searchStr);

  const sharedFilter = deferredSearchStr
    ? { name: { iContains: deferredSearchStr } }
    : undefined;
  // A RUNNING, traffic-active replica on manager 26.8.0+, not terminated before.
  const filter: ScopedDeploymentSelectQuery['variables']['filter'] =
    baiClient.isManagerVersionCompatibleWith('26.8.0')
      ? {
          ...sharedFilter,
          replicas: {
            some: {
              status: { equals: 'RUNNING' },
              trafficStatus: { equals: 'ACTIVE' },
            },
          },
        }
      : { ...sharedFilter, status: { notIn: ['STOPPING', 'STOPPED'] } };

  const {
    paginationData,
    result: { scopedDeployments },
    loadNext,
    isLoadingNext,
  } = useLazyPaginatedQuery<
    ScopedDeploymentSelectQuery,
    NonNullable<
      NonNullable<
        ScopedDeploymentSelectQuery['response']['scopedDeployments']
      >['edges'][number]
    >['node']
  >(
    graphql`
      query ScopedDeploymentSelectQuery(
        $scope: DeploymentSearchScope!
        $offset: Int!
        $limit: Int!
        $filter: DeploymentFilter
      ) {
        scopedDeployments(
          scope: $scope
          offset: $offset
          limit: $limit
          filter: $filter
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
    { scope, filter },
    {
      fetchKey,
      fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
    },
    {
      getTotal: (result) => result.scopedDeployments?.count,
      getItem: (result) =>
        result.scopedDeployments?.edges?.map((edge) => edge?.node),
      getId: (node) => node?.entityId,
    },
  );

  const options: Array<BAIComplexSelectOption> = _.compact(
    _.map(paginationData, (node) =>
      node?.entityId && node.metadata.name
        ? { value: node.entityId, label: node.metadata.name }
        : null,
    ),
  );

  return (
    <DeploymentSelect
      {...props}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        props.onOpenChange?.(isOpen);
      }}
      isLoading={isLoading || searchStr !== deferredSearchStr}
      isLoadingNext={isLoadingNext}
      options={options}
      total={scopedDeployments?.count ?? undefined}
      searchValue={searchStr}
      onSearch={setSearchStr}
      endReached={loadNext}
    />
  );
};

export default ScopedDeploymentSelect;
