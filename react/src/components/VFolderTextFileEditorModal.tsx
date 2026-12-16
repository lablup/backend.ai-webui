/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Ticket 16 — modal shell converted to BUI `BAIModal` (the unsaved-changes
 dialog below was already Astryx from the app-shim migration). PILOT-DECISION:
 the antd modal's JSX title ("Edit File — name (size)") splits into the
 Astryx `DialogHeader`'s string `title` + `subtitle` (P2). `keyboard={false}`
 is replaced by the dirty-check on `onOpenChange` — Escape now routes through
 the same unsaved-changes confirmation instead of being disabled outright.
*/
import { App } from '../app-shim';
import { BAIFormItem, Form, type FormInstance } from '../form-engine';
import {
  loadSchemaValidator,
  validateTextAgainstSchema,
  type SchemaIssue,
} from '../helper/schemaValidator';
import { useSetBAINotification } from '../hooks/useBAINotification';
import { useTypingPauseValidation } from '../hooks/useTypingPauseValidation';
import type { RcFile } from './FileUploadManager';
import { ValidationIssueList } from './ValidationIssueAlert';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { HStack, VStack } from '@lablup/ui-common/Stack';
import { useQueryClient } from '@tanstack/react-query';
import type { ValidateFunction } from 'ajv';
import {
  BAIAlert,
  BAIFlex,
  BAISkeleton,
  BAIModal,
  BAIText,
  type BAIModalProps,
  VFolderFile,
  convertToDecimalUnit,
  useBAILogger,
  useConnectedBAIClient,
  useErrorMessageResolver,
  useTanQuery,
  useTanMutation,
  BAICodeEditor,
  detectCodeLanguage,
} from 'backend.ai-ui';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * The file shape `FileUploadManager.uploadFiles` accepts.
 *
 * This was a local restatement of `import { RcFile } from 'antd/es/upload'` —
 * a deep antd SUBPATH import that rendered nothing but kept this module in the
 * import graph (P15), and that a `from 'antd'` grep does not catch. It was
 * declared here rather than shared because `FileUploadManager` still owned the
 * antd type at the time, with a note that both sides should settle on one type
 * once it shed `antd/es/upload`. It has, so they do: `RcFile` is now imported
 * from the upload manager itself, which is where the producer of the contract
 * lives. The shape is unchanged (`File` + rc-upload's `uid` + the deprecated
 * `lastModifiedDate` it stamps on every file).
 */
type UploadableFile = RcFile;

interface VFolderTextFileEditorModalProps extends Omit<
  BAIModalProps,
  'children' | 'title' | 'isOpen' | 'onOpenChange' | 'onAction'
> {
  /** App-level contract, kept: the explorer passes `open`. */
  open?: boolean;
  targetVFolderId: string;
  currentPath: string;
  fileInfo: VFolderFile | null;
  onRequestClose: (success?: boolean) => void;
  uploadFiles: (
    files: UploadableFile[],
    vfolderId: string,
    currentPath: string,
  ) => Promise<void>;
}

type SchemaMapping = {
  loadValidator: () => Promise<{ default: ValidateFunction }>;
  type: 'yaml' | 'toml';
};

const FORM_NAME = 'vfolderTextFile';
// The id Form.Item names in the editor's aria-describedby (`<field id>_help`).
const ISSUES_ID = `${FORM_NAME}_text_help`;

interface TextFileFormValues {
  /** Unset until the first edit: the editor then shows the loaded file. */
  text?: string;
}

const definitionSchemaMap: Record<string, SchemaMapping> = {
  'model-definition.yaml': {
    loadValidator: () =>
      import('../../../resources/model-definition.schema.json?validator'),
    type: 'yaml',
  },
  'model-definition.yml': {
    loadValidator: () =>
      import('../../../resources/model-definition.schema.json?validator'),
    type: 'yaml',
  },
  'service-definition.toml': {
    loadValidator: () =>
      import('../../../resources/service-definition.schema.json?validator'),
    type: 'toml',
  },
};

