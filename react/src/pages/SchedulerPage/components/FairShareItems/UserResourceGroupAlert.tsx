import type { UserResourceGroupAlertQuery } from '../../../../__generated__/UserResourceGroupAlertQuery.graphql';
import { Banner } from '@lablup/ui-common/Banner';
import * as _ from 'lodash-es';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

// `style` is the only key any call site passes (`FairShareWeightSettingModal`;
// `FairShareList` passes none) — see the note in DomainResourceGroupAlert.tsx.
interface UserResourceGroupAlertProps {
  isModalOpen?: boolean;
  resourceGroupId: string;
  domainId: string;
  projectId: string;
  style?: CSSProperties;
}

const UserResourceGroupAlert: React.FC<UserResourceGroupAlertProps> = ({
  isModalOpen,
  resourceGroupId,
  domainId,
  projectId,
  ...bannerProps
}) => {
  'use memo';

  const { t } = useTranslation();

  const { project, resourceGroup, viaProject, viaDomain } =
    useLazyLoadQuery<UserResourceGroupAlertQuery>(
      graphql`
        query UserResourceGroupAlertQuery(
          $resourceGroupId: UUID!
          $domainId: UUID!
          $projectId: UUID!
        ) {
          project(id: $projectId) {
            name
          }
          resourceGroup(id: $resourceGroupId) {
            name
          }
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
      { resourceGroupId, domainId, projectId },
      {
        fetchPolicy: _.isUndefined(isModalOpen)
          ? 'network-only'
          : isModalOpen
            ? 'network-only'
            : 'store-only',
      },
    );

  if (!resourceGroupId || viaProject.totalCount + viaDomain.totalCount > 0) {
    return null;
  }

  return (
    <Banner
      role="alert"
      status="warning"
      title={t('fairShare.UserNotAllowedInResourceGroup', {
        project: project?.name,
        resourceGroup: resourceGroup?.name ?? '',
      })}
      {...bannerProps}
    />
  );
};

export default UserResourceGroupAlert;
