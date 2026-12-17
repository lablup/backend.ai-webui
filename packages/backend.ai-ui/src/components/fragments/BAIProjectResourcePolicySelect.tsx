import { BAIProjectResourcePolicySelectQuery } from '../../__generated__/BAIProjectResourcePolicySelectQuery.graphql';
import BAISelect, { BAISelectProps } from '../BAISelect';
import * as _ from 'lodash-es';
import { graphql, useLazyLoadQuery } from 'react-relay';

// `adminResourcePolicies` returns 10 rows when no bound is given; one bounded
// page lists the policies of a system.
const RESOURCE_POLICY_LIMIT = 100;

export interface BAIProjectResourcePolicySelectProps extends Omit<
  BAISelectProps,
  'options'
> {}

/**
 * Resource policy picker on `adminResourcePolicies` (superadmin, monitor),
 * ordered by name. The value is the resource policy `entityId` (UUID); the
 * label is its name. A user, a project and a domain take the same resource
 * policy.
 */
const BAIProjectResourcePolicySelect = ({
  ...selectProps
}: BAIProjectResourcePolicySelectProps) => {
  const { adminResourcePolicies } =
    useLazyLoadQuery<BAIProjectResourcePolicySelectQuery>(
      graphql`
        query BAIProjectResourcePolicySelectQuery($limit: Int!) {
          adminResourcePolicies(orderBy: [{ name: ASC }], limit: $limit) {
            items {
              id
              entityId
              name
            }
          }
        }
      `,
      { limit: RESOURCE_POLICY_LIMIT },
      {},
    );

  return (
    <BAISelect
      options={_.map(adminResourcePolicies?.items, (policy) => ({
        label: policy.name,
        value: policy.entityId,
      }))}
      showSearch
      {...selectProps}
    />
  );
};

export default BAIProjectResourcePolicySelect;
