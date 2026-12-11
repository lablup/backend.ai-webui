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
import { detectCodeLanguage } from '../helper/codeLanguage';
import {
  fetchJsonSchema,
  validateTextAgainstSchema,
  type SchemaIssue,
} from '../helper/schemaValidator';
import { useTanQuery, useTanMutation } from '../hooks/reactQueryAlias';
import { useSetBAINotification } from '../hooks/useBAINotification';
import BAICodeEditor from './BAICodeEditor';
import type { RcFile } from './FileUploadManager';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { HStack, VStack } from '@lablup/ui-common/Stack';
import { useQueryClient } from '@tanstack/react-query';
import {
  BAISkeleton,
  BAIModal,
  type BAIModalProps,
  VFolderFile,
  convertToDecimalUnit,
  useBAILogger,
  useConnectedBAIClient,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import React, { useState } from 'react';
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
  schemaUrl: string;
  type: 'yaml' | 'toml';
};

const definitionSchemaMap: Record<string, SchemaMapping> = {
  'model-definition.yaml': {
    schemaUrl: '/resources/model-definition.schema.json',
    type: 'yaml',
  },
  'model-definition.yml': {
    schemaUrl: '/resources/model-definition.schema.json',
    type: 'yaml',
  },
  'service-definition.toml': {
    schemaUrl: '/resources/service-definition.schema.json',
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
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const baiClient = useConnectedBAIClient();
  const { getErrorMessage } = useErrorMessageResolver();
  const { upsertNotification } = useSetBAINotification();

  const queryClient = useQueryClient();
  // `undefined` until the first edit: the editor then shows the loaded file.
  const [draft, setDraft] = useState<string>();
  const isDirty = draft !== undefined;
  // Issues of the last save attempt, with the text they were found in: saving
  // that same text again goes through.
  const [validation, setValidation] = useState<{
    text: string;
    issues: SchemaIssue[];
  }>();
  const [isUnsavedConfirmOpen, setIsUnsavedConfirmOpen] = useState(false);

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

      const contentToSave = draft ?? fileContent ?? '';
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

  // Definition files are checked against their schema on save. Issues do not
  // block: they are shown once, and a second save of the same text goes through.
  const save = async () => {
    const text = draft ?? fileContent ?? '';
    const mapping = fileInfo ? definitionSchemaMap[fileInfo.name] : undefined;
    if (mapping && validation?.text !== text) {
      let issues: SchemaIssue[] = [];
      try {
        const schema = await fetchJsonSchema(mapping.schemaUrl);
        issues = await validateTextAgainstSchema(text, mapping.type, schema);
      } catch (error) {
        logger.warn('Schema validation could not run', error);
      }
      if (issues.length > 0) {
        setValidation({ text, issues });
        return;
      }
    }
    setValidation(undefined);
    saveMutation.mutate();
  };

  const handleRequestClose = () => {
    if (!isDirty) {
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
      okButtonProps={{ disabled: !!loadError }}
      onOk={save}
      isOpen={modalProps.open}
      onOpenChange={(next) => {
        if (!next) handleRequestClose();
      }}
      {...modalProps}
    >
      <VStack gap={5} align="stretch" style={{ height: 'calc(100vh - 220px)' }}>
        {validation && (
          <Banner
            role="alert"
            status="warning"
            title={t('data.explorer.EditFileValidationIssues')}
            description={validation.issues
              .map((issue) =>
                issue.line === undefined
                  ? issue.message
                  : t('general.LineNumberMessage', {
                      line: issue.line,
                      message: issue.message,
                    }),
              )
              .join('\n')}
            style={{ flexShrink: 0, whiteSpace: 'pre-line' }}
          />
        )}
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
          <BAICodeEditor
            label={fileInfo?.name ?? t('data.explorer.EditFile')}
            language={detectCodeLanguage(fileInfo?.name ?? '').language}
            editable
            height="100%"
            style={{ flex: 1, minHeight: 0 }}
            value={draft ?? fileContent ?? ''}
            onChange={setDraft}
          />
        )}
      </VStack>
      {unsavedConfirmDialog}
    </BAIModal>
  );
};

export default VFolderTextFileEditorModal;
