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
  fetchJsonSchema,
  validateTextAgainstSchema,
  type SchemaIssue,
} from '../helper/schemaValidator';
import { useTanQuery, useTanMutation } from '../hooks/reactQueryAlias';
import { useTypingPauseValidation } from '../hooks/useTypingPauseValidation';
import { ValidationIssueList } from './ValidationIssueAlert';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { HStack, VStack } from '@lablup/ui-common/Stack';
import { useQueryClient } from '@tanstack/react-query';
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
  BAICodeEditor,
  detectCodeLanguage,
} from 'backend.ai-ui';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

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
}

type SchemaMapping = {
  schemaUrl: string;
  type: 'yaml' | 'toml';
};

interface TextFileFormValues {
  /** Unset until the first edit: the editor then shows the loaded file. */
  text?: string;
}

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
  ...modalProps
}) => {
  'use memo';

  const { t } = useTranslation();
  const { message, modal } = App.useApp();
  const { logger } = useBAILogger();
  const baiClient = useConnectedBAIClient();
  const { getErrorMessage } = useErrorMessageResolver();

  const queryClient = useQueryClient();
  const formRef = useRef<FormInstance<TextFileFormValues>>(null);
  const { afterTypingPause, validateNow } = useTypingPauseValidation(
    formRef,
    'text',
  );
  const [isUnsavedConfirmOpen, setIsUnsavedConfirmOpen] = useState(false);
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
      const blob = await baiClient.vfolder.read_file(
        filePath!,
        targetVFolderId,
      );
      return blob.text();
    },
    enabled: !!modalProps.open && !!fileInfo && !!targetVFolderId,
    staleTime: 0,
    gcTime: 0,
  });

  const saveMutation = useTanMutation({
    mutationFn: async () => {
      if (!fileInfo) return;

      const content =
        formRef.current?.getFieldValue('text') ?? fileContent ?? '';
      await baiClient.vfolder.save_file(
        filePath!,
        new Blob([content], {
          type: detectCodeLanguage(fileInfo.name).mimeType,
        }),
        targetVFolderId,
        true,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['textFileContent', targetVFolderId, filePath],
      });
      message.success(t('explorer.SuccessfullyUploadedToFolder'));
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
      <Form ref={formRef} component={false}>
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
                          const schema = await fetchJsonSchema(
                            schemaMapping.schemaUrl,
                          );
                          issues = await validateTextAgainstSchema(
                            text ?? fileContent ?? '',
                            schemaMapping.type,
                            schema,
                          );
                        } catch (error) {
                          logger.warn('Schema validation could not run', error);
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
                  label={fileInfo?.name ?? t('data.explorer.EditFile')}
                  language={detectCodeLanguage(fileInfo?.name ?? '').language}
                  editable={!saveMutation.isPending}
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
