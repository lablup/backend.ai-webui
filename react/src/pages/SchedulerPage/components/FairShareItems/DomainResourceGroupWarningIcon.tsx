import type { DomainResourceGroupWarningIconFragment$key } from '../../../../__generated__/DomainResourceGroupWarningIconFragment.graphql';
import type { DomainResourceGroupWarningIconQuery } from '../../../../__generated__/DomainResourceGroupWarningIconQuery.graphql';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIIconWithTooltip } from 'backend.ai-ui';
import { includes } from 'lodash-es';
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

  const { domainName, resourceGroupName } = useFragment(
    graphql`
      fragment DomainResourceGroupWarningIconFragment on DomainFairShare {
        domainName
        resourceGroupName
      }
    `,
    domainFairShareFrgmt,
  );

  const { domain } = useLazyLoadQuery<DomainResourceGroupWarningIconQuery>(
    graphql`
      query DomainResourceGroupWarningIconQuery($domainName: String) {
        domain(name: $domainName) {
          scaling_groups
        }
      }
    `,
    { domainName },
    {
      fetchPolicy: 'store-and-network',
    },
  );

  const scalingGroups = domain?.scaling_groups ?? [];

  if (!resourceGroupName || includes(scalingGroups, resourceGroupName)) {
    return null;
  }

  return (
    <BAIIconWithTooltip
      content={t('fairShare.DomainNotAllowedInResourceGroup', {
        resourceGroup: resourceGroupName,
      })}
      icon={<TriangleAlert style={{ color: token('--color-warning') }} />}
    />
  );
};

export default DomainResourceGroupWarningIcon;
