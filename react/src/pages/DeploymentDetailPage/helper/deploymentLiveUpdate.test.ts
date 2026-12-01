/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  getDeploymentPollInterval,
  REVISION_ROLLOUT_POLL_INTERVAL,
} from './deploymentLiveUpdate';

const settled = {
  deploymentStatus: 'READY' as const,
  isDeployingDifferentRevision: false,
  transitioningReplicaCount: 0,
};

describe('getDeploymentPollInterval', () => {
  it('does not poll an idle, settled deployment', () => {
    expect(getDeploymentPollInterval(settled)).toBeNull();
    expect(
      getDeploymentPollInterval({ ...settled, deploymentStatus: 'STOPPED' }),
    ).toBeNull();
  });

  it('polls while a replica is provisioning or terminating', () => {
    expect(
      getDeploymentPollInterval({ ...settled, transitioningReplicaCount: 1 }),
    ).toBe(REVISION_ROLLOUT_POLL_INTERVAL);
  });

  it('polls while a revision rolls out', () => {
    expect(
      getDeploymentPollInterval({
        ...settled,
        isDeployingDifferentRevision: true,
      }),
    ).toBe(REVISION_ROLLOUT_POLL_INTERVAL);
  });

  it.each(['DEPLOYING', 'SCALING'] as const)(
    'polls while the deployment is %s',
    (deploymentStatus) => {
      expect(getDeploymentPollInterval({ ...settled, deploymentStatus })).toBe(
        REVISION_ROLLOUT_POLL_INTERVAL,
      );
    },
  );

  it('does not poll a PENDING deployment with nothing transitioning', () => {
    expect(
      getDeploymentPollInterval({ ...settled, deploymentStatus: 'PENDING' }),
    ).toBeNull();
  });
});
