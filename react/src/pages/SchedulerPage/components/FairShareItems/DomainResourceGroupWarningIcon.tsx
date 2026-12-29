import type { DomainResourceGroupWarningIconFragment$key } from '../../../../__generated__/DomainResourceGroupWarningIconFragment.graphql';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIIconWithTooltip } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface DomainResourceGroupWarningIconProps {
  domainFairShareFrgmt: DomainResourceGroupWarningIconFragment$key;
  /** Domains allowed in the resource group; null when they could not be read. */
  allowedDomainNames: ReadonlyArray<string> | null | undefined;
}

const DomainResourceGroupWarningIcon: React.FC<
  DomainResourceGroupWarningIconProps
> = ({ domainFairShareFrgmt, allowedDomainNames }) => {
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

  if (
    !resourceGroupName ||
    !allowedDomainNames ||
    _.includes(allowedDomainNames, domainName)
  ) {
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
