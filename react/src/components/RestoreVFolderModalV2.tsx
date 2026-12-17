/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { RestoreVFolderModalV2Fragment$key } from '../__generated__/RestoreVFolderModalV2Fragment.graphql';
import { RestoreVFolderModalV2Mutation } from '../__generated__/RestoreVFolderModalV2Mutation.graphql';
import { message } from '../app-shim';
import { useSetBAINotification } from '../hooks/useBAINotification';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIModal,
  type BAIModalProps,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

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
  const { upsertNotification } = useSetBAINotification();
  const { getErrorMessage } = useErrorMessageResolver();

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

  const [commitBulkRestore, isRestoring] =
    useMutation<RestoreVFolderModalV2Mutation>(graphql`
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

  const reportFailure = (errorMessage: string) => {
    upsertNotification({
      message: errorMessage,
      open: true,
    });
  };

  return (
    <BAIModal
      isOpen={baiModalProps.open}
      onOpenChange={(next) => {
        if (!next) onRequestClose?.(false);
      }}
      title={t('data.folders.Restore')}
      maskClosable={false}
      okText={t('data.folders.Restore')}
      confirmLoading={isRestoring}
      onOk={() => {
        const ids = _.map(vfolders, (vfolder) => vfolder.entityId);
        if (ids.length === 0) {
          onRequestClose?.(false);
          return;
        }
        commitBulkRestore({
          variables: { input: { ids } },
          onCompleted: (data, errors) => {
            if (errors && errors.length > 0) {
              reportFailure(errors[0]?.message ?? '');
              onRequestClose?.(false);
              return;
            }
            const { successes, failed } = data.partialBulkRestoreVFolder;
            // The mutation answers per id: a partial failure is a success
            // with `failed` populated.
            _.forEach(failed, (failure) => reportFailure(failure.message));
            if (failed.length === 0) {
              if (vfolders?.length === 1) {
                message.success(
                  t('data.folders.FolderRestored', {
                    folderName: vfolders[0]?.name,
                  }),
                );
              } else {
                message.success(
                  t('data.folders.MultipleFolderRestored', {
                    folderLength: successes.length,
                  }),
                );
              }
            }
            onRequestClose?.(failed.length === 0);
          },
          onError: (error) => {
            reportFailure(getErrorMessage(error));
            onRequestClose?.(false);
          },
        });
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
  );
};

export default RestoreVFolderModalV2;
