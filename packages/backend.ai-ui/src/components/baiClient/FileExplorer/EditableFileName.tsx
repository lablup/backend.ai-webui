/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 `EditableFileName` on Astryx (to-astryx phase 3, wave 2 / ticket W2-D).

 This is the one production inline-edit surface in the repo — the reason
 wave 1's `BAIText` could DROP antd's `editable` prop outright (decision D1
 recorded that this file "calls antd `Typography.Text` directly and is out of
 scope"). It is in scope now.

 PILOT-DECISION — **`Typography.Text editable` is rebuilt as an explicit
 pencil button.** Astryx has no inline-edit affordance at all, and antd's was
 an `<a class="ant-typography-edit">` injected into the text flow, revealed on
 hover by `EditableFileName.css`. The rebuild keeps exactly that behaviour —
 same hover-reveal, same `triggerType: ['icon']` semantics (the text itself was
 never click-to-edit) — with an Astryx `IconButton`, so the control now has a
 real accessible name and a focus ring. `EditableFileName.css` is re-pointed
 from `.ant-typography-edit` to the button's own class (P6: a selector that
 matches nothing must go). Ticket 35 applied the same rule to its
 `.ant-form-item` margin reset — the form engine is self-hosted now, so the
 item root is `.uic-form-item`.

 PILOT-DECISION — **the `component` prop is dropped.** It let a caller swap
 `Typography.Text` for `Typography.Title`, typed through antd's `GetProps` —
 which has no Astryx analog (MAPPING §6 rule 2) and was the last antd specifier
 here. The component has exactly ONE consumer (`BAIFileExplorer`'s name cell)
 and it never passed `component`, so the polymorphism had no user; removing it
 collapses a two-branch discriminated union into a plain props interface.

 PILOT-DECISION — **the ⏎ hint in the rename field is dropped.** Same call as
 `BAIUncontrolledInput` in this ticket: Astryx `TextInput` has no suffix slot,
 and `InputGroup` would weld a permanent box next to a field that appears for
 two seconds. Enter still submits (the form's `onFinish`), and Escape still
 cancels.
*/
import { App } from '../../../app-shim';
import { Form } from '../../../form-engine';
import { VFolderFile } from '../../../hooks/baiClientTypes';
import { useBAIi18n } from '../../../hooks/useBAIi18n';
import useConnectedBAIClient from '../../../hooks/useConnectedBAIClient';
import useErrorMessageResolver from '../../../hooks/useErrorMessageResolver';
import BAIFlex from '../../BAIFlex';
import BAILink from '../../BAILink';
import BAIText from '../../BAIText';
import BAITextInput from '../../BAITextInput';
import './EditableFileName.css';
import { FolderInfoContext } from './FolderInfoContext';
import { IconButton } from '@lablup/ui-common/IconButton';
import { useTheme } from '@lablup/ui-common/theme';
import { useMutation } from '@tanstack/react-query';
import * as _ from 'lodash-es';
import { File, Folder, PencilIcon } from 'lucide-react';
import React, { use, useRef, useState } from 'react';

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
  const { getErrorMessage } = useErrorMessageResolver();
  const { targetVFolderId, currentPath } = use(FolderInfoContext);
  const [isEditing, setIsEditing] = useState(false);
  const baiClient = useConnectedBAIClient();

  const [optimisticName, setOptimisticName] = useState(fileInfo.name);
  const renameMutation = useMutation({
    mutationFn: ({
      target_path,
      new_name,
      targetFolder,
    }: {
      target_path: string;
      new_name: string;
      targetFolder: string;
    }) => {
      return baiClient.vfolder.rename_file(target_path, new_name, targetFolder);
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
            };

            const executeRename = () => {
              // The server refuses a rename onto the entry's own name.
              if (variables.new_name === fileInfo.name) {
                setOptimisticName(fileInfo.name);
                return;
              }
              renameMutation.mutate(variables, {
                onSuccess: () => {
                  message.success(t('comp:FileExplorer.RenameSuccess'));
                  onEndEdit?.();
                },
                onError: (err) => {
                  message.error(getErrorMessage(err));
                  setOptimisticName(fileInfo.name);
                },
              });
            };

            if (fileInfo?.type !== 'DIRECTORY') {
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
                  onCancel: () => setOptimisticName(fileInfo.name),
                });
              } else {
                executeRename();
              }
            } else {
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
              {
                // A `/` would move the entry to another directory.
                pattern: /^[^/]*$/,
                message: t('comp:FileExplorer.InvalidFileNameCharacters'),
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
