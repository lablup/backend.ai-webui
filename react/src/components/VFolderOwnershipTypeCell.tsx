/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { HStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import { UserIcon, UsersIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/**
 * The owner fields are readable by a share recipient, who cannot read the
 * `project` and `creator` nodes.
 */
export interface VFolderOwnerSource {
  quotaScopeId?: string | null;
  ownerProjectType?: string | null;
  ownerUserEmail?: string | null;
  ownerProjectName?: string | null;
}

/**
 * `ownerProjectType` decides the kind: `PERSONAL` is a user's folder. Without
 * it, `quotaScopeId` (`user:<UUID>` or `project:<UUID>`) decides.
 */
export const getVFolderOwnership = (
  vfolder: VFolderOwnerSource,
): 'USER' | 'PROJECT' | null => {
  if (vfolder.ownerProjectType) {
    return vfolder.ownerProjectType === 'PERSONAL' ? 'USER' : 'PROJECT';
  }
  if (vfolder.quotaScopeId?.startsWith('user:')) return 'USER';
  if (vfolder.quotaScopeId?.startsWith('project:')) return 'PROJECT';
  return null;
};

/** The owner's email for a user's folder, the project name for a project's. */
export const getVFolderOwner = (vfolder: VFolderOwnerSource): string | null =>
  (getVFolderOwnership(vfolder) === 'USER'
    ? vfolder.ownerUserEmail
    : vfolder.ownerProjectName) ?? null;

const VFolderOwnershipTypeCell: React.FC<VFolderOwnerSource> = (vfolder) => {
  'use memo';
  const { t } = useTranslation();
  const ownership = getVFolderOwnership(vfolder);
  if (!ownership) return <>-</>;
  return ownership === 'USER' ? (
    <HStack gap={2}>
      <Text>{t('data.User')}</Text>
      <UserIcon size="1em" />
    </HStack>
  ) : (
    <HStack gap={2}>
      <Text>{t('data.Project')}</Text>
      <UsersIcon size="1em" />
    </HStack>
  );
};

export default VFolderOwnershipTypeCell;
