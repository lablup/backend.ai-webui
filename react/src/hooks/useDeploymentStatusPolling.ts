/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { isDeploymentTerminating } from '../components/DeploymentStatusCategoryControl';
import { useStatusPolling } from 'backend.ai-ui';
import { graphql } from 'react-relay';

const DEPLOYMENT_TRANSITION_STATES = [
  'DEPLOYING',
  'ROLLING_BACK',
  'TERMINATING',
];

// A PENDING deployment waits for its first revision; it only moves once one
// is targeted.
export const isDeploymentInTransition = (deployment: {
  state?: string | null;
  desiredState?: string | null;
  targetRevisionId?: string | null;
}): boolean =>
  isDeploymentTerminating(deployment) ||
  (deployment.state === 'PENDING' && deployment.targetRevisionId != null) ||
  DEPLOYMENT_TRANSITION_STATES.includes(deployment.state ?? '');

/**
 * Re-reads the rows in transition through `nodes(ids)` every 2 s. The list
 * itself is refreshed by the page's own refresh button.
 */
export const useDeploymentStatusPolling = (
  deployments: ReadonlyArray<{
    id: string;
    state?: string | null;
    desiredState?: string | null;
    targetRevisionId?: string | null;
  }>,
  onReload?: () => void,
) => {
  useStatusPolling({
    nodesQuery: graphql`
      query useDeploymentStatusPollingQuery($ids: [ID!]!) {
        nodes(ids: $ids) {
          ... on Deployment {
            id
            state
            desiredState
            targetRevisionId
            replicaCount
            desiredReplicaCount
          }
        }
      }
    `,
    transitionIds: deployments
      .filter(isDeploymentInTransition)
      .map((deployment) => deployment.id),
    onStableTick: () => {},
    // A row that went away (purged) leaves the list on the next read.
    onVanished: () => onReload?.(),
  });
};
