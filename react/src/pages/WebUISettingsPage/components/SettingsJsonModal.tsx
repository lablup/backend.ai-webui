/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../../../app-shim';
import BAICodeEditor from '../../../components/BAICodeEditor';
import ValidationIssueAlert from '../../../components/ValidationIssueAlert';
import { BAIFormItem, Form, type FormInstance } from '../../../form-engine';
import { downloadBlob } from '../../../helper/csv-util';
import type { WebUISettingDefinition } from '../../../helper/webuiSettings';
import { useTypingPauseValidation } from '../../../hooks/useTypingPauseValidation';
import { parseSettingsJson, toSettingsJson } from '../helper/settingsJson';
import { Button } from '@lablup/ui-common/Button';
import { Text } from '@lablup/ui-common/Text';
import { BAIAlert, BAIFlex, BAIModal, useBAILogger } from 'backend.ai-ui';
import { ExternalLink, Import } from 'lucide-react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

// Large enough for any real settings file, small enough to reject a wrong file early.
const MAX_FILE_SIZE = 1024 * 1024;

const FORM_NAME = 'webuiSettingsJson';
// The id Form.Item names in the editor's aria-describedby (`<field id>_help`).
const ISSUES_ID = `${FORM_NAME}_text_help`;

interface SettingsJsonFormValues {
  text: string;
}

export interface SettingsJsonModalProps {
  open: boolean;
  /** The value the page shows now for a setting (saved, else the default). */
  currentValueOf: (definition: WebUISettingDefinition) => unknown;
  /** Saves the values, one write per scope. */
  onLoad: (
    values: Array<{ definition: WebUISettingDefinition; value: unknown }>,
  ) => void;
  onCancel: () => void;
}

const SettingsJsonEditor: React.FC<Omit<SettingsJsonModalProps, 'open'>> = ({
  currentValueOf,
  onLoad,
  onCancel,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message, modal } = App.useApp();
  const { logger } = useBAILogger();
  const current = () => JSON.stringify(toSettingsJson(currentValueOf), null, 2);
  const formRef = useRef<FormInstance<SettingsJsonFormValues>>(null);
  const { afterTypingPause, validateNow, setValue, isChecking } =
    useTypingPauseValidation(formRef, 'text');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const readFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      message.error(t('webuiSettings.ImportFileTooLarge'));
      return;
    }
    try {
      // `setValue` drops the issues of the text it replaces.
      setValue(await file.text());
    } catch (error) {
      logger.error('Failed to read the settings file', error);
      message.error(t('webuiSettings.ImportFileReadError'));
    }
  };

  const apply = async () => {
    let values: SettingsJsonFormValues | undefined;
    try {
      values = await validateNow();
    } catch {
      return; // the alert above the editor shows the issues
    }
    const result = values && parseSettingsJson(values.text);
    if (!result?.ok) return;
    onLoad(result.values);
    if (result.skipped.length > 0) {
      modal.warning({
        title: t('webuiSettings.JsonUnknownSkipped'),
        content: (
          <BAIFlex
            direction="column"
            align="stretch"
            data-testid="webui-settings-json-skipped"
          >
            {result.skipped.map((path) => (
              <Text key={path}>{path}</Text>
            ))}
          </BAIFlex>
        ),
      });
    }
  };

  return (
    <BAIModal
      open
      title={t('webuiSettings.JsonConfig')}
      width={800}
      onCancel={onCancel}
      okText={t('button.Apply')}
      onOk={apply}
      footer={(_originNode, { OkBtn, CancelBtn }) => (
        <BAIFlex direction="row" justify="between" gap="xs">
          <BAIFlex gap="sm">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                void readFile(file);
              }}
            />
            <Button
              data-testid="webui-settings-json-import"
              icon={<Import size="1em" />}
              label={t('webuiSettings.ImportJson')}
              isDisabled={isChecking}
              onClick={() => fileInputRef.current?.click()}
            />
            <Button
              data-testid="webui-settings-json-export"
              icon={<ExternalLink size="1em" />}
              label={t('webuiSettings.ExportJson')}
              onClick={() =>
                downloadBlob(
                  new Blob([current()], { type: 'application/json' }),
                  'webui-settings.json',
                )
              }
            />
          </BAIFlex>
          <BAIFlex gap="sm">
            <CancelBtn />
            <OkBtn />
          </BAIFlex>
        </BAIFlex>
      )}
    >
      <Form
        ref={formRef}
        name={FORM_NAME}
        component={false}
        initialValues={{ text: current() }}
      >
        <BAIFlex direction="column" align="stretch" gap="md">
          <BAIAlert
            type="info"
            showIcon
            title={t('webuiSettings.JsonConfigDesc')}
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
                  const result = parseSettingsJson(text);
                  if (result.ok) return;
                  return Promise.reject(
                    <ValidationIssueAlert
                      id={ISSUES_ID}
                      data-testid="webui-settings-json-issues"
                      title={
                        'error' in result
                          ? t('general.NotValidJson')
                          : undefined
                      }
                      issues={
                        'error' in result
                          ? [{ message: result.error }]
                          : result.issues.map(({ path, reason }) => ({
                              message:
                                reason === 'unknown'
                                  ? t('webuiSettings.JsonIssueUnknown', {
                                      key: path,
                                    })
                                  : reason === 'notInteger'
                                    ? t('webuiSettings.JsonIssueNotInteger', {
                                        key: path,
                                      })
                                    : t('webuiSettings.JsonIssueInvalid', {
                                        key: path,
                                      }),
                            }))
                      }
                    />,
                  );
                }),
              },
            ]}
          >
            <BAICodeEditor
              label={t('webuiSettings.JsonConfig')}
              language="json"
              editable
              isLocked={isChecking}
              height={400}
            />
          </BAIFormItem>
        </BAIFlex>
      </Form>
    </BAIModal>
  );
};

/**
 * The System Settings as JSON: the values the page shows (saved, else the
 * default), editable, importable from a file and exportable as one.
 */
const SettingsJsonModal: React.FC<SettingsJsonModalProps> = ({
  open,
  ...props
}) => {
  'use memo';
  // Mounted per opening, so the editor starts from the page's values each time.
  return open ? <SettingsJsonEditor {...props} /> : null;
};

export default SettingsJsonModal;
