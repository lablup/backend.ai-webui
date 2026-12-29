/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { PurgeUsersModalBulkMutation } from '../../../__generated__/PurgeUsersModalBulkMutation.graphql';
import { PurgeUsersModalFragment$key } from '../../../__generated__/PurgeUsersModalFragment.graphql';
import { App } from '../../../app-shim';
import {
  BAIBulkErrorModal,
  type BAIColumnsType,
  BAIDeleteConfirmModal,
  type BAIDeleteConfirmModalProps,
  filterOutNullAndUndefined,
  useBAILogger,
  usePartialBulkFailures,
  useErrorMessageResolver,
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
type PurgeFailure = {
  id: string;
  email: string;
  message: string;
};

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
        fragment PurgeUsersModalFragment on User @relay(plural: true) {
          id
          entityId
          email
        }
      `,
      usersFrgmt,
    ),
  );

  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const [isPending, setIsPending] = useState(false);
  // How many users the last request purged, kept apart from the selection the
  // parent clears on success.
  const [purgedCount, setPurgedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const failureReport = usePartialBulkFailures<PurgeFailure>((f) => f.id);

  const [commitBulkPurge, isInFlightBulkPurge] =
    useMutation<PurgeUsersModalBulkMutation>(graphql`
      mutation PurgeUsersModalBulkMutation($input: PartialBulkPurgeUserInput!) {
        partialBulkPurgeUser(input: $input) {
          successes {
            id
            state
            desiredState
          }
          failed {
            id
            message
          }
        }
      }
    `);

  const handleAction = () => {
    return new Promise<void>((resolve, reject) => {
      setIsPending(true);
      const emailByUserId = _.fromPairs(
        _.map(userList, (u) => [u.entityId, u.email]),
      );
      commitBulkPurge({
        variables: {
          input: { ids: userList.map((user) => user.entityId) },
        },
        onCompleted: (res, errors) => {
          setIsPending(false);
          if (errors && errors.length > 0) {
            message.error(errors.map((e) => e.message).join(', '));
            reject(new Error(errors.map((e) => e.message).join(', ')));
            return;
          }
          const { successes, failed } = res.partialBulkPurgeUser;
          const succeeded = successes.length;

          // A failed user is listed with the reason; the request still counts
          // as done for the users that were purged.
          failureReport.report(
            failed.map((f) => ({
              id: f.id,
              email: emailByUserId[f.id] ?? f.id,
              message: f.message,
            })),
          );
          setPurgedCount(succeeded);
          setTotalCount(userList.length);

          // An empty `failed` list is success even at a zero count. A partial
          // success keeps the confirm open under the report; `onOk` (close +
          // reload) then runs once the report is dismissed.
          if (failed.length === 0 || succeeded > 0) {
            message.success(
              t('credential.UsersPurgeRequested', {
                total: userList.length,
                count: succeeded,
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
          message.error(getErrorMessage(error));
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
          label: user.email,
        }))}
        requireConfirmInput
        confirmText={t('credential.PermanentlyDelete')}
        inputProps={{ placeholder: t('credential.PermanentlyDelete') }}
        cannotBeUndoneText={`${t('credential.PurgeUsersPendingNotice')} ${t('dialog.warning.CannotBeUndone')}`}
        okText={t('credential.PermanentlyDelete')}
        cancelText={t('button.Cancel')}
        onOk={handleAction}
      />
      <BAIBulkErrorModal<PurgeFailure>
        {...failureReport.bulkErrorModalProps}
        alertDescription={t('credential.PurgeUsersPartialFailureDescription', {
          failed: failureReport.failures.length,
          total: totalCount,
        })}
        columns={failureColumns}
        onRequestClose={() => {
          failureReport.clear();
          if (purgedCount > 0) onOk?.();
        }}
      />
    </>
  );
};

export default PurgeUsersModal;
