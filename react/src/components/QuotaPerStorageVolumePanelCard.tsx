/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import StorageSelect from './StorageSelect';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { BAIFlex, BAISkeleton } from 'backend.ai-ui';
import React, { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';

export type VolumeInfo = {
  id: string;
  backend: string;
  capabilities: string[];
  // `usage` is optional because `vfolder.list_hosts()` only attaches it for
  // hosts that can report capacity; `usage.percentage` is optional because
  // even a reporting host may omit the percentage (rendered as "Unknown").
  usage?: {
    percentage?: number;
  };
  sftp_scaling_groups: string[];
};

interface QuotaPerStorageVolumePanelCardProps {
  /**
   * Pre-selects a volume so the content renders that host's quota immediately
   * (e.g. when opened from a specific folder row). When provided, the built-in
   * usage-based auto-select is disabled; users can still switch volumes via
   * the inline `StorageSelect`.
   */
  defaultVolumeInfo?: VolumeInfo;
}

interface QuotaScopeContentProps {
  selectedVolumeInfo: VolumeInfo | undefined;
}

// TODO(needs-backend): v2 has no storage volume usage or quota scope read, so the quota is hidden.
const QuotaScopeContent: React.FC<QuotaScopeContentProps> = () => {
  'use memo';
  const { t } = useTranslation();
  return (
    <EmptyState
      title={t('storageHost.QuotaDoesNotSupported')}
      style={{ margin: 'auto 25px' }}
    />
  );
};

// Modal-body view for per-volume quota. Intentionally not wrapped in a BAICard
// — the consuming Modal provides its own title and chrome, so a nested card
// would duplicate the header and inflate the modal visually.
const QuotaPerStorageVolumePanelCard: React.FC<
  QuotaPerStorageVolumePanelCardProps
> = ({ defaultVolumeInfo }) => {
  'use memo';
  const [selectedVolumeInfo, setSelectedVolumeInfo] = useState<
    VolumeInfo | undefined
  >(defaultVolumeInfo);
  // Reset the inline selection when the consumer passes a different
  // `defaultVolumeInfo` while the panel stays mounted (e.g., reopened for a
  // different host). Compare ids only — following the
  // "storing info from previous renders" pattern
  // (https://react.dev/reference/react/useState#storing-information-from-previous-renders),
  // so the badge reflects the latest prop without an effect.
  const [prevDefaultVolumeId, setPrevDefaultVolumeId] = useState(
    defaultVolumeInfo?.id,
  );
  if (prevDefaultVolumeId !== defaultVolumeInfo?.id) {
    setPrevDefaultVolumeId(defaultVolumeInfo?.id);
    setSelectedVolumeInfo(defaultVolumeInfo);
  }

  return (
    <BAIFlex direction="column" align="stretch" gap={'md'}>
      <StorageSelect
        value={selectedVolumeInfo?.id}
        onChange={(__, vInfo) => {
          setSelectedVolumeInfo(vInfo);
        }}
        autoSelectType={defaultVolumeInfo ? undefined : 'usage'}
        showUsageStatus
        showSearch
        style={{ alignSelf: 'flex-start', minWidth: 240 }}
      />
      {/* antd `Skeleton paragraph={{rows: 0}}` (title bar only) →
          `BAISkeleton rows={0}`; `active` is always-on behaviour. */}
      <Suspense fallback={<BAISkeleton rows={0} />}>
        <QuotaScopeContent selectedVolumeInfo={selectedVolumeInfo} />
      </Suspense>
    </BAIFlex>
  );
};

export default QuotaPerStorageVolumePanelCard;
