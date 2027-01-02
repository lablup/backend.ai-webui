/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../app-shim';
import { Form, FormInstance, FormProps } from '../form-engine';
import { useWebUINavigate } from '../hooks';
import { useProjectPath } from '../hooks/useRouteScope';
import { useShowSessionCreationError } from '../hooks/useShowSessionCreationError';
import {
  StartSessionWithDefaultValue,
  useStartSession,
} from '../hooks/useStartSession';
import { useEffectiveLoginConfig } from '../hooks/useWebUIConfig';
import CopyButton from './Chat/CopyButton';
import { PrimaryAppOption } from './ComputeSessionNodeItems/SessionActionButtons';
import { ButtonGroup } from '@lablup/ui-common/ButtonGroup';
import { Divider } from '@lablup/ui-common/Divider';
import { DropdownMenu } from '@lablup/ui-common/DropdownMenu';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIButton,
  BAIFlex,
  generateRandomString,
  useBAILogger,
  useErrorMessageResolver,
  BAITextInput,
} from 'backend.ai-ui';
import { Ellipsis, FolderInput } from 'lucide-react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

const regularizeGithubURL = (url: string) => {
  url = url.replace('/blob/', '/');
  url = url.replace('github.com', 'raw.githubusercontent.com');
  return url;
};

const notebookURLPattern = new RegExp('^(https?)://([\\w./-]{1,}).ipynb$');

const createLauncherValue = (notebookURL: string, defaultEnv: string) => {
  return {
    sessionName: `imported-notebook-${generateRandomString(5)}`,
    environments: {
      version: defaultEnv,
    },
    bootstrap_script: '#!/bin/sh\ncurl -O ' + notebookURL,
  };
};

interface ImportNotebookFormProps extends FormProps {
  initialUrl?: string;
}

