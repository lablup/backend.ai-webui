/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ProjectFolderPermissionPanelQuery } from '../../../__generated__/ProjectFolderPermissionPanelQuery.graphql';
import { ProjectFolderPermissionPanel_storageVolumeFrgmt$key } from '../../../__generated__/ProjectFolderPermissionPanel_storageVolumeFrgmt.graphql';
import { useCurrentDomain } from '../../../hooks';
import DomainStoragePermissionTable from './DomainStoragePermissionTable';
import ProjectStoragePermissionTable from './ProjectStoragePermissionTable';
import { Banner } from '@lablup/ui-common/Banner';
import {
  BAICard,
  BAIFetchKeyButton,
  BAIFlex,
  useFetchKey,
} from 'backend.ai-ui';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

interface ProjectFolderPermissionPanelProps {
  storageVolumeFrgmt: ProjectFolderPermissionPanel_storageVolumeFrgmt$key;
}

/**
 * "Project Folder Permissions" tab. The storage policy and the storage profile
 * of the volume's storage group are assigned to the current domain and to each
 * project of the domain.
 */
const ProjectFolderPermissionPanel: React.FC<
  ProjectFolderPermissionPanelProps
> = ({ storageVolumeFrgmt }) => {
  'use memo';
  const { t } = useTranslation();

  const storageVolume = useFragment(
    graphql`
      fragment ProjectFolderPermissionPanel_storageVolumeFrgmt on StorageVolume {
        storageGroupId
        ...DomainStoragePermissionTable_storageVolumeFrgmt
        ...ProjectStoragePermissionTable_storageVolumeFrgmt
      }
    `,
    storageVolumeFrgmt,
  );

  const { id: currentDomainId } = useCurrentDomain();

  const [domainFetchKey, updateDomainFetchKey] = useFetchKey();
  const deferredFetchKey = useDeferredValue(domainFetchKey);

  const { domain } = useLazyLoadQuery<ProjectFolderPermissionPanelQuery>(
    graphql`
      query ProjectFolderPermissionPanelQuery($domainId: UUID!) {
        domain(id: $domainId) {
          ...DomainStoragePermissionTable_domainFrgmt
        }
      }
    `,
    { domainId: currentDomainId },
    { fetchPolicy: 'store-and-network', fetchKey: deferredFetchKey },
  );

  if (!storageVolume?.storageGroupId) {
    return (
      <Banner
        role="status"
        status="warning"
        title={t('storageHost.permission.NoStorageGroup')}
      />
    );
  }

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <Banner
        role="status"
        status="info"
        title={t('storageHost.permission.StorageGroupAssignmentNote')}
      />

      <BAICard
        title={t('storageHost.permission.Domains')}
        extra={
          <BAIFetchKeyButton
            value={domainFetchKey}
            onChange={updateDomainFetchKey}
            loading={deferredFetchKey !== domainFetchKey}
          />
        }
      >
        <DomainStoragePermissionTable
          storageVolumeFrgmt={storageVolume}
          domainFrgmt={domain}
          onSaved={updateDomainFetchKey}
        />
      </BAICard>

      <BAICard
        title={t('storageHost.permission.Projects')}
        styles={{ body: { paddingTop: 0 } }}
      >
        <ProjectStoragePermissionTable
          storageVolumeFrgmt={storageVolume}
          domainId={currentDomainId}
          loading={deferredFetchKey !== domainFetchKey}
        />
      </BAICard>
    </BAIFlex>
  );
};

export default ProjectFolderPermissionPanel;
