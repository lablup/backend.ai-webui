/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { VFolderPermissionCellFragment$key } from '../__generated__/VFolderPermissionCellFragment.graphql';
import { HStack } from '@lablup/ui-common/Stack';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { BAIText } from 'backend.ai-ui';
import { includes, map, some, toUpper } from 'lodash-es';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface VFolderPermissionCellProps {
  vfolderFrgmt?: VFolderPermissionCellFragment$key;
  permission?: string;
}

const VFolderPermissionCell: React.FC<VFolderPermissionCellProps> = ({
  vfolderFrgmt,
  permission: permissionProp,
  ...props
}) => {
  const { t } = useTranslation();

  const vfolderData = useFragment(
    graphql`
      fragment VFolderPermissionCellFragment on VirtualFolderNode {
        permissions
      }
    `,
    vfolderFrgmt ?? null,
  );

  const { permissionInfo } = useMemo(() => {
    const permissionMap: { [key: string]: { label: string; icon: string } } = {
      ro: {
        label: t('data.ReadOnly'),
        icon: 'R',
      },
      rw: {
        label: t('data.ReadWrite'),
        icon: 'RW',
      },
      // wd is deprecated.
      wd: {
        label: t('data.ReadWrite'),
        icon: 'RW',
      },
    };
    // No mount verb means the folder has no mount permission (26.9 `none`).
    const perm = vfolderData
      ? some(['mount_rw', 'mount_wd'], (verb) =>
          includes(vfolderData.permissions, verb),
        )
        ? 'rw'
        : includes(vfolderData.permissions, 'mount_ro')
          ? 'ro'
          : undefined
      : permissionProp === 'wd'
        ? 'rw'
        : permissionProp || 'ro';
    return {
      permissionInfo: perm ? permissionMap[perm] : undefined,
    };
  }, [permissionProp, vfolderData, t]);

  if (!permissionInfo) {
    return (
      <HStack gap={2} {...props}>
        <Tooltip content={t('data.folders.NoMountPermission')}>
          <BAIText>-</BAIText>
        </Tooltip>
      </HStack>
    );
  }

  return (
    <HStack gap={2} {...props}>
      <BAIText>{permissionInfo?.label}</BAIText>
      <HStack>
        {map(permissionInfo?.icon, (tag) => (
          <BAIText key={tag} code>
            {toUpper(tag)}
          </BAIText>
        ))}
      </HStack>
    </HStack>
  );
};

export default VFolderPermissionCell;
