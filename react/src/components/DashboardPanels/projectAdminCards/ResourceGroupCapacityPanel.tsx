/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ResourceGroupCapacityPanelQuery } from '../../../__generated__/ResourceGroupCapacityPanelQuery.graphql';
import MemberCard from '../memberCards/MemberCard';
import ResourceUsageBars from '../memberCards/ResourceUsageBars';
import { toLimitUsageRows } from '../memberCards/memberCardData';
import { readPrimary } from '../panelPermission';
import type { PanelComponentProps } from '../types';
import { Text } from '@lablup/ui-common/Text';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const ResourceGroupCapacity: React.FC<{
  resourceGroupId: string;
  fetchKey: string;
}> = ({ resourceGroupId, fetchKey }) => {
  'use memo';
  const variables = useDeferredValue({ id: resourceGroupId });
  const data = useLazyLoadQuery<ResourceGroupCapacityPanelQuery>(
    graphql`
      query ResourceGroupCapacityPanelQuery($id: UUID!) {
        resourceGroup(id: $id) @catch(to: RESULT) {
          resourceInfo {
            capacity {
              slotName
              quantity
            }
            used {
              slotName
              quantity
            }
          }
        }
      }
    `,
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const usage = readPrimary(data.resourceGroup)?.resourceInfo;
  return (
    <ResourceUsageBars
      rows={toLimitUsageRows(
        usage && {
          used: usage.used,
          limits: usage.capacity,
        },
      )}
    />
  );
};

/** Used against capacity in the card's resource group (the header's group by default). */
const ResourceGroupCapacityPanel: React.FC<PanelComponentProps> = ({
  vars,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <MemberCard
      title={t('dashboard.card.ResourceGroupCapacity')}
      tooltip={t('dashboard.card.ResourceGroupCapacityTooltip')}
      fetchKey={fetchKey}
    >
      {(key) =>
        !vars.resourceGroup ? (
          <Text type="supporting">{t('dashboard.card.NoResourceGroup')}</Text>
        ) : (
          <ResourceGroupCapacity
            resourceGroupId={vars.resourceGroup}
            fetchKey={key}
          />
        )
      }
    </MemberCard>
  );
};

export default ResourceGroupCapacityPanel;