const ImportNotebookForm: React.FC<ImportNotebookFormProps> = ({
  initialUrl,
  ...props
}) => {
  'use memo';
  const formRef = useRef<FormInstance<{
    url: string;
  }> | null>(null);

  const { t } = useTranslation();
  const app = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const webuiNavigate = useWebUINavigate();
  const buildProjectPath = useProjectPath();
  const loginConfig = useEffectiveLoginConfig();
  const { startSessionWithDefault, upsertSessionNotification } =
    useStartSession();
  const showSessionCreationError = useShowSessionCreationError();
  const { logger } = useBAILogger();

  const handleNotebookImport = async (url: string) => {
    const notebookURL = regularizeGithubURL(url);
    const fileName = notebookURL.split('/').pop();

    const launcherValue: StartSessionWithDefaultValue = createLauncherValue(
      notebookURL,
      loginConfig.default_import_environment,
    );

    try {
      const results = await startSessionWithDefault(launcherValue);
      if (results.fulfilled && results.fulfilled.length > 0) {
        // Handle successful result
        upsertSessionNotification(results.fulfilled, [
          {
            extraData: {
              appName: 'jupyter',
              path: `/notebooks/${encodeURIComponent(fileName ?? '')}`,
            } as PrimaryAppOption,
          },
        ]);
        webuiNavigate(buildProjectPath('session'));
      }

      if (results?.rejected && results.rejected.length > 0) {
        const error = results.rejected[0].reason;
        showSessionCreationError(error);
      }
    } catch (error) {
      app.message.error(getErrorMessage(error));
    }
  };

  return (
    <Form
      ref={formRef}
      layout="vertical"
      initialValues={{ url: initialUrl }}
      onFinish={async (values) => {
        await handleNotebookImport(values.url);
      }}
      {...props}
    >
      <Form.Item
        name="url"
        label={t('import.NotebookURL')}
        rules={[
          {
            required: true,
          },
          {
            pattern: notebookURLPattern,
            message: t('import.InvalidNotebookURL'),
          },
          {
            type: 'string',
            max: 2048,
          },
        ]}
        style={{
          flex: 1,
        }}
      >
        <BAITextInput
          aria-label={t('import.NotebookURL')}
          placeholder={t('import.NotebookURL')}
        />
      </Form.Item>
      {/* antd `Space.Compact` → `ButtonGroup` (MAPPING §4). */}
      <ButtonGroup
        label={t('import.GetAndRunNotebook')}
        style={{ width: '100%' }}
      >
        <BAIButton
          icon={<FolderInput />}
          type="primary"
          block
          action={async () => {
            formRef.current?.submit();
          }}
        >
          {t('import.GetAndRunNotebook')}
        </BAIButton>
        {/* antd `Dropdown menu={{items}}` (click trigger) → `DropdownMenu`
            (MAPPING §3.7); the trigger moves into the `button` slot. */}
        <DropdownMenu
          button={{
            label: t('import.StartWithOptions'),
            icon: <Ellipsis size="1em" />,
            isIconOnly: true,
            variant: 'primary',
          }}
          hasChevron={false}
          items={[
            {
              label: t('import.StartWithOptions'),
              onClick: () => {
                formRef.current
                  ?.validateFields()
                  .then(() => {
                    const url =
                      formRef.current?.getFieldValue('url') || initialUrl || '';
                    const notebookURL = regularizeGithubURL(url);
                    const launcherValue = createLauncherValue(
                      notebookURL,
                      loginConfig.default_import_environment,
                    );
                    const params = new URLSearchParams();
                    params.set('formValues', JSON.stringify(launcherValue));
                    params.set('step', '4');
                    webuiNavigate({
                      pathname: buildProjectPath('session/start'),
                      search: params.toString(),
                    });
                  })
                  .catch((error) => {
                    logger.error(error);
                  });
              },
            },
          ]}
        />
      </ButtonGroup>
      <BAIFlex
        direction="column"
        wrap="wrap"
        data-testid="panel-notebook-badge-code-section"
      >
        <Divider />
        {/* antd `Typography.Paragraph` → `Text as="p" display="block"`
            (MAPPING §4). */}
        <Text as="p" display="block">
          {t('import.YouCanCreateNotebookCode')}
        </Text>
        <Form.Item dependencies={[['url']]}>
          {({ getFieldValue }) => {
            const url = getFieldValue('url') || '';

            // Create the new format URL with encoded JSON data
            const importData = { url };
            const encodedData = encodeURIComponent(JSON.stringify(importData));

            let baseURL: string;
            if (globalThis.isElectron) {
              baseURL = 'https://cloud.backend.ai';
            } else {
              baseURL =
                window.location.protocol + '//' + window.location.hostname;
              if (window.location.port) {
                baseURL = baseURL + ':' + window.location.port;
              }
            }

            const badgeURL = `${baseURL}/start?type=url&data=${encodedData}`;

            const fullText = `<a href="${badgeURL}"><img src="https://www.backend.ai/assets/badge.svg" /></a>`;
            const fullTextMarkdown = `[![Run on Backend.AI](https://www.backend.ai/assets/badge.svg)](${badgeURL})`;

            const isValidURL =
              notebookURLPattern.test(url) && url.length <= 2048;
            const isButtonDisabled = !url || !isValidURL;

            return (
              <BAIFlex justify="start" gap={'sm'} wrap="wrap">
                <img
                  src="/resources/badge.svg"
                  alt="Run on Backend.AI"
                  style={{ marginTop: 5, marginBottom: 5 }}
                  width="147"
                />
                <BAIFlex gap={'sm'}>
                  <CopyButton
                    size="sm"
                    copyable={{
                      text: fullText,
                    }}
                    isDisabled={isButtonDisabled}
                  >
                    {t('import.NotebookBadgeCodeHTML')}
                  </CopyButton>
                  <CopyButton
                    size="sm"
                    copyable={{
                      text: fullTextMarkdown,
                    }}
                    isDisabled={isButtonDisabled}
                  >
                    {t('import.NotebookBadgeCodeMarkdown')}
                  </CopyButton>
                </BAIFlex>
              </BAIFlex>
            );
          }}
        </Form.Item>
      </BAIFlex>
    </Form>
  );
};

// Add display name for debugging
ImportNotebookForm.displayName = 'ImportNotebookForm';

export default ImportNotebookForm;
