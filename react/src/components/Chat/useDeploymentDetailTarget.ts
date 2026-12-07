/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { buildPath } from '../../helper/pathBuilder';
import { useSuspendedBackendaiClient } from '../../hooks';
import { useAccessibleProjects } from '../../hooks/useAccessibleProjects';
import { useProjectPath, useRouteScope } from '../../hooks/useRouteScope';

export interface DeploymentDetailTarget {
  path: string;
  /** Set when the path opens another project the user can enter. */
  otherProjectName?: string;
}

/**
 * Where chat opens a deployment's detail page: the admin console's page for a
 * superadmin in the admin console or outside their projects (that route is
 * superadmin-only), else the page of the deployment's own project.
 */
export const useDeploymentDetailTarget = () => {
  'use memo';
  const baiClient = useSuspendedBackendaiClient();
  const routeScope = useRouteScope();
  const buildProjectPath = useProjectPath();
  const { accessibleProjects, personalProject } = useAccessibleProjects();
  const enterableProjects = [...(accessibleProjects ?? []), personalProject];

  return (
    deploymentId: string,
    deploymentProjectId?: string | null,
    currentProjectId?: string | null,
  ): DeploymentDetailTarget => {
    const feature = `deployments/${deploymentId}`;
    const targetProject = deploymentProjectId
      ? enterableProjects.find((project) => project?.id === deploymentProjectId)
      : undefined;
    if (
      baiClient.is_superadmin &&
      (routeScope === 'admin' || (!!deploymentProjectId && !targetProject))
    ) {
      return { path: buildPath('admin', feature) };
    }
    if (targetProject?.name && targetProject.id !== currentProjectId) {
      return {
        path: buildPath('project', feature, targetProject.name),
        otherProjectName: targetProject.name,
      };
    }
    return {
      path: buildProjectPath(feature, {
        scope: routeScope === 'admin' ? 'project' : undefined,
      }),
    };
  };
};
