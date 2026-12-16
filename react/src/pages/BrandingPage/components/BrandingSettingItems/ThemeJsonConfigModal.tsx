/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../../../../app-shim';
import ValidationIssueAlert from '../../../../components/ValidationIssueAlert';
import { BAIFormItem, Form, type FormInstance } from '../../../../form-engine';
import {
  isV1AppearanceConfig,
  migrateV1AppearanceConfig,
} from '../../../../helper/appearanceConfigV1';
import { downloadBlob } from '../../../../helper/csv-util';
import { pickValidAppearanceConfig } from '../../../../helper/customThemeConfig';
import {
  loadSchemaValidator,
  validateTextAgainstSchema,
  type SchemaIssue,
} from '../../../../helper/schemaValidator';
import { usePreviewThemeConfig } from '../../../../hooks/usePreviewThemeConfig';
import { useTypingPauseValidation } from '../../../../hooks/useTypingPauseValidation';
import { Button } from '@lablup/ui-common/Button';
import {
  BAIAlert,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  useBAILogger,
  BAICodeEditor,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { ExternalLink, Import } from 'lucide-react';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';

const FORM_NAME = 'themeJson';
// The id Form.Item names in the editor's aria-describedby (`<field id>_help`).
const ISSUES_ID = `${FORM_NAME}_text_help`;

interface ThemeJsonConfigModalProps extends BAIModalProps {
  onRequestClose: () => void;
}

interface ThemeJsonFormValues {
  text: string;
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

  const formRef = useRef<FormInstance<ThemeJsonFormValues>>(null);
  const { afterTypingPause, validateNow, setValue, isChecking } =
    useTypingPauseValidation(formRef, 'text');
  const jsonFileInputRef = useRef<HTMLInputElement>(null);
  // Set by the rule: the last check could not load its validator.
  const isSchemaUncheckedRef = useRef(false);

  return (
    <BAIModal
      title={t('theme.ThemeJsonConfiguration')}
      {...modalProps}
      onCancel={onRequestClose}
      width={800}
      okText={t('button.OK')}
      onOk={async () => {
        let values: ThemeJsonFormValues | undefined;
        try {
          values = await validateNow();
        } catch {
          return; // the alert above the editor shows the issues
        }
        if (!values) return;
        const parsedValue = JSON.parse(values.text);
        // A pasted v1 document is only converted here; the next OK runs
        // the converted draft through the v2 gate below.
        const migrated = migrateV1AppearanceConfig(parsedValue);
        if (migrated) {
          setValue(JSON.stringify(migrated, null, 2));
          message.info(t('theme.ConvertedV1ThemeConfig'));
          return;
        }
        const validated = pickValidAppearanceConfig(
          parsedValue,
          'the JSON editor',
        );
        if (!validated) {
          message.error(t('theme.CannotApplyInvalidJsonConfig'));
          return;
        }
        if (isSchemaUncheckedRef.current) {
          message.warning(t('general.SchemaValidationSkipped'));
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

                // `setValue` drops the issues of the text it replaces.
                try {
                  const parsed = JSON.parse(content);
                  // An operator's pre-FR-3605 theme.json arrives in the v1
                  // shape; it is converted rather than left to fail the schema.
                  const migrated = migrateV1AppearanceConfig(parsed);
                  setValue(JSON.stringify(migrated ?? parsed, null, 2));
                  if (migrated) {
                    message.info(t('theme.ConvertedV1ThemeConfig'));
                  }
                } catch (error) {
                  // Invalid JSON format - still load content into editor for user to fix
                  setValue(content);
                  message.error(t('theme.InvalidJsonFileAlert'));
                  logger.warn('Invalid JSON format in imported file', error);
                }
              }}
            />
            <Button
              icon={<Import size="1em" />}
              label={t('theme.button.ImportFromJson')}
              isDisabled={isChecking}
              onClick={() => jsonFileInputRef.current?.click()}
            />
            <Button
              icon={<ExternalLink size="1em" />}
              label={t('theme.button.ExportToJson')}
              clickAction={async () => {
                if (_.isEmpty(themeConfig)) {
                  message.error(t('userSettings.theme.NoChangesMade'));
                  return;
                }
                let values: ThemeJsonFormValues | undefined;
                try {
                  values = await validateNow();
                } catch {
                  return; // the alert above the editor shows the issues
                }
                if (!values) return;
                const parsedValue = JSON.parse(values.text);
                // As OK does: a v1 document is converted, and the next export writes it.
                const migrated = migrateV1AppearanceConfig(parsedValue);
                if (migrated) {
                  setValue(JSON.stringify(migrated, null, 2));
                  message.info(t('theme.ConvertedV1ThemeConfig'));
                  return;
                }
                if (isSchemaUncheckedRef.current) {
                  message.warning(t('general.SchemaValidationSkipped'));
                }
                // Export the editor value, not the stored document.
                const blob = new Blob([JSON.stringify(parsedValue, null, 2)], {
                  type: 'application/json',
                });
                downloadBlob(blob, `theme.json`);
              }}
            />
          </BAIFlex>
          <BAIFlex gap="sm">
            <CancelBtn />
            <OkBtn />
          </BAIFlex>
        </BAIFlex>
      )}
      maxHeight="75vh"
      styles={{
        body: {
          // What `maxHeight` leaves after the header, the footer and the body
          // padding, so the issues above the editor are not scrolled out of view.
          height: 'calc(75vh - 146px)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        },
      }}
    >
      {/* Laid out like SettingsJsonModal; the editor takes the height left. */}
      <Form
        ref={formRef}
        name={FORM_NAME}
        component={false}
        initialValues={{ text: JSON.stringify(themeConfig ?? {}, null, 2) }}
      >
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
          {/* The rule rejects with the alert. A bare shouldUpdate re-reads it
              on every store change, a finished validation included. */}
          <BAIFormItem noStyle shouldUpdate>
            {(form) => form.getFieldError('text')[0] ?? null}
          </BAIFormItem>
          <BAIFormItem
            noStyle
            name="text"
            rules={[
              {
                validator: afterTypingPause(async (text) => {
                  let parsed: unknown;
                  try {
                    parsed = JSON.parse(text);
                  } catch (error) {
                    return Promise.reject(
                      <ValidationIssueAlert
                        id={ISSUES_ID}
                        title={t('general.NotValidJson')}
                        issues={[
                          {
                            message:
                              error instanceof Error
                                ? error.message
                                : String(error),
                          },
                        ]}
                        style={{ flexShrink: 0 }}
                      />,
                    );
                  }
                  // OK converts a v1 document, so the v2 schema is not held against it.
                  if (isV1AppearanceConfig(parsed)) return;
                  // A validator that cannot load does not block a draft:
                  // `pickValidAppearanceConfig` is still the gate every draft passes.
                  let issues: SchemaIssue[] = [];
                  try {
                    const validate = await loadSchemaValidator(
                      () =>
                        import('../../../../../../resources/theme.schema.json?validator'),
                    );
                    issues = await validateTextAgainstSchema(
                      text,
                      'json',
                      validate,
                    );
                    isSchemaUncheckedRef.current = false;
                  } catch (error) {
                    logger.warn('Theme schema validation could not run', error);
                    isSchemaUncheckedRef.current = true;
                  }
                  if (issues.length > 0) {
                    return Promise.reject(
                      <ValidationIssueAlert
                        id={ISSUES_ID}
                        issues={issues}
                        style={{ flexShrink: 0 }}
                      />,
                    );
                  }
                }),
              },
            ]}
          >
            <BAICodeEditor
              label={t('theme.ThemeJsonConfiguration')}
              language="json"
              editable
              isLocked={isChecking}
              height="100%"
              style={{ flex: 1, minHeight: 0 }}
            />
          </BAIFormItem>
        </BAIFlex>
      </Form>
    </BAIModal>
  );
};

export default ThemeJsonConfigModal;
