/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { PurgeUsersModalBulkMutation } from '../../../__generated__/PurgeUsersModalBulkMutation.graphql';
import { PurgeUsersModalFragment$key } from '../../../__generated__/PurgeUsersModalFragment.graphql';
import { App } from '../../../app-shim';
import { useSuspendedBackendaiClient } from '../../../hooks';
import { VStack } from '@lablup/ui-common/Stack';
import {
  BAIBulkErrorModal,
  type BAIColumnsType,
  BAIDeleteConfirmModal,
  type BAIDeleteConfirmModalProps,
  filterOutNullAndUndefined,
  useBAILogger,
  BAICheckboxInput,
  BAIText,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

// PILOT-DECISION (matches ticket-16 precedent DeleteForeverVFolderModalV2):
// full component swap to BUI `BAIDeleteConfirmModal` rather than a
// piecemeal Form/Checkbox rename. Purge is the permanent-delete flow
// (`.claude/rules/destructive-confirmation.md`), and BAIDeleteConfirmModal
// (BUI) has no Astryx equivalent to extend in place. The public prop
// contract (`usersFrgmt`/`open`/`onOk`/`onCancel`) is kept unchanged so
// AdminUserManagement.tsx's 2 call sites don't need to change.
interface PurgeFailure {
  key: string;
  email: string;
  message: string;
}

export interface PurgeUsersModalProps extends Pick<
  BAIDeleteConfirmModalProps,
  'afterOpenChange' | 'afterClose'
> {
  usersFrgmt: PurgeUsersModalFragment$key;
  open?: boolean;
  onOk?: () => void;
  onCancel?: () => void;
}

const PurgeUsersModal: React.FC<PurgeUsersModalProps> = ({
  usersFrgmt,
  open,
  onOk,
  onCancel,
  afterOpenChange,
  afterClose,
}) => {
  'use memo';

  const userList = filterOutNullAndUndefined(
    useFragment(
      graphql`
        fragment PurgeUsersModalFragment on UserV2 @relay(plural: true) {
          id
          entityId
          basicInfo {
            email
          }
        }
      `,
      usersFrgmt,
    ),
  );

  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const [isPending, setIsPending] = useState(false);
  // The two purge options are independent booleans, not a validated form —
  // per BAIDeleteConfirmModal's own PILOT-DECISION 1, a form STATE
  // ENGINE is only warranted when there's something to validate. Plain state
  // is the whole mechanism here too.
  const [deleteSharedFolders, setDeleteSharedFolders] = useState(false);
  const [deleteModelServices, setDeleteModelServices] = useState(false);
  // Per-user failures of the last request; `total` is what the request
  // carried, kept apart from the selection the parent clears on success.
  const [failureReport, setFailureReport] = useState<{
    failures: PurgeFailure[];
    total: number;
    purgedCount: number;
  } | null>(null);

  // `successes` only exists on 26.9.0+ managers; older ones reject the whole
  // document, so it is gated and the deprecated count is selected instead.
  const supportsPerIdResults =
    useSuspendedBackendaiClient().isManagerVersionCompatibleWith('26.9.0');

  const [commitBulkPurge, isInFlightBulkPurge] =
    useMutation<PurgeUsersModalBulkMutation>(graphql`
      mutation PurgeUsersModalBulkMutation($input: BulkPurgeUsersV2Input!) {
        adminBulkPurgeUsersV2(input: $input) {
          successes @since(version: "26.9.0")
          purgedCount @deprecatedSince(version: "26.9.0")
          failed {
            userId
            message
          }
        }
      }
    `);

  const handleAction = () => {
    return new Promise<void>((resolve, reject) => {
      setIsPending(true);
      // Despite its name, the manager's `purgeSharedVfolders: true` migrates the
      // shared folders to the requesting admin; `false` deletes them.
      const purgeSharedVfolders = !deleteSharedFolders;
      // checked = delete endpoints (don't delegate), unchecked = delegate ownership
      const delegateEndpointOwnership = !deleteModelServices;

      const userIds = userList.map((user) => user.entityId);
      commitBulkPurge({
        variables: {
          input: {
            userIds,
            options: {
              purgeSharedVfolders,
              delegateEndpointOwnership,
            },
          },
        },
        onCompleted: (res, errors) => {
          setIsPending(false);
          if (errors && errors.length > 0) {
            message.error(errors.map((e) => e.message).join(', '));
            reject(new Error(errors.map((e) => e.message).join(', ')));
            return;
          }
          const adminBulkPurgeUsersV2 = res.adminBulkPurgeUsersV2;
          if (!adminBulkPurgeUsersV2) {
            message.error(t('error.UnknownError'));
            reject(new Error(t('error.UnknownError')));
            return;
          }
          const { successes, failed } = adminBulkPurgeUsersV2;
          // `successes`/`failed` answer for every requested user exactly
          // once; derive from that instead of trusting the deprecated count.
          const purgedCount = supportsPerIdResults
            ? (successes?.length ?? 0)
            : userList.length - failed.length;

          if (failed.length > 0) {
            const emailByUserId = _.fromPairs(
              _.map(userList, (u) => [u.entityId, u.basicInfo.email]),
            );
            setFailureReport({
              total: userList.length,
              purgedCount,
              failures: _.map(failed, (f) => ({
                key: f.userId,
                email: emailByUserId[f.userId] ?? f.userId,
                message: f.message,
              })),
            });
          }

          // An empty `failed` list is success even at a zero count. A partial
          // success keeps the confirm open under the report; `onOk` (close +
          // reload) then runs once the report is dismissed.
          if (failed.length === 0 || purgedCount > 0) {
            message.success(
              t('credential.UsersPermanentlyDeleted', {
                total: userList.length,
                count: purgedCount,
              }),
            );
            if (failed.length === 0) onOk?.();
            resolve();
          } else {
            reject(new Error(t('error.UnknownError')));
          }
        },
        onError: (error) => {
          setIsPending(false);
          message.error(error.message);
          logger.error(error);
          reject(error);
        },
      });
    });
  };

  const failureColumns: BAIColumnsType<PurgeFailure> = [
    { key: 'email', title: t('general.E-Mail'), dataIndex: 'email' },
    { key: 'message', title: t('dialog.error.Error'), dataIndex: 'message' },
  ];

  return (
    <>
      <BAIDeleteConfirmModal
        isOpen={!!open}
        onOpenChange={(next) => {
          if (!next) onCancel?.();
        }}
        afterOpenChange={afterOpenChange}
        afterClose={afterClose}
        title={t('credential.PermanentlyDeleteUsers')}
        maskClosable={false}
        confirmLoading={isPending || isInFlightBulkPurge}
        items={_.map(userList, (user) => ({
          key: user.id,
          label: user.basicInfo.email,
        }))}
        requireConfirmInput
        confirmText={t('credential.PermanentlyDelete')}
        inputProps={{ placeholder: t('credential.PermanentlyDelete') }}
        cannotBeUndoneText={t('dialog.warning.CannotBeUndone')}
        okText={t('credential.PermanentlyDelete')}
        cancelText={t('button.Cancel')}
        extraContent={
          <VStack gap={1} align="stretch">
            <BAICheckboxInput
              value={deleteSharedFolders}
              onChange={setDeleteSharedFolders}
            >
              {t('credential.DeleteSharedVirtualFolders')}
            </BAICheckboxInput>
            <BAIText type="secondary">
              {t('credential.DeleteSharedVirtualFoldersHint')}
            </BAIText>
            <BAICheckboxInput
              value={deleteModelServices}
              onChange={setDeleteModelServices}
            >
              {t('credential.DeleteDeploymentsAsWell')}
            </BAICheckboxInput>
            <BAIText type="secondary">
              {t('credential.DeleteDeploymentsAsWellHint')}
            </BAIText>
          </VStack>
        }
        onOk={handleAction}
      />
      <BAIBulkErrorModal<PurgeFailure>
        open={!!failureReport}
        alertDescription={t('credential.PurgeUsersPartialFailureDescription', {
          failed: failureReport?.failures.length ?? 0,
          total: failureReport?.total ?? 0,
        })}
        columns={failureColumns}
        dataSource={failureReport?.failures ?? []}
        onRequestClose={() => {
          setFailureReport(null);
          if (failureReport && failureReport.purgedCount > 0) onOk?.();
        }}
      />
    </>
  );
};

export default PurgeUsersModal;
