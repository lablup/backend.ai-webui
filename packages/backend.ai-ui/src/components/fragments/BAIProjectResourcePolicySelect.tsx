import { BAIProjectResourcePolicySelectQuery } from '../../__generated__/BAIProjectResourcePolicySelectQuery.graphql';
import BAISelect, { BAISelectProps } from '../BAISelect';
import { map, sortBy } from 'lodash-es';
import { graphql, useLazyLoadQuery } from 'react-relay';

export interface BAIProjectResourcePolicySelectProps extends Omit<
  BAISelectProps,
  'options'
> {}

const BAIProjectResourcePolicySelect = ({
  ...selectProps
}: BAIProjectResourcePolicySelectProps) => {
  const { project_resource_policies } =
    useLazyLoadQuery<BAIProjectResourcePolicySelectQuery>(
      graphql`
        query BAIProjectResourcePolicySelectQuery {
          project_resource_policies {
            id
            name
          }
        }
      `,
      {},
      {},
    );

  return (
    <BAISelect
      options={map(sortBy(project_resource_policies, 'name'), (policy) => {
        return {
          label: policy?.name,
          value: policy?.name,
        };
      })}
      showSearch
      {...selectProps}
    />
  );
};

export default BAIProjectResourcePolicySelect;
