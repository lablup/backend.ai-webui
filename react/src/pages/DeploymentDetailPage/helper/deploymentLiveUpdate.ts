/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { isDeploymentInProgress } from 'backend.ai-ui';

export const REVISION_ROLLOUT_POLL_INTERVAL = 5000;

export interface DeploymentLiveUpdateState {
  deploymentStatus: Parameters<typeof isDeploymentInProgress>[0];
  isDeployingDifferentRevision: boolean;
  transitioningReplicaCount: number;
}

/** True while something on the page can still change without a user action. */
export const isDeploymentSettling = ({
  deploymentStatus,
  isDeployingDifferentRevision,
  transitioningReplicaCount,
}: DeploymentLiveUpdateState): boolean =>
  isDeployingDifferentRevision ||
  isDeploymentInProgress(deploymentStatus) ||
  transitioningReplicaCount > 0;

// Polling until `replicaStatusChanged` is implemented (BAI-1762); once it is,
// subscribe here and return null while the subscription is connected.
export const getDeploymentPollInterval = (
  state: DeploymentLiveUpdateState,
): number | null =>
  isDeploymentSettling(state) ? REVISION_ROLLOUT_POLL_INTERVAL : null;
