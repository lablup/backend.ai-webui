/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentSelectQuery } from '../../__generated__/DeploymentSelectQuery.graphql';
import type { useSuspendedBackendaiClient } from '../../hooks';

type DeploymentFilter = NonNullable<
  DeploymentSelectQuery['variables']['filter']
>;

/**
 * Deployments chat can talk to: a RUNNING, traffic-active replica on manager
 * 26.8.0+, not terminated on older ones; narrowed to `projectId` when given,
 * else to `domainName` when given.
 */
export const chatDeploymentFilter = (
  baiClient: ReturnType<typeof useSuspendedBackendaiClient>,
  projectId?: string | null,
  nameFilter?: Pick<DeploymentFilter, 'name'>,
  domainName?: string | null,
): DeploymentFilter => {
  const projectFilter = projectId
    ? { projectId: { equals: projectId } }
    : domainName
      ? { domainName: { equals: domainName } }
      : undefined;
  return baiClient.isManagerVersionCompatibleWith('26.8.0')
    ? {
        ...nameFilter,
        ...projectFilter,
        replicas: {
          some: {
            status: { equals: 'RUNNING' },
            trafficStatus: { equals: 'ACTIVE' },
          },
        },
      }
    : {
        ...nameFilter,
        ...projectFilter,
        status: { notIn: ['STOPPING', 'STOPPED'] },
      };
};
