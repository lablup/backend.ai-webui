/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Ticket 16 — converted to Astryx. antd `Descriptions bordered size="small"`
 becomes `MetadataList columns="single"` (MAPPING §4: `bordered`/`size` have
 no destination and are DROPPED, defaults-first). The status tag routes
 through the repo-global ticket-13 lookup and copyable values use
 `BAIText copyable`. The mount permission is edited from the share modal
 (#10647), not here.
*/
import { VFolderNodeDescriptionV2Fragment$key } from '../__generated__/VFolderNodeDescriptionV2Fragment.graphql';
import { VFolderNodeDescriptionV2LabelsRefreshQuery } from '../__generated__/VFolderNodeDescriptionV2LabelsRefreshQuery.graphql';
import { useCurrentUserInfo } from '../hooks/backendai';
import { useVirtualFolderPathV2 } from '../hooks/useVirtualFolderNodePathV2';
import { variantForVFolderState } from './VFolderNodesV2';
import VirtualFolderPathV2 from './VirtualFolderNodeItems/VirtualFolderPathV2';
import { Badge } from '@lablup/ui-common/Badge';
import { HStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIEntityLabelCell,
  BAIEntityLabelSettingModal,
  BAIMetadataList,
  BAIMetadataListItem,
  filterOutEmpty,
  BAIText,
  useIsLabelableEntityType,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import {
  CircleCheckIcon,
  CircleXIcon,
  UserIcon,
  UsersIcon,
} from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useFragment,
  useRelayEnvironment,
} from 'react-relay';

// `VFolderMountPermission`: `NONE` is no mount permission.
const MountPermissionText: React.FC<{
  permission: string | null | undefined;
}> = ({ permission }) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <BAIText>
      {permission === 'READ_ONLY'
        ? t('data.ReadOnly')
        : permission === 'READ_WRITE'
          ? t('data.ReadWrite')
          : t('data.folders.NoMountPermission')}
    </BAIText>
  );
};

interface VFolderNodeDescriptionV2Props {
  vfolderNodeFrgmt: VFolderNodeDescriptionV2Fragment$key;
}

