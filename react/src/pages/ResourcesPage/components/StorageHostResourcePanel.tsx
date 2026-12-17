/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { StorageHostResourcePanelFragment$key } from '../../../__generated__/StorageHostResourcePanelFragment.graphql';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Token } from '@lablup/ui-common/Token';
import { BAICard, BAIFlex, BAIMetadataList } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const StorageHostResourcePanel: React.FC<{
  storageVolumeFrgmt: StorageHostResourcePanelFragment$key | null;
}> = ({ storageVolumeFrgmt: resourceFrgmt }) => {
  const { t } = useTranslation();

  const volume = useFragment(
    graphql`
      fragment StorageHostResourcePanelFragment on StorageVolume {
        state
        storageBackend {
          name
          storageBackendType {
            name
            capabilities
          }
        }
        storageGroup {
          name
        }
      }
    `,
    resourceFrgmt,
  );

  // TODO(needs-backend): usage and capacity of the volume, until the storage
  // proxy usage API exists (`StorageVolume.usageExposure` has no values).
  return (
    <BAICard>
      <BAIMetadataList columns={2}>
        <MetadataListItem label={t('storageHost.StorageBackend')}>
          {volume?.storageBackend?.name}
        </MetadataListItem>
        <MetadataListItem label={t('agent.BackendType')}>
          {volume?.storageBackend?.storageBackendType?.name}
        </MetadataListItem>
        <MetadataListItem label={t('storageHost.StorageGroup')}>
          {volume?.storageGroup?.name}
        </MetadataListItem>
        <MetadataListItem label={t('general.Status')}>
          {volume?.state}
        </MetadataListItem>
        <MetadataListItem label={t('agent.Capabilities')}>
          <BAIFlex gap="xs" wrap="wrap">
            {_.map(
              volume?.storageBackend?.storageBackendType?.capabilities,
              (cap) => (
                <Token key={cap} label={cap} />
              ),
            )}
          </BAIFlex>
        </MetadataListItem>
      </BAIMetadataList>
    </BAICard>
  );
};

export default StorageHostResourcePanel;
