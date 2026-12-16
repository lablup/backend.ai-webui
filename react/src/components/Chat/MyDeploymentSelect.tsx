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
import { compact, map } from 'lodash-es';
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
  const sharedFilter = {
    ...(deferredSearchStr
      ? { name: { iContains: deferredSearchStr } }
      : undefined),
    ...(projectId ? { projectId: { equals: projectId } } : undefined),
  };
  // A RUNNING, traffic-active replica.
  const filter: MyDeploymentSelectQuery['variables']['filter'] = {
    ...sharedFilter,
    replicas: {
      some: {
        status: { equals: 'RUNNING' },
        trafficStatus: { equals: 'ACTIVE' },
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
    NonNullable<
      NonNullable<
        MyDeploymentSelectQuery['response']['myDeployments']
      >['edges'][number]
    >['node']
  >(
    graphql`
      query MyDeploymentSelectQuery(
        $offset: Int!
        $limit: Int!
        $filter: DeploymentFilter
      ) {
        myDeployments(offset: $offset, limit: $limit, filter: $filter) {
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
    { filter },
    {
      fetchKey,
      fetchPolicy: deferredOpen ? 'network-only' : 'store-only',
    },
    {
      getTotal: (result) => result.myDeployments?.count,
      getItem: (result) =>
        result.myDeployments?.edges?.map((edge) => edge?.node),
      getId: (node) => node?.entityId,
    },
  );

  const options: Array<BAIComplexSelectOption> = compact(
    map(paginationData, (node) =>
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
      total={myDeployments?.count ?? undefined}
      searchValue={searchStr}
      onSearch={setSearchStr}
      endReached={loadNext}
    />
  );
};

export default MyDeploymentSelect;
