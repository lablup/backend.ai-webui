import type { ProjectResourceGroupWarningIconFragment$key } from '../../../../__generated__/ProjectResourceGroupWarningIconFragment.graphql';
import type { ProjectResourceGroupWarningIconQuery } from '../../../../__generated__/ProjectResourceGroupWarningIconQuery.graphql';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIIconWithTooltip } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

interface ProjectResourceGroupWarningIconProps {
  projectFairShareFrgmt: ProjectResourceGroupWarningIconFragment$key;
}

const ProjectResourceGroupWarningIcon: React.FC<
  ProjectResourceGroupWarningIconProps
> = ({ projectFairShareFrgmt }) => {
  const { t } = useTranslation();
  const { token } = useTheme();

  const { projectId, domainName, resourceGroupName } = useFragment(
    graphql`
      fragment ProjectResourceGroupWarningIconFragment on ProjectFairShare {
        projectId
        domainName
        resourceGroupName
      }
    `,
    projectFairShareFrgmt,
  );

  const { group, domain } =
    useLazyLoadQuery<ProjectResourceGroupWarningIconQuery>(
      graphql`
        query ProjectResourceGroupWarningIconQuery(
          $projectId: UUID!
          $domainName: String
        ) {
          group(id: $projectId, domain_name: $domainName) {
            id
            scaling_groups
          }
          domain(name: $domainName) {
            scaling_groups
          }
        }
      `,
      { projectId, domainName },
      // One request per row: saving a project's resource groups marks its record stale.
      { fetchPolicy: 'store-or-network' },
    );

  const projectScalingGroups = group?.scaling_groups ?? [];
  const domainScalingGroups = domain?.scaling_groups ?? [];

  if (
    !resourceGroupName ||
    _.includes(projectScalingGroups, resourceGroupName) ||
    _.includes(domainScalingGroups, resourceGroupName)
  ) {
    return null;
  }

  return (
    <BAIIconWithTooltip
      content={t('fairShare.ProjectNotAllowedInResourceGroup', {
        resourceGroup: resourceGroupName,
      })}
      icon={<TriangleAlert style={{ color: token('--color-warning') }} />}
    />
  );
};

export default ProjectResourceGroupWarningIcon;
