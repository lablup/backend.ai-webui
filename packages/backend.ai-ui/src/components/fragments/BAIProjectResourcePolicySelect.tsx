import { BAIProjectResourcePolicySelectQuery } from '../../__generated__/BAIProjectResourcePolicySelectQuery.graphql';
import useRefreshedLazyLoadQuery from '../../hooks/useRefreshedLazyLoadQuery';
import BAISelect, { BAISelectProps } from '../BAISelect';
import * as _ from 'lodash-es';
import { graphql } from 'react-relay';

export interface BAIProjectResourcePolicySelectProps extends Omit<
  BAISelectProps,
  'options'
> {}

const BAIProjectResourcePolicySelect = ({
  ...selectProps
}: BAIProjectResourcePolicySelectProps) => {
  const { project_resource_policies } =
    useRefreshedLazyLoadQuery<BAIProjectResourcePolicySelectQuery>(
      graphql`
        query BAIProjectResourcePolicySelectQuery {
          project_resource_policies {
            id
            name
          }
        }
      `,
      {},
    );

  return (
    <BAISelect
      options={_.map(_.sortBy(project_resource_policies, 'name'), (policy) => {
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
