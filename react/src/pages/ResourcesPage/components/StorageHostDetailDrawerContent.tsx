/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { StorageHostDetailDrawerContentFragment$key } from '../../../__generated__/StorageHostDetailDrawerContentFragment.graphql';
import ProjectFolderPermissionPanel from './ProjectFolderPermissionPanel';
import StorageHostResourcePanel from './StorageHostResourcePanel';
import StorageHostSettingsPanel from './StorageHostSettingsPanel';
import UserFolderPermissionPanelV2 from './UserFolderPermissionPanelV2';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Heading } from '@lablup/ui-common/Heading';
import { Tab } from '@lablup/ui-common/TabList';
import { Text } from '@lablup/ui-common/Text';
import { BAITabList, BAISkeleton, BAICard, BAIFlex } from 'backend.ai-ui';
import React, { Suspense, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface StorageHostDetailDrawerContentProps {
  storageVolumeFrgmt: StorageHostDetailDrawerContentFragment$key;
}

type TabKey = 'projectFolderPermissions' | 'userFolderPermissions' | 'capacity';

const StorageHostDetailDrawerContent: React.FC<
  StorageHostDetailDrawerContentProps
> = ({ storageVolumeFrgmt }) => {
  'use memo';
  const { t } = useTranslation();
  // This drawer is only reachable from the admin Resources page, so all tabs
  // are always shown without an in-component role check.
  const [activeTabKey, setActiveTabKey] = useState<TabKey>(
    'projectFolderPermissions',
  );

  const storageVolume = useFragment(
    graphql`
      fragment StorageHostDetailDrawerContentFragment on StorageVolume {
        id
        path
        capabilities
        ...StorageHostResourcePanelFragment
        ...StorageHostSettingsPanel_storageVolumeFrgmt
        ...ProjectFolderPermissionPanel_storageVolumeFrgmt
        ...UserFolderPermissionPanelV2_storageVolumeFrgmt
      }
    `,
    storageVolumeFrgmt,
  );

  // The storage host id is read from the fragment rather than passed in.
  const storageHostId = storageVolume?.id ?? '';
  const isQuotaSupportedStorage =
    storageVolume?.capabilities?.includes('quota') ?? false;

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <BAIFlex direction="column" align="start">
        <Heading level={3}>{storageHostId}</Heading>
        {storageVolume?.path ? (
          <Text color="secondary">{storageVolume.path}</Text>
        ) : null}
      </BAIFlex>
      <StorageHostResourcePanel storageVolumeFrgmt={storageVolume} />
      {/* antd Tabs → TabList + Tab (MAPPING §4): navigation only, panel is
          self-rendered below. */}
      <BAITabList
        hasDivider
        value={activeTabKey}
        onChange={(key) => setActiveTabKey(key as TabKey)}
      >
        <Tab
          value="projectFolderPermissions"
          label={t('storageHost.tab.ProjectFolderPermissions')}
        />
        <Tab
          value="userFolderPermissions"
          label={t('storageHost.tab.UserFolderPermissions')}
        />
        <Tab value="capacity" label={t('storageHost.tab.CapacitySetting')} />
      </BAITabList>
      {activeTabKey === 'projectFolderPermissions' && (
        <ErrorBoundary
          // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
          fallback={null}
        >
          <Suspense fallback={<BAISkeleton />}>
            <ProjectFolderPermissionPanel storageVolumeFrgmt={storageVolume} />
          </Suspense>
        </ErrorBoundary>
      )}
      {activeTabKey === 'userFolderPermissions' && (
        <ErrorBoundary
          // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
          fallback={null}
        >
          <Suspense fallback={<BAISkeleton />}>
            <UserFolderPermissionPanelV2 storageVolumeFrgmt={storageVolume} />
          </Suspense>
        </ErrorBoundary>
      )}
      {activeTabKey === 'capacity' &&
        (isQuotaSupportedStorage ? (
          <ErrorBoundary
            // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
            fallback={null}
          >
            <Suspense fallback={<BAISkeleton />}>
              <StorageHostSettingsPanel storageVolumeFrgmt={storageVolume} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <BAICard styles={{ body: { paddingTop: 0 } }}>
            <EmptyState
              title={t('storageHost.QuotaDoesNotSupported')}
              isCompact
            />
          </BAICard>
        ))}
    </BAIFlex>
  );
};

export default StorageHostDetailDrawerContent;
