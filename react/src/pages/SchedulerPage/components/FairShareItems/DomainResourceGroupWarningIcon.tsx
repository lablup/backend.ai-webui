import type { DomainResourceGroupWarningIconFragment$key } from '../../../../__generated__/DomainResourceGroupWarningIconFragment.graphql';
import type { DomainResourceGroupWarningIconQuery } from '../../../../__generated__/DomainResourceGroupWarningIconQuery.graphql';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIIconWithTooltip } from 'backend.ai-ui';
import { TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

interface DomainResourceGroupWarningIconProps {
  domainFairShareFrgmt: DomainResourceGroupWarningIconFragment$key;
}

const DomainResourceGroupWarningIcon: React.FC<
  DomainResourceGroupWarningIconProps
> = ({ domainFairShareFrgmt }) => {
  'use memo';

  const { t } = useTranslation();
  const { token } = useTheme();

  const { resourceGroupId, domainId, resourceGroup } = useFragment(
    graphql`
      fragment DomainResourceGroupWarningIconFragment on DomainFairShare {
        resourceGroupId
        domainId
        resourceGroup {
          name
        }
      }
    `,
    domainFairShareFrgmt,
  );

  const { allowed } = useLazyLoadQuery<DomainResourceGroupWarningIconQuery>(
    graphql`
      query DomainResourceGroupWarningIconQuery(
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
      fetchPolicy: 'store-and-network',
    },
  );

  if (allowed.totalCount > 0) {
    return null;
  }

  return (
    <BAIIconWithTooltip
      content={t('fairShare.DomainNotAllowedInResourceGroup', {
        resourceGroup: resourceGroup?.name ?? '',
      })}
      icon={<TriangleAlert style={{ color: token('--color-warning') }} />}
    />
  );
};

export default DomainResourceGroupWarningIcon;
