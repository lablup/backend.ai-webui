/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { MyDeploymentSelectQuery } from '../../__generated__/MyDeploymentSelectQuery.graphql';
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

/** The user's own deployments chat can talk to, in `project` when it is set. */
const MyDeploymentSelect: React.FC<DeploymentListSelectProps> = ({
  fetchKey,
  isLoading,
  ...props
}) => {
  'use memo';
  const [open, setOpen] = useState(false);
  const deferredOpen = useDeferredValue(open);
  const [searchStr, setSearchStr] = useState<string>('');
  const deferredSearchStr = useDeferredValue(searchStr);

  const projectId = props.project?.id;
  // A RUNNING, traffic-active replica.
  const filter: MyDeploymentSelectQuery['variables']['filter'] = {
    ...(deferredSearchStr
      ? { name: { iContains: deferredSearchStr } }
      : undefined),
    ...(projectId ? { projectId: { equals: projectId } } : undefined),
    replicas: {
      some: {
        state: { equals: 'RUNNING' },
        traffic: { equals: 'ACTIVE' },
      },
    },
  };

  const {
    paginationData,
    result: { myDeployments },
    loadNext,
    isLoadingNext,
  } = useLazyPaginatedQuery<
    MyDeploymentSelectQuery,
    MyDeploymentSelectQuery['response']['myDeployments']['items'][number]
  >(
    graphql`
      query MyDeploymentSelectQuery(
        $offset: Int!
        $limit: Int!
        $filter: ScopedDeploymentFilter
      ) {
        myDeployments(offset: $offset, limit: $limit, filter: $filter) {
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
    { filter },
    {
      fetchKey,
      fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
    },
    {
      // A `store-only` read of a closed select leaves the root field unset.
      getTotal: (result) => result.myDeployments?.totalCount ?? 0,
      getItem: (result) => result.myDeployments?.items ?? [],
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
      total={myDeployments?.totalCount}
      searchValue={searchStr}
      onSearch={setSearchStr}
      endReached={loadNext}
    />
  );
};

export default MyDeploymentSelect;
