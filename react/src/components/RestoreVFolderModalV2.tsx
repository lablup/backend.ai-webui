/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RestoreVFolderModalV2Fragment$key } from '../__generated__/RestoreVFolderModalV2Fragment.graphql';
import { RestoreVFolderModalV2Mutation } from '../__generated__/RestoreVFolderModalV2Mutation.graphql';
import { message } from '../app-shim';
import { runPartialBulkVFolder } from '../helper/partialBulkVFolder';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIBulkErrorModal,
  type BAIColumnsType,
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

interface RestoreFailure {
  id: string;
  message: string;
  name: string;
}

interface RestoreVFolderModalV2Props extends Omit<
  BAIModalProps,
  'isOpen' | 'onOpenChange'
> {
  /** App-level contract, kept: consumers outside this area use it. */
  open?: boolean;
  vfolderFrgmts?: RestoreVFolderModalV2Fragment$key;
  onRequestClose?: (success: boolean) => void;
}

const RestoreVFolderModalV2: React.FC<RestoreVFolderModalV2Props> = ({
  vfolderFrgmts,
  onRequestClose,
  ...baiModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { failures, report, bulkErrorModalProps } =
    usePartialBulkFailures<RestoreFailure>((failure) => failure.id);
  const [requestedTotal, setRequestedTotal] = useState(0);
  const [isRestoring, setIsRestoring] = useState(false);

  const vfolders = useFragment(
    graphql`
      fragment RestoreVFolderModalV2Fragment on VFolder @relay(plural: true) {
        id
        entityId
        name
      }
    `,
    vfolderFrgmts,
  );

  const commitBulkRestore =
    useMutationWithPromise<RestoreVFolderModalV2Mutation>(graphql`
      mutation RestoreVFolderModalV2Mutation(
        $input: PartialBulkRestoreVFolderInput!
      ) {
        partialBulkRestoreVFolder(input: $input) {
          successes {
            id
            state
            desiredState
            deletedAt
          }
          failed {
            id
            message
          }
        }
      }
    `);

  const failureColumns: BAIColumnsType<RestoreFailure> = [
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
        title={t('data.folders.Restore')}
        maskClosable={false}
        okText={t('data.folders.Restore')}
        confirmLoading={isRestoring}
        onOk={async () => {
          if (!vfolders || vfolders.length === 0) {
            onRequestClose?.(false);
            return;
          }
          setIsRestoring(true);
          const result = await runPartialBulkVFolder(
            _.map(vfolders, (vfolder) => vfolder.entityId),
            async (ids) => {
              const data = await commitBulkRestore({ input: { ids } });
              return {
                succeeded: data.partialBulkRestoreVFolder.successes.length,
                failed: data.partialBulkRestoreVFolder.failed,
              };
            },
            getErrorMessage,
          );
          setIsRestoring(false);
          const nameByEntityId = _.fromPairs(
            _.map(vfolders, (v) => [v.entityId, v.name]),
          );
          setRequestedTotal(vfolders.length);
          const hasFailures = report(
            _.map(result.failed, (f) => ({
              id: f.id,
              message: f.message,
              name: nameByEntityId[f.id] ?? f.id,
            })),
          );
          if (!hasFailures) {
            if (vfolders.length === 1) {
              message.success(
                t('data.folders.FolderRestored', {
                  folderName: vfolders[0]?.name,
                }),
              );
            } else {
              message.success(
                t('data.folders.MultipleFolderRestored', {
                  folderLength: result.succeeded,
                }),
              );
            }
          }
          // Any success refetches the list; the failures stay in the modal.
          onRequestClose?.(result.succeeded > 0);
        }}
        {...baiModalProps}
      >
        <Text>
          {vfolders?.length === 1
            ? t('data.folders.RestoreDescription', {
                folderName: vfolders?.[0]?.name,
              })
            : t('data.folders.RestoreMultipleDescription', {
                folderLength: vfolders?.length,
              })}
        </Text>
      </BAIModal>
      <BAIBulkErrorModal<RestoreFailure>
        {...bulkErrorModalProps}
        alertDescription={t('data.folders.RestoreFailureDescription', {
          failed: failures.length,
          total: requestedTotal,
        })}
        columns={failureColumns}
      />
    </>
  );
};

export default RestoreVFolderModalV2;
