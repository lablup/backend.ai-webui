/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  ScopedDeploymentSelectQuery,
  type DeploymentScope,
} from '../../__generated__/ScopedDeploymentSelectQuery.graphql';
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
  scope: DeploymentScope;
}

export type { DeploymentScope };

const ScopedDeploymentSelect: React.FC<ScopedDeploymentSelectProps> = ({
  scope,
  fetchKey,
  isLoading,
  ...props
}) => {
  'use memo';
  const [open, setOpen] = useState(false);
  const deferredOpen = useDeferredValue(open);
  const [searchStr, setSearchStr] = useState<string>('');
  const deferredSearchStr = useDeferredValue(searchStr);

  // A RUNNING, traffic-active replica.
  const filter: ScopedDeploymentSelectQuery['variables']['filter'] = {
    ...(deferredSearchStr
      ? { name: { iContains: deferredSearchStr } }
      : undefined),
    replicas: {
      some: {
        state: { equals: 'RUNNING' },
        traffic: { equals: 'ACTIVE' },
      },
    },
  };

  const {
    paginationData,
    result: { scopedDeployments },
    loadNext,
    isLoadingNext,
  } = useLazyPaginatedQuery<
    ScopedDeploymentSelectQuery,
    ScopedDeploymentSelectQuery['response']['scopedDeployments']['items'][number]
  >(
    graphql`
      query ScopedDeploymentSelectQuery(
        $scope: DeploymentScope!
        $offset: Int!
        $limit: Int!
        $filter: ScopedDeploymentFilter
      ) {
        scopedDeployments(
          scope: $scope
          offset: $offset
          limit: $limit
          filter: $filter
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
    { scope, filter },
    {
      fetchKey,
      fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
    },
    {
      // A `store-only` read of a closed select leaves the root field unset.
      getTotal: (result) => result.scopedDeployments?.totalCount ?? 0,
      getItem: (result) => result.scopedDeployments?.items ?? [],
      getId: (node) => node?.entityId,
    },
  );

  const options: Array<BAIComplexSelectOption> = _.compact(
    _.map(paginationData, (node) =>
      node?.entityId && node.name
        ? { value: node.entityId, label: node.name }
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
      total={scopedDeployments?.totalCount}
      searchValue={searchStr}
      onSearch={setSearchStr}
      endReached={loadNext}
    />
  );
};

export default ScopedDeploymentSelect;
