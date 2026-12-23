/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AgentResourcesFragment$key } from '../../__generated__/AgentResourcesFragment.graphql';
import { useResourceSlotsDetails } from '../../hooks/backendai';
import SimpleProgressWithLabel from '../SimpleProgressWithLabel';
import { Grid } from '@lablup/ui-common/Grid';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import {
  BAICard,
  BAIFlex,
  BAIMetadataList,
  BAIText,
  convertToBinaryUnit,
  ResourceTypeIcon,
  formatNumber,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface AgentResourcesProps {
  agentFrgmt?: AgentResourcesFragment$key | null;
}

const AgentResources: React.FC<AgentResourcesProps> = ({ agentFrgmt }) => {
  'use memo';

  const { t } = useTranslation();
  const { mergedResourceSlots } = useResourceSlotsDetails();

  const agent = useFragment(
    graphql`
      fragment AgentResourcesFragment on Agent {
        resources {
          slotName
          capacity
          used
          reserved
        }
      }
    `,
    agentFrgmt,
  );

  return (
    <BAICard>
      <BAIMetadataList columns="single">
        <MetadataListItem label={t('agent.ResourceAllocation')}>
          <Grid columns={{ minWidth: 280, max: 2 }} gap={2}>
            {_.map(agent?.resources, (resource) => {
              const key = resource.slotName;
              const capacity = _.toNumber(resource.capacity);
              if (!capacity) return null;
              const slot = mergedResourceSlots?.[key];
              const percent = _.toFinite(
                (_.toNumber(resource.used) / capacity) * 100,
              );
              const isMem = key === 'mem';
              const format = (value: string) =>
                isMem
                  ? `${convertToBinaryUnit(value, 'g')?.displayValue}`
                  : formatNumber(value);
              const reserved = _.toNumber(resource.reserved);
              return (
                <SimpleProgressWithLabel
                  key={key}
                  size="default"
                  title={
                    <BAIFlex gap="xxs">
                      <ResourceTypeIcon key={key} type={key} />
                      {slot?.human_readable_name ?? key}
                    </BAIFlex>
                  }
                  percent={percent.toString()}
                  description={`${format(resource.used)} / ${format(resource.capacity)}${
                    isMem ? '' : ` ${slot?.display_unit ?? ''}`
                  }${reserved > 0 ? ` (${t('agent.Reserved')} ${format(resource.reserved)})` : ''}`}
                />
              );
            })}
          </Grid>
          {_.isEmpty(agent?.resources) && <BAIText type="secondary">-</BAIText>}
        </MetadataListItem>
      </BAIMetadataList>
    </BAICard>
  );
};

export default AgentResources;
