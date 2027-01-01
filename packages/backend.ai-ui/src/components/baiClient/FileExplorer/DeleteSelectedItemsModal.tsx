/*
 to-astryx W2-D: `ModalProps` -> `BAIModalProps`. The component renders
 `BAIDeleteConfirmModal` (already Astryx-backed, ticket p3-b) and only used the
 antd type to forward modal props, so this is a pure type re-point (P15) — the
 prop surface is identical.
*/
import { App } from '../../../app-shim';
import { VFolderFile } from '../../../hooks/baiClientTypes';
import { useBAIi18n } from '../../../hooks/useBAIi18n';
import useConnectedBAIClient from '../../../hooks/useConnectedBAIClient';
import useErrorMessageResolver from '../../../hooks/useErrorMessageResolver';
import BAIDeleteConfirmModal from '../../BAIDeleteConfirmModal';
import { type BAIModalProps } from '../../BAIModal';
import { FolderInfoContext } from './FolderInfoContext';
import { useMutation } from '@tanstack/react-query';
import * as _ from 'lodash-es';
import { use } from 'react';

export interface DeleteFailure {
  path: string;
  name: string;
  message: string;
}

export interface DeleteSelectedItemsModalProps extends BAIModalProps {
  onRequestClose: (success: boolean, deletedItems?: Array<VFolderFile>) => void;
  /** The items that could not be deleted, with the reason of each. */
  onDeleteFailed: (failures: Array<DeleteFailure>) => void;
  selectedFiles: Array<VFolderFile>;
}

const DeleteSelectedItemsModal: React.FC<DeleteSelectedItemsModalProps> = ({
  onRequestClose,
  onDeleteFailed,
  selectedFiles,
  ...modalProps
}) => {
  const { t } = useBAIi18n();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { currentPath, targetVFolderId } = use(FolderInfoContext);
  const baiClient = useConnectedBAIClient();

  const deleteFilesMutation = useMutation({
    mutationFn: ({ files, name }: { files: Array<string>; name: string }) => {
      return baiClient.vfolder.delete_files(files, name);
    },
  });

  const handleDelete = () => {
    const targets = _.map(selectedFiles, (item) => ({
      item,
      path: _.join([currentPath, item.name], '/'),
    }));
    deleteFilesMutation
      .mutateAsync({
        files: _.map(targets, 'path'),
        name: targetVFolderId,
      })
      .then(({ deleted, failed }) => {
        if (failed.length > 0) {
          onDeleteFailed(
            failed.map(({ path, error }) => ({
              path,
              name: _.find(targets, { path })?.item.name ?? path,
              message: getErrorMessage(error),
            })),
          );
        } else {
          message.success(
            t('comp:FileExplorer.SelectedItemsDeletedSuccessfully'),
          );
        }
        onRequestClose(
          true,
          targets
            .filter(({ path }) => deleted.includes(path))
            .map(({ item }) => item),
        );
      })
      .catch((err) => {
        message.error(getErrorMessage(err));
      });
  };

  return (
    <BAIDeleteConfirmModal
      title={t('comp:FileExplorer.DeleteSelectedItemsDialog')}
      target={t('general.File')}
      items={_.map(selectedFiles, (item) => ({
        key: item.name,
        label: item.name,
      }))}
      requireConfirmInput
      okButtonProps={{ loading: deleteFilesMutation.isPending }}
      inputProps={{ disabled: deleteFilesMutation.isPending }}
      onOk={handleDelete}
      onCancel={() => onRequestClose(false)}
      {...modalProps}
    />
  );
};

export default DeleteSelectedItemsModal;
