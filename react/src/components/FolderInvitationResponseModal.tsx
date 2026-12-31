/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Pending folder or app shares offered to the current user or to a project they
 answer for, each a labeled block with Accept / Decline. The empty state is rendered
 explicitly — Astryx `List` has no `locale.emptyText` slot.
*/
import { App } from '../app-shim';
import { useSetBAINotification } from '../hooks/useBAINotification';
import {
  InvitationItem,
  InvitationTargetType,
  useVFolderInvitations,
} from '../hooks/useVFolderInvitations';
import type { ProjectContext } from '../types/projectContext';
import { Button } from '@lablup/ui-common/Button';
import { Divider } from '@lablup/ui-common/Divider';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { HStack, Stack, VStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import * as stylex from '@stylexjs/stylex';
import {
  BAIMetadataList,
  BAIModal,
  type BAIModalProps,
  ENTITY_SHARE_PERMISSION_BITS,
  normalizeEntitySharePermissionBits,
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
  project: Pick<ProjectContext, 'id'> | null;
  targetType?: InvitationTargetType;
  /** Where an accepted app is listed. */
  sharedAppsPath?: string;
  onCancel?: () => void;
}

const FolderInvitationResponseModal: React.FC<
  FolderInvitationResponseModalProps
> = ({
  project,
  targetType = 'vfolder',
  sharedAppsPath,
  onCancel,
  ...baiModalProps
}) => {
  'use memo';
  const { message } = App.useApp();
  const { t } = useTranslation();
  const [
    invitations,
    { acceptInvitation, rejectInvitation, updateInvitations, isReadFailed },
  ] = useVFolderInvitations(project, targetType);
  const isApp = targetType === 'ingress';
  const { getErrorMessage } = useErrorMessageResolver();
  const { upsertNotification } = useSetBAINotification();
  const { summary: sharePermissionSummary, bitLabel } =
    useEntitySharePermissionLabels();

  useEffect(() => {
    updateInvitations();
  }, [updateInvitations]);

  const renderInvitationItem = (item: InvitationItem) => {
    // An app's `targetName` is shown whole: a deployment name may hold a `:`.
    const name = item.targetName ?? (isApp ? t('data.Deleted') : '-');
    // An empty list is every permission; `UPDATE` is what opens an app.
    const appPermissions = item.permissions.length
      ? normalizeEntitySharePermissionBits(item.permissions)
      : ENTITY_SHARE_PERMISSION_BITS;
    return (
      <Stack
        key={item.id}
        direction={isApp ? 'vertical' : 'horizontal'}
        gap={4}
        align={isApp ? 'stretch' : 'start'}
      >
        <BAIMetadataList
          columns="single"
          label={
            isApp
              ? { position: 'top' }
              : { position: 'start', width: LABEL_WIDTH }
          }
          xstyle={styles.details}
        >
          <MetadataListItem
            label={isApp ? t('appAddress.App') : t('data.Foldername')}
          >
            {name}
          </MetadataListItem>
          {item.recipientProjectName && (
            <MetadataListItem label={t('general.Project')}>
              {item.recipientProjectName}
            </MetadataListItem>
          )}
          <MetadataListItem
            label={isApp ? t('appAddress.InviterEmail') : t('data.From')}
          >
            {item.sharerEmail || t('data.invitation.UnknownUser')}
          </MetadataListItem>
          {isApp ? (
            <MetadataListItem label={t('general.Permission')}>
              <VStack>
                <Text>{appPermissions.map(bitLabel).join(', ')}</Text>
                <Text type="supporting">
                  {appPermissions.includes('UPDATE')
                    ? t('appAddress.InvitationCanManage')
                    : t('appAddress.InvitationCannotOpen')}
                </Text>
              </VStack>
            </MetadataListItem>
          ) : (
            <MetadataListItem label={t('data.folders.FolderSharePermission')}>
              {sharePermissionSummary(item.permissions)}
            </MetadataListItem>
          )}
        </BAIMetadataList>
        <HStack gap={2} justify="end">
          <Button
            variant={isApp ? 'secondary' : 'destructive'}
            label={t('summary.Decline')}
            clickAction={async () => {
              try {
                await rejectInvitation(item.id);
                message.success(
                  t('data.invitation.SuccessfullyDeclinedInvitation'),
                );
              } catch (e: any) {
                message.error(
                  isApp
                    ? getErrorMessage(
                        e,
                        t('data.invitation.FailedToDeclineInvitation'),
                      )
                    : getErrorMessage(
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

                const acceptedMessage = `${name}: ${t('data.invitation.SuccessfullyAcceptedInvitation')}`;
                upsertNotification(
                  isApp
                    ? {
                        key: `app-invitation-success-${item.id}`,
                        message: acceptedMessage,
                        ...(sharedAppsPath && {
                          toText: t('appAddress.OpenSharedApps'),
                          to: sharedAppsPath,
                        }),
                        open: true,
                      }
                    : {
                        key: `folder-invitation-success-${item.id}`,
                        icon: 'folder',
                        message: acceptedMessage,
                        toText: t('data.folders.OpenAFolder'),
                        to: {
                          search: new URLSearchParams({
                            folder: item.targetId,
                          }).toString(),
                        },
                        open: true,
                      },
                );
              } catch (e: any) {
                message.error(
                  isApp
                    ? getErrorMessage(
                        e,
                        t('data.invitation.FailedToAcceptInvitation'),
                      )
                    : getErrorMessage(
                        _.get(_.castArray(e)[0], 'message') ||
                          t('data.invitation.FailedToAcceptInvitation'),
                      ),
                );
              }
            }}
          />
        </HStack>
      </Stack>
    );
  };

  return (
    <BAIModal
      isOpen={baiModalProps.open}
      onOpenChange={(next) => {
        if (!next) onCancel?.();
      }}
      title={isApp ? t('appAddress.InvitedApps') : t('data.InvitedFolders')}
      maskClosable={false}
      footer={null}
      {...baiModalProps}
    >
      {isReadFailed ? (
        <EmptyState title={t('error.FailedToLoadTableData')} isCompact />
      ) : _.isEmpty(invitations) ? (
        <EmptyState title={t('data.invitation.NoMoreInvitation')} isCompact />
      ) : (
        <VStack gap={4}>
          {invitations.map((item, index) => (
            <React.Fragment key={item.id}>
              {index > 0 && <Divider />}
              {renderInvitationItem(item)}
            </React.Fragment>
          ))}
        </VStack>
      )}
    </BAIModal>
  );
};

export default FolderInvitationResponseModal;
