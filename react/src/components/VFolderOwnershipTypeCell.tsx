/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { HStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import { UserIcon, UsersIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface VFolderOwnershipTypeCellProps {
  /**
   * `type` of the owning project; null where the caller may not read the
   * project (a personal folder shared with the caller).
   */
  projectType?: string | null;
}

const VFolderOwnershipTypeCell: React.FC<VFolderOwnershipTypeCellProps> = ({
  projectType,
}) => {
  'use memo';
  const { t } = useTranslation();
  if (!projectType) return <>-</>;
  return projectType === 'PERSONAL' ? (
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
