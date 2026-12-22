/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
*/
import { App } from '../../../app-shim';
import { Form } from '../../../form-engine';
import { useBAIi18n } from '../../../hooks/useBAIi18n';
import BAIFlex from '../../BAIFlex';
import BAILink from '../../BAILink';
import BAIText from '../../BAIText';
import BAITextInput from '../../BAITextInput';
import useConnectedBAIClient from '../../provider/BAIClientProvider/hooks/useConnectedBAIClient';
import { VFolderFile } from '../../provider/BAIClientProvider/types';
import { FolderInfoContext } from './BAIFileExplorer';
import './EditableFileName.css';
import { IconButton } from '@lablup/ui-common/IconButton';
import { useTheme } from '@lablup/ui-common/theme';
import { useMutation } from '@tanstack/react-query';
import * as _ from 'lodash-es';
import { File, Folder, PencilIcon } from 'lucide-react';
import React, { use, useRef, useState } from 'react';

interface ServerError extends Error {
  title?: string;
  msg?: string;
}

export interface EditableFileNameProps {
  fileInfo: VFolderFile;
  existingFiles: Array<VFolderFile>;
  onEndEdit?: () => void;
  onStartEdit?: () => void;
  disabled?: boolean;
  style?: React.CSSProperties;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
}

const EditableFileName: React.FC<EditableFileNameProps> = ({
  fileInfo,
  existingFiles,
  disabled = false,
  onEndEdit,
  onStartEdit,
  style,
  className,
  onClick,
}) => {
  'use memo';
  const { t } = useBAIi18n();
  const { token } = useTheme();
  const { modal, message } = App.useApp();
  const { targetVFolderId, currentPath } = use(FolderInfoContext);
  const [isEditing, setIsEditing] = useState(false);
  const baiClient = useConnectedBAIClient();

  const [optimisticName, setOptimisticName] = useState(fileInfo.name);
  const renameMutation = useMutation({
    mutationFn: ({
      target_path,
      new_name,
      targetFolder,
      is_dir,
    }: {
      target_path: string;
      new_name: string;
      targetFolder: string;
      is_dir: boolean;
    }): Promise<any> => {
      return baiClient.vfolder.rename_file(
        target_path,
        new_name,
        targetFolder,
        is_dir,
      );
    },
  });

  // filter existing file names but exclude the current file name
  const existingFileNames = existingFiles
    .filter((file) => file.name !== fileInfo.name)
    .map((file) => file.name);
  const getFileExtension = (filename: string): string => {
    const match = filename.match(/\.([^.]+)$/);
    return match ? match[1] : '';
  };

  const isPendingRenamingAndRefreshing =
    renameMutation.isPending || optimisticName !== fileInfo.name;

  // focus back to the text component after editing for better UX related to keyboard shortcuts
  const textRef = useRef<HTMLDivElement>(null);
  const focusFallback = () => {
    setTimeout(() => {
      textRef.current?.focus();
    }, 0);
  };

  const displayName = isPendingRenamingAndRefreshing
    ? optimisticName
    : fileInfo.name;
  const isEditable = !disabled && !isPendingRenamingAndRefreshing;

  return (
    <>
      {!isEditing || isPendingRenamingAndRefreshing ? (
        <BAIFlex
          ref={textRef}
          tabIndex={-1}
          gap="xxs"
          align="center"
          className={[
            isEditable ? 'bai-editable-file-name-hover-edit' : '',
            className ?? '',
          ]
            .filter(Boolean)
            .join(' ')}
          style={{
            display: 'inline-flex',
            // after editing, focus this element, remove outline
            outline: 'none',
            ...style,
          }}
          onClick={onClick}
        >
          {fileInfo?.type === 'DIRECTORY' ? (
            // The icon sits beside the link rather than inside it: as inline
            // siblings they break apart onto two lines once the cell narrows.
            // `flex` overrides BAIFlex's base `flexShrink: 0`, without which
            // this box stays at max-content and the name clips with no ellipsis.
            <BAIFlex
              gap="xs"
              style={{ display: 'inline-flex', flex: '0 1 auto', minWidth: 0 }}
            >
              <Folder
                style={{ color: token('--color-link'), flexShrink: 0 }}
                size="1em"
              />
              <BAILink
                type="hover"
                ellipsis
                style={{
                  minWidth: 0,
                  color: isPendingRenamingAndRefreshing
                    ? token('--color-text-tertiary')
                    : undefined,
                }}
              >
                {displayName}
              </BAILink>
            </BAIFlex>
          ) : (
            <BAIFlex
              gap="xs"
              style={{ display: 'inline-flex', flex: '0 1 auto', minWidth: 0 }}
            >
              <File size="1em" style={{ flexShrink: 0 }} />
              <BAIText
                ellipsis={{ tooltip: true }}
                style={{
                  minWidth: 0,
                  color: isPendingRenamingAndRefreshing
                    ? token('--color-text-tertiary')
                    : undefined,
                }}
              >
                {displayName}
              </BAIText>
            </BAIFlex>
          )}
          {isEditable ? (
            <IconButton
              className="bai-editable-file-name-edit-button"
              variant="ghost"
              size="sm"
              icon={<PencilIcon size="1em" />}
              label={t('comp:FileExplorer.RenameFile')}
              tooltip={t('comp:FileExplorer.RenameFile')}
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
                onStartEdit?.();
              }}
            />
          ) : null}
        </BAIFlex>
      ) : (
        <Form
          className="bai-editable-file-name-form"
          initialValues={{ newName: fileInfo?.name }}
          onFinish={(values) => {
            setIsEditing(false);
            focusFallback();
            setOptimisticName(values.newName);
            const variables = {
              target_path: _.join([currentPath, fileInfo?.name], '/'),
              new_name: values.newName,
              targetFolder: targetVFolderId,
              is_dir: fileInfo?.type === 'DIRECTORY',
            };

            const executeRename = () => {
              renameMutation.mutate(variables, {
                onSuccess: () => {
                  message.success(t('comp:FileExplorer.RenameSuccess'));
                  onEndEdit?.();
                },
                onError: (err: ServerError) => {
                  message.error(err?.title || err?.msg);
                  setOptimisticName(fileInfo.name);
                },
              });
            };

            if (fileInfo?.type === 'FILE') {
              const originExtension = getFileExtension(fileInfo.name);
              const newExtension = getFileExtension(values.newName);
              if (!newExtension && originExtension) {
                variables.new_name = values.newName + '.' + originExtension;
              }
              if (_.includes(existingFileNames, variables.new_name)) {
                message.error(t('comp:FileExplorer.error.DuplicatedName'));
                setOptimisticName(fileInfo.name);
              } else if (newExtension && newExtension !== originExtension) {
                modal.confirm({
                  title: t('comp:FileExplorer.ChangeFileExtension'),
                  content: t('comp:FileExplorer.ChangeFileExtensionDesc'),
                  onOk: () => {
                    executeRename();
                  },
                });
              } else {
                executeRename();
              }
            } else if (fileInfo?.type === 'DIRECTORY') {
              if (_.includes(existingFileNames, values.newName)) {
                message.error(t('comp:FileExplorer.error.DuplicatedName'));
                setOptimisticName(fileInfo.name);
              } else {
                executeRename();
              }
            }
          }}
          onClick={onClick}
        >
          <Form.Item
            name="newName"
            rules={[
              {
                required: true,
                message: t('comp:FileExplorer.error.FileNameRequired'),
              },
            ]}
          >
            <BAITextInput
              aria-label={t('comp:FileExplorer.FileName')}
              placeholder={fileInfo?.name || undefined}
              hasAutoFocus
            />
          </Form.Item>
        </Form>
      )}
    </>
  );
};

export default EditableFileName;
