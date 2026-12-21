/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { HStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import { UserIcon, UsersIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/**
 * `quotaScopeId` is `user:<UUID>` or `project:<UUID>`. The owning project is
 * not readable by a share recipient, so the scope id decides the kind.
 */
export const getVFolderOwnership = (
  quotaScopeId?: string | null,
): 'USER' | 'PROJECT' | null => {
  if (quotaScopeId?.startsWith('user:')) return 'USER';
  if (quotaScopeId?.startsWith('project:')) return 'PROJECT';
  return null;
};

interface VFolderOwnershipTypeCellProps {
  quotaScopeId?: string | null;
}

const VFolderOwnershipTypeCell: React.FC<VFolderOwnershipTypeCellProps> = ({
  quotaScopeId,
}) => {
  'use memo';
  const { t } = useTranslation();
  const ownership = getVFolderOwnership(quotaScopeId);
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
