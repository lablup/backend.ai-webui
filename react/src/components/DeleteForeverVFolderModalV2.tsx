/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DeleteForeverVFolderModalV2Fragment$key } from '../__generated__/DeleteForeverVFolderModalV2Fragment.graphql';
import { DeleteForeverVFolderModalV2Mutation } from '../__generated__/DeleteForeverVFolderModalV2Mutation.graphql';
import { App } from '../app-shim';
import { runPartialBulkVFolder } from '../helper/partialBulkVFolder';
import {
  BAIBulkErrorModal,
  type BAIColumnsType,
  BAIDeleteConfirmModal,
  type BAIDeleteConfirmModalProps,
  useErrorMessageResolver,
  useMutationWithPromise,
  usePartialBulkFailures,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface DeleteFailure {
  id: string;
  message: string;
  name: string;
}

interface DeleteForeverVFolderModalV2Props extends Omit<
  BAIDeleteConfirmModalProps,
  'confirmText' | 'items' | 'title' | 'onOk' | 'isOpen' | 'onOpenChange'
> {
  /** App-level contract, kept: consumers outside this area use it. */
  open?: boolean;
  vfolderFrgmts?: DeleteForeverVFolderModalV2Fragment$key;
  onRequestClose?: (success: boolean) => void;
}

const DeleteForeverVFolderModalV2: React.FC<
  DeleteForeverVFolderModalV2Props
> = ({ vfolderFrgmts, onRequestClose, open, ...modalProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { failures, report, bulkErrorModalProps } =
    usePartialBulkFailures<DeleteFailure>((failure) => failure.id);
  // What the last request carried, kept apart from the selection the parent
  // clears on success.
  const [requestedTotal, setRequestedTotal] = useState(0);
  const [isPurging, setIsPurging] = useState(false);

  const vfolders = useFragment(
    graphql`
      fragment DeleteForeverVFolderModalV2Fragment on VFolder
      @relay(plural: true) {
        id
        entityId
        name
      }
    `,
    vfolderFrgmts,
  );

  const commitBulkPurgeMutation =
    useMutationWithPromise<DeleteForeverVFolderModalV2Mutation>(graphql`
      mutation DeleteForeverVFolderModalV2Mutation(
        $input: PartialBulkPurgeVFolderInput!
      ) {
        partialBulkPurgeVFolder(input: $input) {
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

  const purgeable = vfolders ?? [];

  // P13: BUI's `BAIDeleteConfirmModal` resolved its confirm string and copy
  // from its own `comp:*` i18n namespace; the Astryx rebuild lives host-side,
  // so every string is supplied explicitly from `resources/i18n`.
  const confirmText =
    purgeable.length === 1
      ? (purgeable[0]?.name ?? t('button.Delete'))
      : t('button.Delete');

  const failureColumns: BAIColumnsType<DeleteFailure> = [
    { key: 'name', title: t('data.folders.Name'), dataIndex: 'name' },
    {
      key: 'message',
      title: t('data.folders.ErrorMessage'),
      dataIndex: 'message',
    },
  ];

  return (
    <>
      <BAIDeleteConfirmModal
        {...modalProps}
        isOpen={!!open}
        onOpenChange={(next) => {
          if (!next) onRequestClose?.(false);
        }}
        title={t('dialog.title.DeleteForever')}
        description={
          purgeable.length === 1
            ? t('data.folders.DeleteForeverDescription', {
                folderName: purgeable[0]?.name ?? '',
              })
            : undefined
        }
        maskClosable={false}
        okText={t('data.folders.DeleteForever')}
        cancelText={t('button.Cancel')}
        confirmLoading={isPurging}
        items={_.map(purgeable, (vfolder) => ({
          key: vfolder.id ?? '',
          label: vfolder.name ?? '',
        }))}
        requireConfirmInput
        confirmText={confirmText}
        inputLabel={t('dialog.PleaseTypeToConfirm', { confirmText })}
        inputProps={{ placeholder: confirmText }}
        cannotBeUndoneText={t('dialog.warning.CannotBeUndone')}
        onOk={async () => {
          if (purgeable.length === 0) {
            onRequestClose?.(false);
            return;
          }
          setIsPurging(true);
          const result = await runPartialBulkVFolder(
            _.map(purgeable, (vfolder) => vfolder.entityId),
            async (ids) => {
              const data = await commitBulkPurgeMutation({ input: { ids } });
              return {
                succeeded: data.partialBulkPurgeVFolder.successes.length,
                failed: data.partialBulkPurgeVFolder.failed,
              };
            },
            getErrorMessage,
          );
          setIsPurging(false);
          const nameByEntityId = _.fromPairs(
            _.map(purgeable, (v) => [v.entityId, v.name]),
          );
          setRequestedTotal(purgeable.length);
          report(
            _.map(result.failed, (f) => ({
              id: f.id,
              message: f.message,
              name: nameByEntityId[f.id] ?? f.id,
            })),
          );
          if (result.succeeded === 0) {
            if (result.failed.length === 0) {
              message.error(
                t('data.folders.FailedToDeleteFolders', {
                  folderNames: _.map(purgeable, (v) => v?.name).join(', '),
                }),
              );
            }
            return;
          }
          if (purgeable.length === 1) {
            message.success(
              t('data.folders.FolderPurgeRequested', {
                folderName: purgeable[0]?.name,
              }),
            );
          } else {
            message.success(
              t('data.folders.MultipleFolderPurgeRequested', {
                count: result.succeeded,
                total: purgeable.length,
              }),
            );
          }
          // A partial success refetches the list, and the failures stay in
          // the error modal.
          onRequestClose?.(true);
        }}
      />
      <BAIBulkErrorModal<DeleteFailure>
        {...bulkErrorModalProps}
        alertDescription={t('data.folders.DeleteFailureDescription', {
          failed: failures.length,
          total: requestedTotal,
        })}
        columns={failureColumns}
      />
    </>
  );
};

export default DeleteForeverVFolderModalV2;
