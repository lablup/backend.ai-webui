/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Pending folder shares offered to the current user or to a project they answer
 for, each a labeled block with Accept / Decline. The empty state is rendered
 explicitly — Astryx `List` has no `locale.emptyText` slot.
*/
import { App } from '../app-shim';
import { useSetBAINotification } from '../hooks/useBAINotification';
import { useVFolderInvitations } from '../hooks/useVFolderInvitations';
import type { ProjectContextOrNull } from '../types/projectContext';
import { Button } from '@lablup/ui-common/Button';
import { Divider } from '@lablup/ui-common/Divider';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { HStack, VStack } from '@lablup/ui-common/Stack';
import * as stylex from '@stylexjs/stylex';
import {
  BAIMetadataListItem,
  BAIMetadataList,
  BAIModal,
  type BAIModalProps,
  useEntitySharePermissionLabels,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const styles = stylex.create({
  details: { flex: 1, minWidth: 0 },
});

// The label column hugs its longest label; the default column left a gap wider
// than the values beside it.
const LABEL_WIDTH = 'max-content';

interface FolderInvitationResponseModalProps extends Omit<
  BAIModalProps,
  'isOpen' | 'onOpenChange'
> {
  /** App-level contract, kept: the opener passes `open` + `onCancel`. */
  open?: boolean;
  /** The page's project (ADR-0001): the invitations listed are the ones addressed to it; without one a superadmin gets them all. */
  project: ProjectContextOrNull;
  onCancel?: () => void;
}

const FolderInvitationResponseModal: React.FC<
  FolderInvitationResponseModalProps
> = ({ project, onCancel, ...baiModalProps }) => {
  const { message } = App.useApp();
  const { t } = useTranslation();
  const [
    invitations,
    { acceptInvitation, rejectInvitation, updateInvitations },
  ] = useVFolderInvitations(project);
  const { getErrorMessage } = useErrorMessageResolver();
  const { upsertNotification } = useSetBAINotification();
  const { summary: sharePermissionSummary } = useEntitySharePermissionLabels();

  useEffect(() => {
    updateInvitations();
  }, [updateInvitations]);

  return (
    <BAIModal
      isOpen={baiModalProps.open}
      onOpenChange={(next) => {
        if (!next) onCancel?.();
      }}
      title={t('data.InvitedFolders')}
      maskClosable={false}
      footer={null}
      {...baiModalProps}
    >
      {_.isEmpty(invitations) ? (
        <EmptyState title={t('data.invitation.NoMoreInvitation')} isCompact />
      ) : (
        <VStack gap={4}>
          {invitations.map((item, index) => {
            // A folder the caller may not read yet is named by its id.
            const folderName = item.vfolderName ?? item.vfolderId;
            return (
              <React.Fragment key={item.id}>
                {index > 0 && <Divider />}
                <HStack gap={4} align="start">
                  <BAIMetadataList
                    columns="single"
                    label={{ position: 'start', width: LABEL_WIDTH }}
                    xstyle={styles.details}
                  >
                    <BAIMetadataListItem label={t('data.Foldername')}>
                      {folderName}
                    </BAIMetadataListItem>
                    {item.recipientProjectName && (
                      <BAIMetadataListItem label={t('general.Project')}>
                        {item.recipientProjectName}
                      </BAIMetadataListItem>
                    )}
                    <BAIMetadataListItem label={t('data.From')}>
                      {item.sharerEmail || t('data.invitation.UnknownUser')}
                    </BAIMetadataListItem>
                    <BAIMetadataListItem
                      label={t('data.folders.FolderSharePermission')}
                    >
                      {sharePermissionSummary(item.permissions)}
                    </BAIMetadataListItem>
                  </BAIMetadataList>
                  <HStack gap={2} justify="end">
                    <Button
                      variant="destructive"
                      label={t('summary.Decline')}
                      clickAction={async () => {
                        try {
                          await rejectInvitation(item.id);
                          message.success(
                            t('data.invitation.SuccessfullyDeclinedInvitation'),
                          );
                        } catch (e: any) {
                          message.error(
                            getErrorMessage(
                              _.get(_.castArray(e)[0], 'message') ||
                                t('data.invitation.FailedToDeclineInvitation'),
                            ),
                          );
                        }
                      }}
                    />
                    <Button
                      variant="primary"
                      label={t('summary.Accept')}
                      clickAction={async () => {
                        try {
                          await acceptInvitation(item.id);
                          message.success(
                            t('data.invitation.SuccessfullyAcceptedInvitation'),
                          );

                          upsertNotification({
                            key: `folder-invitation-success-${item.id}`,
                            icon: 'folder',
                            message: `${folderName}: ${t('data.invitation.SuccessfullyAcceptedInvitation')}`,
                            toText: t('data.folders.OpenAFolder'),
                            to: {
                              search: new URLSearchParams({
                                folder: item.vfolderId,
                              }).toString(),
                            },
                            open: true,
                          });
                        } catch (e: any) {
                          message.error(
                            getErrorMessage(
                              _.get(_.castArray(e)[0], 'message') ||
                                t('data.invitation.FailedToAcceptInvitation'),
                            ),
                          );
                        }
                      }}
                    />
                  </HStack>
                </HStack>
              </React.Fragment>
            );
          })}
        </VStack>
      )}
    </BAIModal>
  );
};

export default FolderInvitationResponseModal;
