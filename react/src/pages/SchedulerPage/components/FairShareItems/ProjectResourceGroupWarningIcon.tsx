import type { ProjectResourceGroupWarningIconFragment$key } from '../../../../__generated__/ProjectResourceGroupWarningIconFragment.graphql';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIIconWithTooltip } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface ProjectResourceGroupWarningIconProps {
  projectFairShareFrgmt: ProjectResourceGroupWarningIconFragment$key;
  /** Projects and domains allowed in the resource group; null when they could not be read. */
  allowedProjectIds: ReadonlyArray<string> | null | undefined;
  allowedDomainNames: ReadonlyArray<string> | null | undefined;
}

const ProjectResourceGroupWarningIcon: React.FC<
  ProjectResourceGroupWarningIconProps
> = ({ projectFairShareFrgmt, allowedProjectIds, allowedDomainNames }) => {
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

  if (
    !resourceGroupName ||
    !allowedProjectIds ||
    !allowedDomainNames ||
    _.includes(allowedProjectIds, projectId) ||
    _.includes(allowedDomainNames, domainName)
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