const VFolderTextFileEditorModal: React.FC<VFolderTextFileEditorModalProps> = ({
  targetVFolderId,
  currentPath,
  fileInfo,
  onRequestClose,
  uploadFiles,
  ...modalProps
}) => {
  'use memo';

  const { t } = useTranslation();
  const { message, modal } = App.useApp();
  const { logger } = useBAILogger();
  const baiClient = useConnectedBAIClient();
  const { getErrorMessage } = useErrorMessageResolver();
  const { upsertNotification } = useSetBAINotification();

  const queryClient = useQueryClient();
  const formRef = useRef<FormInstance<TextFileFormValues>>(null);
  const { afterTypingPause, validateNow, isChecking } =
    useTypingPauseValidation(formRef, 'text');
  const [isUnsavedConfirmOpen, setIsUnsavedConfirmOpen] = useState(false);
  // Set by the rule: the last check could not load its validator.
  const isSchemaUncheckedRef = useRef(false);
  const schemaMapping = fileInfo
    ? definitionSchemaMap[fileInfo.name]
    : undefined;

  const filePath =
    currentPath === '.'
      ? fileInfo?.name
      : `${currentPath}/${fileInfo?.name}`.replace(/^\.\//, '');

  // TODO: Restrict browser editing when the file size exceeds the limit.
  const {
    data: fileContent,
    error: loadError,
    isFetching,
  } = useTanQuery({
    queryKey: ['textFileContent', targetVFolderId, filePath],
    queryFn: async () => {
      const tokenResponse = await baiClient.vfolder.request_download_token(
        filePath!,
        targetVFolderId,
        false,
      );

      const downloadUrl = `${tokenResponse.url}?token=${tokenResponse.token}&archive=false`;
      const response = await fetch(downloadUrl);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      return blob.text();
    },
    enabled: !!modalProps.open && !!fileInfo && !!targetVFolderId,
    staleTime: 0,
    gcTime: 0,
  });

  const saveMutation = useTanMutation({
    mutationFn: async () => {
      if (!fileInfo) return;

      const contentToSave =
        formRef.current?.getFieldValue('text') ?? fileContent ?? '';
      const { mimeType } = detectCodeLanguage(fileInfo.name);
      const blob = new Blob([contentToSave], { type: mimeType });
      const file = new File([blob], fileInfo.name, {
        type: mimeType,
      }) as UploadableFile;

      // Workaround: tus-js-client skips PATCH requests for 0-byte files,
      // immediately calling onSuccess without uploading any data.
      // (ref: https://github.com/tus/tus-js-client/blob/v4.3.1/lib/upload.js#L578-L582)
      // To handle empty content saves, we manually create an upload session
      // and send the PATCH request directly.
      if (file.size === 0) {
        const uploadPath = [currentPath, fileInfo.name]
          .filter(Boolean)
          .join('/');
        const uploadUrl: string = await baiClient.vfolder.create_upload_session(
          uploadPath,
          file,
          targetVFolderId,
        );

        const response = await fetch(uploadUrl, {
          method: 'PATCH',
          headers: {
            'Upload-Offset': '0',
            'Content-Type': 'application/offset+octet-stream',
            'Tus-Resumable': '1.0.0',
          },
          body: blob,
        });

        if (!response.ok) {
          throw new Error(
            t('explorer.UploadFailed', { folderName: fileInfo.name }),
          );
        }

        upsertNotification({
          key: 'upload:' + targetVFolderId,
          open: true,
          backgroundTask: {
            status: 'resolved',
            percent: 100,
            onChange: {
              resolved: t('explorer.SuccessfullyUploadedToFolder'),
            },
          },
          duration: 3,
        });
      } else {
        await uploadFiles([file], targetVFolderId, currentPath);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['textFileContent', targetVFolderId, filePath],
      });
      onRequestClose(true);
    },
    onError: (error) => {
      message.error(getErrorMessage(error));
    },
  });

  // A definition file with schema issues is saved only after a confirmation.
  const save = async () => {
    try {
      await validateNow();
    } catch {
      return; // the text changed while it was checked
    }
    // The list the warning-only rule rejected with, as shown above the editor.
    const issueLists = formRef.current?.getFieldWarning('text') ?? [];
    if (issueLists.length > 0) {
      const isConfirmed = await modal.confirm({
        title: t('general.ValidationIssues'),
        content: (
          <BAIFlex direction="column" align="stretch" gap="sm">
            {issueLists}
            <BAIText>{t('dialog.ask.DoYouWantToProceed')}</BAIText>
          </BAIFlex>
        ),
        okText: t('button.Save'),
        closable: true,
      });
      if (!isConfirmed) return;
    }
    if (isSchemaUncheckedRef.current) {
      message.warning(t('general.SchemaValidationSkipped'));
    }
    saveMutation.mutate();
  };

  const handleRequestClose = () => {
    if (formRef.current?.getFieldValue('text') === undefined) {
      onRequestClose();
      return;
    }
    setIsUnsavedConfirmOpen(true);
  };

  // A 3-button footer (Save / Don't Save / Cancel) has no generated-action
  // analog, so it goes through `BAIModal`'s full `footer` override. It opens on
  // top of the editor modal; the portal's level stack stacks it.
  const closeUnsavedConfirm = () => setIsUnsavedConfirmOpen(false);
  const unsavedConfirmDialog = (
    <BAIModal
      isOpen={isUnsavedConfirmOpen}
      onOpenChange={closeUnsavedConfirm}
      // `BAIModal`'s vocabulary for Astryx `purpose="form"`: the backdrop does
      // not dismiss (unsaved work), Escape still does.
      maskClosable={false}
      title={t('data.explorer.EditFileUnsavedChangesTitle', {
        fileName: fileInfo?.name,
      })}
      footer={
        <HStack justify="end" gap={2} align="center">
          <Button
            label={t('button.Cancel')}
            variant="secondary"
            onClick={closeUnsavedConfirm}
          />
          <Button
            label={t('button.DontSave')}
            variant="secondary"
            onClick={() => {
              closeUnsavedConfirm();
              onRequestClose();
            }}
          />
          <Button
            label={t('button.Save')}
            variant="primary"
            onClick={() => {
              closeUnsavedConfirm();
              void save();
            }}
          />
        </HStack>
      }
    >
      {t('data.explorer.EditFileUnsavedChangesDescription')}
    </BAIModal>
  );

  const skeletonWithPadding = (
    <BAISkeleton
      rows={3}
      style={{
        alignSelf: 'start',
        paddingInline: 'var(--spacing-4)',
        paddingBlock: 'var(--spacing-3)',
      }}
    />
  );
  const fileSizeSuffix =
    fileInfo && fileInfo.size > 0
      ? ` (${convertToDecimalUnit(fileInfo.size, 'auto')?.displayValue})`
      : '';
  return (
    <BAIModal
      width={'100%'}
      maxHeight={'95vh'}
      title={t('data.explorer.EditFile')}
      subtitle={fileInfo ? `${fileInfo.name}${fileSizeSuffix}` : undefined}
      maskClosable={false}
      okText={t('button.Save')}
      cancelText={t('button.Cancel')}
      confirmLoading={saveMutation.isPending}
      // While loading, the editor's rule is not mounted and Save would skip it.
      okButtonProps={{ disabled: !!loadError || isFetching }}
      onOk={save}
      isOpen={modalProps.open}
      onOpenChange={(next) => {
        if (!next) handleRequestClose();
      }}
      {...modalProps}
    >
      <Form ref={formRef} name={FORM_NAME} component={false}>
        <VStack
          gap={5}
          align="stretch"
          style={{ height: 'calc(100vh - 220px)' }}
        >
          {loadError ? (
            <Banner
              role="alert"
              status="error"
              title={t('data.explorer.FailedToLoadFile')}
              description={t('data.explorer.FailedToLoadFileDescription')}
            />
          ) : isFetching ? (
            skeletonWithPadding
          ) : (
            <>
              {/* A bare shouldUpdate re-reads the warning on every store change,
              a finished validation included. */}
              <BAIFormItem noStyle shouldUpdate>
                {(form) => {
                  const [issueList] = form.getFieldWarning('text');
                  return issueList ? (
                    <BAIAlert
                      id={ISSUES_ID}
                      role="none"
                      type="warning"
                      showIcon
                      title={t('general.ValidationIssues')}
                      description={issueList}
                      style={{ flexShrink: 0 }}
                    />
                  ) : null;
                }}
              </BAIFormItem>
              <BAIFormItem
                noStyle
                name="text"
                getValueProps={(text?: string) => ({
                  value: text ?? fileContent ?? '',
                })}
                rules={
                  schemaMapping && [
                    {
                      warningOnly: true,
                      validator: afterTypingPause(async (text) => {
                        let issues: SchemaIssue[] = [];
                        try {
                          const validate = await loadSchemaValidator(
                            schemaMapping.loadValidator,
                          );
                          issues = await validateTextAgainstSchema(
                            text ?? fileContent ?? '',
                            schemaMapping.type,
                            validate,
                          );
                          isSchemaUncheckedRef.current = false;
                        } catch (error) {
                          logger.warn('Schema validation could not run', error);
                          isSchemaUncheckedRef.current = true;
                        }
                        if (issues.length > 0) {
                          return Promise.reject(
                            <ValidationIssueList issues={issues} />,
                          );
                        }
                      }),
                    },
                  ]
                }
              >
                <BAICodeEditor
                  // A warning adds no aria-describedby of the item's own.
                  aria-describedby={ISSUES_ID}
                  label={fileInfo?.name ?? t('data.explorer.EditFile')}
                  language={detectCodeLanguage(fileInfo?.name ?? '').language}
                  editable
                  isLocked={isChecking}
                  height="100%"
                  style={{ flex: 1, minHeight: 0 }}
                />
              </BAIFormItem>
            </>
          )}
        </VStack>
      </Form>
      {unsavedConfirmDialog}
    </BAIModal>
  );
};

export default VFolderTextFileEditorModal;