const VFolderNodeDescriptionV2: React.FC<VFolderNodeDescriptionV2Props> = ({
  vfolderNodeFrgmt,
  ...props
}) => {
  'use memo';
  const { t } = useTranslation();
  const [currentUser] = useCurrentUserInfo();
  const vfolderNode = useFragment(
    graphql`
      fragment VFolderNodeDescriptionV2Fragment on VFolder {
        id
        entityId
        name
        state
        usageMode
        cloneable
        createdAt
        creatorId
        projectId
        unmanagedPath
        permissions
        # The level the caller mounts at, resolved by the server.
        mountPermission
        storageVolume {
          name
        }
        entityLabels(orderBy: [{ key: ASC }], limit: 100) {
          ...BAIEntityLabelTokensFragment
          ...BAIEntityLabelSettingModalFragment
        }
        # Null where the caller may not read the owning project (a share
        # recipient): named "Unknown project" below (#10647).
        project {
          name
          type
          creatorId
          creator {
            email
          }
        }
        ...useVirtualFolderNodePathV2Fragment
      }
    `,
    vfolderNodeFrgmt,
  );

  const { vfolderPath } = useVirtualFolderPathV2(vfolderNode);

  // A folder is owned by a project; a user's own folders belong to the
  // personal project, whose creator is the owner.
  const isPersonal = vfolderNode.project?.type === 'PERSONAL';
  const isOwner =
    isPersonal && vfolderNode.project?.creatorId === currentUser?.uuid;

  const relayEnv = useRelayEnvironment();
  const isLabelable = useIsLabelableEntityType('vfolder');
  const [isLabelModalOpen, setIsLabelModalOpen] = useState(false);
  const refreshLabels = () =>
    fetchQuery<VFolderNodeDescriptionV2LabelsRefreshQuery>(
      relayEnv,
      graphql`
        query VFolderNodeDescriptionV2LabelsRefreshQuery($vfolderId: UUID!) {
          vfolder(id: $vfolderId) {
            id
            entityLabels(orderBy: [{ key: ASC }], limit: 100) {
              ...BAIEntityLabelTokensFragment
              ...BAIEntityLabelSettingModalFragment
            }
          }
        }
      `,
      { vfolderId: vfolderNode.entityId },
    )
      .toPromise()
      .catch(() => {});

  const items = filterOutEmpty([
    !vfolderNode?.unmanagedPath && {
      key: 'path',
      label: (
        <BAIText copyable={{ text: vfolderPath }}>
          {t('data.folders.Path')}
        </BAIText>
      ),
      children: <VirtualFolderPathV2 vfolderNodeFrgmt={vfolderNode} />,
    },
    {
      key: 'status',
      label: t('data.folders.Status'),
      children: (
        <Badge
          variant={variantForVFolderState(vfolderNode.state)}
          label={vfolderNode.state}
        />
      ),
    },
    {
      key: 'host',
      label: t('data.Host'),
      children: vfolderNode.storageVolume?.name,
    },
    {
      key: 'ownership_type',
      label: t('data.folders.Ownership'),
      children: isPersonal ? (
        <HStack gap={2} align="center">
          <Text>{t('data.User')}</Text>
          <UserIcon size="1em" />
        </HStack>
      ) : (
        <HStack gap={2} align="center">
          <Text>{t('data.Project')}</Text>
          <UsersIcon size="1em" />
        </HStack>
      ),
    },
    // The owner always mounts read & write, so the row is for everyone else.
    !isOwner && {
      key: 'mount_permission',
      label: t('data.folders.MountPermission'),
      children: (
        <MountPermissionText permission={vfolderNode.mountPermission} />
      ),
    },
    {
      key: 'owner',
      label: t('data.folders.Owner'),
      children: (
        <HStack justify="start">
          {vfolderNode.creatorId === currentUser?.uuid ? (
            <CircleCheckIcon size="1em" />
          ) : (
            <CircleXIcon size="1em" />
          )}
        </HStack>
      ),
    },
    isPersonal &&
      vfolderNode.project?.creator?.email && {
        key: 'user_email',
        label: t('data.User'),
        children: (
          <BAIText copyable>{vfolderNode.project.creator.email}</BAIText>
        ),
      },
    !isPersonal && {
      key: 'group_name',
      label: t('data.Project'),
      children: vfolderNode.project?.name ?? t('data.folders.UnknownProject'),
    },
    {
      key: 'cloneable',
      label: t('data.folders.Cloneable'),
      children: (
        <HStack justify="start">
          {vfolderNode.cloneable ? (
            <CircleCheckIcon size="1em" />
          ) : (
            <CircleXIcon size="1em" />
          )}
        </HStack>
      ),
    },
    {
      key: 'usage',
      label: t('data.UsageMode'),
      children: (() => {
        switch (vfolderNode.usageMode) {
          case 'GENERAL':
            return t('data.General');
          case 'DATA':
            return t('webui.menu.Data');
          case 'MODEL':
            return t('data.Models');
          default:
            return vfolderNode.usageMode;
        }
      })(),
    },
    {
      key: 'created_at',
      label: t('data.folders.CreatedAt'),
      children: vfolderNode.createdAt
        ? dayjs(vfolderNode.createdAt).format('lll')
        : '-',
    },
    // Tokens are display-only here: the explorer opens over any page, so
    // there is no single list to filter.
    isLabelable && {
      key: 'labels',
      label: t('entityLabel.Labels'),
      children: (
        <BAIEntityLabelCell
          entityLabelsFrgmt={vfolderNode.entityLabels}
          onEdit={() => setIsLabelModalOpen(true)}
          editDisabledReason={
            _.includes(vfolderNode.permissions, 'UPDATE')
              ? undefined
              : t('entityLabel.NoPermissionToEditLabels')
          }
        />
      ),
    },
  ]);

  return (
    <>
      <BAIMetadataList columns="single" {...props}>
        {items.map((item) => (
          <BAIMetadataListItem key={item.key} label={item.label}>
            {item.children}
          </BAIMetadataListItem>
        ))}
      </BAIMetadataList>
      {isLabelable && (
        <BAIEntityLabelSettingModal
          open={isLabelModalOpen}
          entityType="vfolder"
          targets={[
            {
              entityId: vfolderNode.entityId,
              name: vfolderNode.name,
            },
          ]}
          entityLabelsFrgmt={vfolderNode.entityLabels}
          onRequestClose={(success) => {
            setIsLabelModalOpen(false);
            if (success) void refreshLabels();
          }}
        />
      )}
    </>
  );
};

export default VFolderNodeDescriptionV2;
