import type { ProjectResourceGroupWarningIconFragment$key } from '../../../../__generated__/ProjectResourceGroupWarningIconFragment.graphql';
import type { ProjectResourceGroupWarningIconQuery } from '../../../../__generated__/ProjectResourceGroupWarningIconQuery.graphql';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIIconWithTooltip } from 'backend.ai-ui';
import { TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

interface ProjectResourceGroupWarningIconProps {
  projectFairShareFrgmt: ProjectResourceGroupWarningIconFragment$key;
}

const ProjectResourceGroupWarningIcon: React.FC<
  ProjectResourceGroupWarningIconProps
> = ({ projectFairShareFrgmt }) => {
  'use memo';

  const { t } = useTranslation();
  const { token } = useTheme();

  const { resourceGroupId, projectId, project, resourceGroup } = useFragment(
    graphql`
      fragment ProjectResourceGroupWarningIconFragment on ProjectFairShare {
        resourceGroupId
        projectId
        project {
          domainId
        }
        resourceGroup {
          name
        }
      }
    `,
    projectFairShareFrgmt,
  );

  // The project may also use the resource groups of its domain.
  const { allowed } = useLazyLoadQuery<ProjectResourceGroupWarningIconQuery>(
    graphql`
      query ProjectResourceGroupWarningIconQuery(
        $resourceGroupId: UUID!
        $projectId: UUID!
        $domainId: UUID!
      ) {
        allowed: adminResourceGroups(
          filter: {
            entityId: { equals: $resourceGroupId }
            OR: [
              { projects: { some: { projectId: { equals: $projectId } } } }
              { domains: { some: { domainId: { equals: $domainId } } } }
            ]
          }
          limit: 1
        ) {
          totalCount
        }
      }
    `,
    {
      resourceGroupId,
      projectId,
      domainId: project?.domainId ?? '',
    },
  );

  if (allowed.totalCount > 0) {
    return null;
  }

  return (
    <BAIIconWithTooltip
      content={t('fairShare.ProjectNotAllowedInResourceGroup', {
        resourceGroup: resourceGroup?.name ?? '',
      })}
      icon={<TriangleAlert style={{ color: token('--color-warning') }} />}
    />
  );
};

export default ProjectResourceGroupWarningIcon;
