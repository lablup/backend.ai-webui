import { useReloadEntityLabelsQuery } from '../../__generated__/useReloadEntityLabelsQuery.graphql';
import { App } from '../../app-shim';
import useBAILogger from '../../hooks/useBAILogger';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import { useEffect, useEffectEvent } from 'react';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

/**
 * Reads the labels of one row again after they were edited: adding or removing a
 * label changes the items of `entityLabels`, which the bulk mutations do not return.
 */
const useReloadEntityLabels = () => {
  'use memo';
  const relayEnvironment = useRelayEnvironment();
  const { logger } = useBAILogger();
  const { t } = useBAIi18n();
  const { message } = App.useApp();

  const reportFailure = (error: unknown) => {
    logger.error('Failed to reload entity labels', error);
    message.error(t('comp:AgentTable.FailedToLoadCellData'));
  };

  return (nodeId: string) => {
    fetchQuery<useReloadEntityLabelsQuery>(
      relayEnvironment,
      graphql`
        query useReloadEntityLabelsQuery($id: ID!) {
          # A failed labels read nulls the node; without @catch it looks deleted.
          node(id: $id) @catch(to: RESULT) {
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
      next: ({ node }) => {
        if (!node.ok) reportFailure(node.errors);
      },
      error: reportFailure,
    });
  };
};

/**
 * Reads the labels of the row whose detail was open once it closes, however it
 * closed (its button, browser Back): the detail edits them under another field.
 */
export const useReloadEntityLabelsOnClose = (
  openedNodeId: string | undefined,
) => {
  'use memo';
  const reloadEntityLabels = useReloadEntityLabels();
  const onClose = useEffectEvent(reloadEntityLabels);

  useEffect(() => {
    if (!openedNodeId) return;
    return () => onClose(openedNodeId);
  }, [openedNodeId]);
};

export default useReloadEntityLabels;
