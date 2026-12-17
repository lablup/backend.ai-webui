import type { DomainResourceGroupAlertFragment$key } from '../../../../__generated__/DomainResourceGroupAlertFragment.graphql';
import type { DomainResourceGroupAlertQuery } from '../../../../__generated__/DomainResourceGroupAlertQuery.graphql';
import { Banner } from '@lablup/ui-common/Banner';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

// The pass-through prop bag was `AlertProps` so the modal could space the
// banner with `style`. `style` is the only key any call site passes
// (`FairShareWeightSettingModal`, measured), so it is restated here instead of
// re-exporting a whole component's props — which is what kept this file in the
// antd import graph (P15).
interface DomainResourceGroupAlertProps {
  domainFairShareFrgmt: DomainResourceGroupAlertFragment$key;
  isModalOpen: boolean;
  style?: CSSProperties;
}

const DomainResourceGroupAlert: React.FC<DomainResourceGroupAlertProps> = ({
  domainFairShareFrgmt,
  isModalOpen,
  ...bannerProps
}) => {
  'use memo';

  const { t } = useTranslation();

  const { resourceGroupId, domainId, resourceGroup } = useFragment(
    graphql`
      fragment DomainResourceGroupAlertFragment on DomainFairShare {
        resourceGroupId
        domainId
        resourceGroup {
          name
        }
      }
    `,
    domainFairShareFrgmt,
  );

  const { allowed } = useLazyLoadQuery<DomainResourceGroupAlertQuery>(
    graphql`
      query DomainResourceGroupAlertQuery(
        $resourceGroupId: UUID!
        $domainId: UUID!
      ) {
        allowed: adminResourceGroups(
          filter: {
            entityId: { equals: $resourceGroupId }
            domains: { some: { domainId: { equals: $domainId } } }
          }
          limit: 1
        ) {
          totalCount
        }
      }
    `,
    { resourceGroupId, domainId },
    {
      fetchPolicy: isModalOpen ? 'network-only' : 'store-only',
    },
  );

  if (allowed.totalCount > 0) {
    return null;
  }

  return (
    <Banner
      role="alert"
      status="warning"
      title={t('fairShare.DomainNotAllowedInResourceGroup', {
        resourceGroup: resourceGroup?.name ?? '',
      })}
      {...bannerProps}
    />
  );
};

export default DomainResourceGroupAlert;
