import { useSuspendedBackendaiClient } from '../hooks';
import type { VolumeInfo } from './QuotaPerStorageVolumePanelCard';
import { BAIAlertIconWithTooltip, useSuspenseTanQuery } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface VFolderHostQuotaTriggerProps {
  onOpen: () => void;
}

/**
 * The Host column header's icon that opens the quota-per-volume modal.
 * Renders nothing when no volume reports `quota` in its capabilities.
 */
const VFolderHostQuotaTrigger: React.FC<VFolderHostQuotaTriggerProps> = ({
  onOpen,
}) => {
  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();

  const { data: vhostInfo } = useSuspenseTanQuery<{
    volume_info?: Record<string, Omit<VolumeInfo, 'id'>>;
  } | null>({
    queryKey: ['vhostInfo'],
    queryFn: () => baiClient.vfolder.list_hosts(),
  });

  const hasQuotaSupportedHost = _.some(
    _.values(vhostInfo?.volume_info ?? {}),
    (info) => _.includes(info?.capabilities, 'quota'),
  );
  if (!hasQuotaSupportedHost) return null;

  return (
    <BAIAlertIconWithTooltip
      title={t('data.QuotaPerStorageVolume')}
      iconProps={{
        size: 14,
        // The click must not reach the column header, which sorts on click.
        onClick: (e) => {
          e.stopPropagation();
          onOpen();
        },
        style: { cursor: 'pointer' },
      }}
    />
  );
};

export default VFolderHostQuotaTrigger;
