/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../../../../app-shim';
import BAICodeEditor from '../../../../components/BAICodeEditor';
import ValidationIssueAlert from '../../../../components/ValidationIssueAlert';
import { migrateV1AppearanceConfig } from '../../../../helper/appearanceConfigV1';
import { downloadBlob } from '../../../../helper/csv-util';
import { pickValidAppearanceConfig } from '../../../../helper/customThemeConfig';
import {
  validateTextAgainstSchema,
  type SchemaIssue,
} from '../../../../helper/schemaValidator';
import { usePreviewThemeConfig } from '../../../../hooks/usePreviewThemeConfig';
import { Button } from '@lablup/ui-common/Button';
import {
  BAIAlert,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  useBAILogger,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { ExternalLink, Import } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface ThemeJsonConfigModalProps extends BAIModalProps {
  onRequestClose: () => void;
}

const ThemeJsonConfigModal: React.FC<ThemeJsonConfigModalProps> = ({
  onRequestClose,
  ...modalProps
}) => {
  'use memo';

  const { t } = useTranslation();
  const { message } = App.useApp();
  const { themeConfig, setPreviewThemeConfig } = usePreviewThemeConfig();
  const { logger } = useBAILogger();

  const [editorValue, setEditorValue] = useState(
    JSON.stringify(themeConfig ?? {}, null, 2) ?? '',
  );
  const jsonFileInputRef = useRef<HTMLInputElement>(null);
  const [schemaIssues, setSchemaIssues] = useState<SchemaIssue[]>([]);
  // The text as of the last change, for a check that ends after it.
  const latestEditorValueRef = useRef(editorValue);

  // The issues describe the text they were found in, so new text drops them.
  const replaceEditorValue = (next: string) => {
    latestEditorValueRef.current = next;
    setEditorValue(next);
    setSchemaIssues([]);
  };

  // Any schema violation blocks a draft. A validator that cannot load does
  // not: `pickValidAppearanceConfig` is still the gate every draft passes.
  const findSchemaIssues = async () => {
    let issues: SchemaIssue[] = [];
    try {
      const { default: validate } =
        await import('../../../../../../resources/theme.schema.json?validator');
      issues = await validateTextAgainstSchema(editorValue, 'json', validate);
    } catch (error) {
      logger.warn('Theme schema validation could not run', error);
      message.warning(t('general.SchemaValidationSkipped'));
    }
    // The text changed while the check ran: it says nothing about the new text.
    if (latestEditorValueRef.current !== editorValue) return undefined;
    setSchemaIssues(issues);
    return issues;
  };

  return (
    <BAIModal
      title={t('theme.ThemeJsonConfiguration')}
      {...modalProps}
      onCancel={onRequestClose}
      width={800}
      okText={t('button.OK')}
      onOk={async () => {
        let parsedValue;
        try {
          parsedValue = JSON.parse(editorValue);
        } catch (error) {
          logger.warn('Invalid JSON format in theme config', error);
          setSchemaIssues([
            {
              kind: 'syntax',
              message: error instanceof Error ? error.message : String(error),
            },
          ]);
          return;
        }
        // A pasted v1 document is only converted here; the next OK runs
        // the converted draft through the v2 gate below.
        const migrated = migrateV1AppearanceConfig(parsedValue);
        if (migrated) {
          replaceEditorValue(JSON.stringify(migrated, null, 2));
          message.info(t('theme.ConvertedV1ThemeConfig'));
          return;
        }
        if ((await findSchemaIssues())?.length !== 0) return;
        const validated = pickValidAppearanceConfig(
          parsedValue,
          'the JSON editor',
        );
        if (!validated) {
          message.error(t('theme.CannotApplyInvalidJsonConfig'));
          return;
        }
        setPreviewThemeConfig(validated);
        message.success(t('theme.JsonConfigAppliedSuccessfully'));
        onRequestClose();
      }}
      footer={(_originNode, { OkBtn, CancelBtn }) => (
        <BAIFlex direction="row" justify="between" gap="xs">
          <BAIFlex gap="sm">
            {/* Self-built hidden-input picker (MAPPING §3.12: FileInput
                renders a full field, not a labeled button — the icon+text
                trigger button here is closer to what antd's
                `Upload type="select"` does internally). */}
            <input
              ref={jsonFileInputRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                // Separate error handling for file read errors vs JSON parse errors.
                let content: string;
                try {
                  content = await file.text();
                } catch (error) {
                  message.error(t('theme.FailedToReadFile'));
                  logger.error('Failed to read file', error);
                  return;
                }

                try {
                  const parsed = JSON.parse(content);
                  // An operator's pre-FR-3605 theme.json arrives in the v1
                  // shape; it is converted rather than left to fail the schema.
                  const migrated = migrateV1AppearanceConfig(parsed);
                  replaceEditorValue(
                    JSON.stringify(migrated ?? parsed, null, 2),
                  );
                  if (migrated) {
                    message.info(t('theme.ConvertedV1ThemeConfig'));
                  }
                } catch (error) {
                  // Invalid JSON format - still load content into editor for user to fix
                  replaceEditorValue(content);
                  message.error(t('theme.InvalidJsonFileAlert'));
                  logger.warn('Invalid JSON format in imported file', error);
                }
              }}
            />
            <Button
              icon={<Import size="1em" />}
              label={t('theme.button.ImportFromJson')}
              onClick={() => jsonFileInputRef.current?.click()}
            />
            <Button
              icon={<ExternalLink size="1em" />}
              label={t('theme.button.ExportToJson')}
              clickAction={async () => {
                if (_.isEmpty(themeConfig)) {
                  message.error(t('userSettings.theme.NoChangesMade'));
                } else if ((await findSchemaIssues())?.length === 0) {
                  // Export the editor value, not the stored document.
                  let parsedValue;
                  try {
                    parsedValue = JSON.parse(editorValue);
                  } catch (error) {
                    logger.warn('Invalid JSON format in export', error);
                    message.error(t('theme.CannotApplyInvalidJsonConfig'));
                    return;
                  }
                  const blob = new Blob(
                    [JSON.stringify(parsedValue, null, 2)],
                    { type: 'application/json' },
                  );
                  downloadBlob(blob, `theme.json`);
                }
              }}
            />
          </BAIFlex>
          <BAIFlex gap="sm">
            <CancelBtn />
            <OkBtn />
          </BAIFlex>
        </BAIFlex>
      )}
      styles={{
        body: {
          // Same as BAIModal's body maxHeight, so the editor fills the body.
          height: 'calc(100vh - 69px - 57px - 48px)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        },
      }}
    >
      {/* Laid out like SettingsJsonModal; the editor takes the height left. */}
      <BAIFlex
        direction="column"
        align="stretch"
        gap="md"
        style={{ flex: 1, minHeight: 0 }}
      >
        <BAIAlert
          type="info"
          showIcon
          title={t('theme.ThemeJsonConfigurationDesc')}
          style={{ flexShrink: 0 }}
        />
        <ValidationIssueAlert
          title={
            schemaIssues.some((issue) => issue.kind === 'syntax')
              ? t('general.NotValidJson')
              : undefined
          }
          issues={schemaIssues}
          style={{ flexShrink: 0 }}
        />
        <BAICodeEditor
          label={t('theme.ThemeJsonConfiguration')}
          language="json"
          editable
          height="100%"
          style={{ flex: 1, minHeight: 0 }}
          value={editorValue}
          onChange={replaceEditorValue}
        />
      </BAIFlex>
    </BAIModal>
  );
};

export default ThemeJsonConfigModal;
