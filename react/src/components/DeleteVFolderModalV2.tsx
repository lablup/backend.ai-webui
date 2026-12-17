/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DeleteVFolderModalV2Fragment$key } from '../__generated__/DeleteVFolderModalV2Fragment.graphql';
import { DeleteVFolderModalV2Mutation } from '../__generated__/DeleteVFolderModalV2Mutation.graphql';
import { App } from '../app-shim';
import { runPartialBulkVFolder } from '../helper/partialBulkVFolder';
import { VStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIBulkErrorModal,
  type BAIColumnsType,
  BAIListAlert,
  BAIModal,
  type BAIModalProps,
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

interface DeleteVFolderModalV2Props extends Omit<
  BAIModalProps,
  'isOpen' | 'onOpenChange'
> {
  /** App-level contract, kept: consumers outside this area use it. */
  open?: boolean;
  vfolderFrgmts?: DeleteVFolderModalV2Fragment$key;
  /** `failedIds` are the Relay ids of the folders that were not moved to trash. */
  onRequestClose?: (success: boolean, failedIds?: string[]) => void;
}

const DeleteVFolderModalV2: React.FC<DeleteVFolderModalV2Props> = ({
  vfolderFrgmts,
  onRequestClose,
  ...baiModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { failures, report, bulkErrorModalProps } =
    usePartialBulkFailures<DeleteFailure>((failure) => failure.id);
  // What the last request carried, kept apart from the selection the parent
  // narrows to the failures.
  const [requestedTotal, setRequestedTotal] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const vfolders = useFragment(
    graphql`
      fragment DeleteVFolderModalV2Fragment on VFolder @relay(plural: true) {
        id
        entityId
        name
        permissions
      }
    `,
    vfolderFrgmts,
  );

  const commitBulkDeleteMutation =
    useMutationWithPromise<DeleteVFolderModalV2Mutation>(graphql`
      mutation DeleteVFolderModalV2Mutation(
        $input: PartialBulkDeleteVFolderInput!
      ) {
        partialBulkDeleteVFolder(input: $input) {
          successes {
            id
            entityId
            state
            deletedAt
          }
          failed {
            id
            message
          }
        }
      }
    `);

  const { deletable: folders = [], undeletable = [] } = _.groupBy(
    vfolders ?? [],
    (vfolder) =>
      _.includes(vfolder.permissions, 'SOFT_DELETE')
        ? 'deletable'
        : 'undeletable',
  );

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
      <BAIModal
        isOpen={baiModalProps.open}
        onOpenChange={(next) => {
          if (!next) onRequestClose?.(false);
        }}
        title={t('data.folders.MoveToTrash')}
        maskClosable={false}
        okText={t('data.folders.Delete')}
        okButtonProps={{ danger: true }}
        confirmLoading={isDeleting}
        onOk={async () => {
          if (folders.length === 0) {
            onRequestClose?.(false);
            return;
          }
          setIsDeleting(true);
          const result = await runPartialBulkVFolder(
            _.map(folders, (vfolder) => vfolder.entityId),
            async (ids) => {
              const data = await commitBulkDeleteMutation({ input: { ids } });
              return {
                succeeded: data.partialBulkDeleteVFolder.successes.length,
                failed: data.partialBulkDeleteVFolder.failed,
              };
            },
            getErrorMessage,
          );
          setIsDeleting(false);
          // `id` of a failure is the `entityId`; the parent narrows its
          // selection by the Relay id.
          const folderByEntityId = _.keyBy(folders, (v) => v.entityId);
          const failedRows = _.map(result.failed, (f) => ({
            id: f.id,
            message: f.message,
            name: folderByEntityId[f.id]?.name ?? f.id,
          }));
          setRequestedTotal(folders.length);
          if (report(failedRows)) {
            message.error(
              t('data.folders.DeleteFailureDescription', {
                failed: failedRows.length,
                total: folders.length,
              }),
            );
            onRequestClose?.(
              result.succeeded > 0,
              _.map(failedRows, (f) => folderByEntityId[f.id]?.id ?? f.id),
            );
            return;
          }
          if (folders.length === 1) {
            message.success(
              t('data.folders.FolderDeleted', {
                folderName: folders[0]?.name,
              }),
            );
          } else {
            message.success(
              t('data.folders.MultipleFolderDeleted', {
                count: result.succeeded,
                total: folders.length,
              }),
            );
          }
          onRequestClose?.(true, []);
        }}
        {...baiModalProps}
      >
        <VStack gap={3} align="stretch">
          {undeletable.length > 0 && (
            <BAIListAlert
              banner
              title={t('data.folders.ExcludedFolders', {
                count: undeletable.length,
              })}
              items={_.map(undeletable, (vfolder) => ({
                key: vfolder.id,
                content: vfolder.name,
              }))}
            />
          )}
          <Text>
            {folders.length === 1
              ? t('data.folders.MoveToTrashDescription', {
                  folderName: folders[0]?.name,
                })
              : t('data.folders.MoveToTrashMultipleDescription', {
                  folderLength: folders.length,
                })}
          </Text>
        </VStack>
      </BAIModal>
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

export default DeleteVFolderModalV2;
