import { useReloadEntityLabelsQuery } from '../__generated__/useReloadEntityLabelsQuery.graphql';
import useBAILogger from './useBAILogger';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

/**
 * Reads the labels of one row again after they were edited: adding or removing a
 * label changes the items of `entityLabels`, which the bulk mutations do not return.
 */
const useReloadEntityLabels = () => {
  'use memo';
  const relayEnvironment = useRelayEnvironment();
  const { logger } = useBAILogger();

  return (nodeId: string) => {
    fetchQuery<useReloadEntityLabelsQuery>(
      relayEnvironment,
      graphql`
        query useReloadEntityLabelsQuery($id: ID!) {
          node(id: $id) {
            ... on User {
              entityLabels(orderBy: [{ key: ASC }], limit: 100) {
                ...BAIEntityLabelTokensFragment
                ...BAIEntityLabelSettingModalFragment
              }
            }
            ... on Role {
              entityLabels(orderBy: [{ key: ASC }], limit: 100) {
                ...BAIEntityLabelTokensFragment
                ...BAIEntityLabelSettingModalFragment
              }
            }
            ... on RolePreset {
              entityLabels(orderBy: [{ key: ASC }], limit: 100) {
                ...BAIEntityLabelTokensFragment
                ...BAIEntityLabelSettingModalFragment
              }
            }
            ... on DeploymentRevisionPreset {
              entityLabels(orderBy: [{ key: ASC }], limit: 100) {
                ...BAIEntityLabelTokensFragment
                ...BAIEntityLabelSettingModalFragment
              }
            }
          }
        }
      `,
      { id: nodeId },
      { fetchPolicy: 'network-only' },
    ).subscribe({
      error: (error: Error) => {
        logger.error('Failed to reload entity labels', error);
      },
    });
  };
};

export default useReloadEntityLabels;
