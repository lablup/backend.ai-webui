import type { ProjectResourceGroupAlertFragment$key } from '../../../../__generated__/ProjectResourceGroupAlertFragment.graphql';
import type { ProjectResourceGroupAlertQuery } from '../../../../__generated__/ProjectResourceGroupAlertQuery.graphql';
import { Banner } from '@lablup/ui-common/Banner';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

// `style` is the only key any call site passes — see the note in
// DomainResourceGroupAlert.tsx for why `AlertProps` is not re-exported here.
interface ProjectResourceGroupAlertProps {
  projectFairShareFrgmt: ProjectResourceGroupAlertFragment$key;
  isModalOpen: boolean;
  style?: CSSProperties;
}

const ProjectResourceGroupAlert: React.FC<ProjectResourceGroupAlertProps> = ({
  projectFairShareFrgmt,
  isModalOpen,
  ...bannerProps
}) => {
  'use memo';

  const { t } = useTranslation();

  const { resourceGroupId, projectId, project, resourceGroup } = useFragment(
    graphql`
      fragment ProjectResourceGroupAlertFragment on ProjectFairShare {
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
  const { viaProject, viaDomain } =
    useLazyLoadQuery<ProjectResourceGroupAlertQuery>(
      graphql`
        query ProjectResourceGroupAlertQuery(
          $resourceGroupId: UUID!
          $projectId: UUID!
          $domainId: UUID!
        ) {
          viaProject: adminProjectResourceGroups(
            filter: {
              resourceGroupId: { equals: $resourceGroupId }
              projectId: { equals: $projectId }
            }
            limit: 1
          ) {
            totalCount
          }
          viaDomain: adminDomainResourceGroups(
            filter: {
              resourceGroupId: { equals: $resourceGroupId }
              domainId: { equals: $domainId }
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
      {
        fetchPolicy: isModalOpen ? 'network-only' : 'store-only',
      },
    );

  if (viaProject.totalCount + viaDomain.totalCount > 0) {
    return null;
  }

  return (
    <Banner
      role="alert"
      status="warning"
      title={t('fairShare.ProjectNotAllowedInResourceGroup', {
        resourceGroup: resourceGroup?.name ?? '',
      })}
      {...bannerProps}
    />
  );
};

export default ProjectResourceGroupAlert;
