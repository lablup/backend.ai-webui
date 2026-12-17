/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ResourcePolicyNameSelectQuery } from '../../../__generated__/ResourcePolicyNameSelectQuery.graphql';
import { BAISelect, type BAISelectProps } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { graphql, useLazyLoadQuery } from 'react-relay';

// `adminResourcePolicies` returns 10 rows when no bound is given.
const RESOURCE_POLICY_LIMIT = 100;

type ResourcePolicyNameSelectProps = Omit<BAISelectProps, 'options'>;

/** Picks a resource policy by name, the shape plugin settings store. */
const ResourcePolicyNameSelect: React.FC<ResourcePolicyNameSelectProps> = (
  selectProps,
) => {
  'use memo';
  const { adminResourcePolicies } =
    useLazyLoadQuery<ResourcePolicyNameSelectQuery>(
      graphql`
        query ResourcePolicyNameSelectQuery($limit: Int!) {
          adminResourcePolicies(orderBy: [{ name: ASC }], limit: $limit) {
            items {
              id
              name
            }
          }
        }
      `,
      { limit: RESOURCE_POLICY_LIMIT },
      { fetchPolicy: 'store-and-network' },
    );
  return (
    <BAISelect
      showSearch
      options={_.map(adminResourcePolicies.items, (policy) => ({
        value: policy.name,
        label: policy.name,
      }))}
      {...selectProps}
    />
  );
};

export default ResourcePolicyNameSelect;
