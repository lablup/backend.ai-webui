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
import { VFolderNodeDescriptionV2MountPolicyQuery } from '../__generated__/VFolderNodeDescriptionV2MountPolicyQuery.graphql';
import { useCurrentUserInfo } from '../hooks/backendai';
import { useVirtualFolderPathV2 } from '../hooks/useVirtualFolderNodePathV2';
import { formatBinarySizeInfo } from './VFolderNodesV2';
import VirtualFolderPathV2 from './VirtualFolderNodeItems/VirtualFolderPathV2';
import { Badge } from '@lablup/ui-common/Badge';
import { HStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIEntityLabelCell,
  BAIEntityLabelSettingModal,
  BAIMetadataList,
  BAIMetadataListItem,
  BAISkeleton,
  filterOutEmpty,
  badgeVariantForStatus,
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
import React, { Suspense, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useFragment,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';

// `VFolderMountPermission`, read as a string: RW_DELETE folds into read &
// write and NONE (or an unknown value) is no mount permission.
const MountPermissionText: React.FC<{
  permission: string | null | undefined;
}> = ({ permission }) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <BAIText>
      {permission === 'READ_ONLY'
        ? t('data.ReadOnly')
        : permission === 'READ_WRITE' || permission === 'RW_DELETE'
          ? t('data.ReadWrite')
          : t('data.folders.NoMountPermission')}
    </BAIText>
  );
};

// The level the caller mounts at, the way the manager's `resolve_mount_policy`
// answers for a non-owner: the caller's own policy row, else the folder's
// default (`accessControl.permission`). The policy list is read here, inside
// the row, because it can be refused on its own (#10647).
const MyMountPermission: React.FC<{
  vfolderId: string;
  defaultPermission: string;
}> = ({ vfolderId, defaultPermission }) => {
  'use memo';
  const [currentUser] = useCurrentUserInfo();
  const { vfolderMountPolicies } =
    useLazyLoadQuery<VFolderNodeDescriptionV2MountPolicyQuery>(
      graphql`
        query VFolderNodeDescriptionV2MountPolicyQuery($vfolderId: UUID!) {
          vfolderMountPolicies(vfolderId: $vfolderId) @catch(to: NULL) {
            items {
              userId
              permission
            }
          }
        }
      `,
      { vfolderId },
    );
  const myPolicy = _.find(vfolderMountPolicies?.items, {
    userId: currentUser?.uuid,
  });
  return (
    <MountPermissionText
      permission={myPolicy?.permission ?? defaultPermission}
    />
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
        host
        status
        unmanagedPath
        permissions @since(version: "26.9.0rc1")
        entityLabels(limit: 100) {
          ...BAIEntityLabelTokensFragment
          ...BAIEntityLabelSettingModalFragment
        }
        metadata {
          name
          usageMode
          cloneable
          createdAt
        }
        accessControl {
          ownershipType
          permission
        }
        quota {
          maxFiles
          maxSize {
            expr @since(version: "26.8.0")
          }
        }
        ownership {
          userId
          projectId
          creatorId
          user {
            basicInfo {
              email
            }
          }
          # Readable folder, unreadable owning project (a share recipient):
          # null here, named "Unknown project" below (#10647).
          project @catch(to: NULL) {
            basicInfo {
              name
            }
          }
        }
        ...useVirtualFolderNodePathV2Fragment
      }
    `,
    vfolderNodeFrgmt,
  );

  const { vfolderPath } = useVirtualFolderPathV2(vfolderNode);

  const relayEnv = useRelayEnvironment();
  const isLabelable = useIsLabelableEntityType('vfolder');
  const [isLabelModalOpen, setIsLabelModalOpen] = useState(false);
  const refreshLabels = () =>
    fetchQuery<VFolderNodeDescriptionV2LabelsRefreshQuery>(
      relayEnv,
      graphql`
        query VFolderNodeDescriptionV2LabelsRefreshQuery($vfolderId: UUID!) {
          vfolderV2(vfolderId: $vfolderId) {
            id
            entityLabels(limit: 100) {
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
          variant={badgeVariantForStatus('vfolder', vfolderNode.status)}
          label={_.toUpper(vfolderNode.status ?? '')}
        />
      ),
    },
    {
      key: 'host',
      label: t('data.Host'),
      children: vfolderNode.host,
    },
    {
      key: 'ownership_type',
      label: t('data.folders.Ownership'),
      children:
        vfolderNode?.accessControl?.ownershipType === 'USER' ? (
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
    vfolderNode.ownership?.userId !== currentUser?.uuid && {
      key: 'mount_permission',
      label: t('data.folders.MountPermission'),
      children: (
        <ErrorBoundary
          // eslint-disable-next-line no-restricted-syntax -- existing null fallback, ADR 0049
          fallback={null}
        >
          <Suspense fallback={<BAISkeleton variant="input" size="small" />}>
            <MyMountPermission
              vfolderId={vfolderNode.entityId}
              defaultPermission={vfolderNode.accessControl.permission}
            />
          </Suspense>
        </ErrorBoundary>
      ),
    },
    {
      key: 'owner',
      label: t('data.folders.Owner'),
      children: (
        <HStack justify="start">
          {vfolderNode?.ownership?.creatorId === currentUser?.uuid ? (
            <CircleCheckIcon size="1em" />
          ) : (
            <CircleXIcon size="1em" />
          )}
        </HStack>
      ),
    },
    vfolderNode.ownership?.user?.basicInfo?.email && {
      key: 'user_email',
      label: t('data.User'),
      children: (
        <BAIText copyable>
          {vfolderNode.ownership?.user?.basicInfo?.email ?? ''}
        </BAIText>
      ),
    },
    vfolderNode.ownership?.projectId && {
      key: 'group_name',
      label: t('data.Project'),
      children:
        vfolderNode.ownership.project?.basicInfo?.name ??
        t('data.folders.UnknownProject'),
    },
    {
      key: 'cloneable',
      label: t('data.folders.Cloneable'),
      children: (
        <HStack justify="start">
          {vfolderNode.metadata?.cloneable ? (
            <CircleCheckIcon size="1em" />
          ) : (
            <CircleXIcon size="1em" />
          )}
        </HStack>
      ),
    },
    // A null `maxSize` / a zero `maxFiles` is "no limit".
    {
      key: 'max_size',
      label: t('data.folders.MaxSize'),
      children: formatBinarySizeInfo(vfolderNode.quota.maxSize) ?? '∞',
    },
    {
      key: 'max_files',
      label: t('data.folders.MaxFiles'),
      children: vfolderNode.quota.maxFiles
        ? vfolderNode.quota.maxFiles.toLocaleString()
        : '∞',
    },
    {
      key: 'usage',
      label: t('data.UsageMode'),
      children: (() => {
        switch (vfolderNode.metadata?.usageMode) {
          case 'GENERAL':
            return t('data.General');
          case 'DATA':
            return t('webui.menu.Data');
          case 'MODEL':
            return t('data.Models');
          default:
            return vfolderNode.metadata?.usageMode;
        }
      })(),
    },
    {
      key: 'created_at',
      label: t('data.folders.CreatedAt'),
      children: vfolderNode.metadata?.createdAt
        ? dayjs(vfolderNode.metadata.createdAt).format('lll')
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
              name: vfolderNode.metadata?.name ?? undefined,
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
