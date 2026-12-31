/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import BAIFormItem from '../../../../components/BAIFormItem';
import {
  normalizeCustomEndpointURL,
  type ChatModel,
} from '../../../../components/Chat/ChatModel';
import {
  fetchOpenAIModels,
  type ModelsFetchError,
} from '../../../../components/Chat/openAIModels';
import { Form, type FormInstance } from '../../../../form-engine';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIFlex, BAITextInput } from 'backend.ai-ui';
import { LinkIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

type CustomEndpointFormValues = {
  baseURL: string;
  apiKey?: string;
};

interface CustomEndpointFormProps {
  baseURL?: string;
  apiKey?: string;
  /** The URL came back from history but its key did not (see `customEndpointKeyStore`). */
  isApiKeyMissing?: boolean;
  /** Why the restored endpoint's `/models` call failed, shown before any retry. */
  initialFailure?: ModelsFetchError;
  loading?: boolean;
  /** Called only after `/models` answered with at least one model. */
  onSubmit: (values: CustomEndpointFormValues, models: ChatModel[]) => void;
  onCancel?: () => void;
}

type ProbeFailure = ModelsFetchError | { kind: 'no-models' };

function getOrigin(baseURL?: string) {
  const normalized = normalizeCustomEndpointURL(baseURL ?? '');
  return normalized && new URL(normalized).origin;
}

function suggestV1(baseURL: string) {
  const url = new URL(baseURL);
  return /\/v1$/.test(url.pathname) ? undefined : `${baseURL}/v1`;
}

const CustomEndpointForm: React.FC<CustomEndpointFormProps> = ({
  baseURL,
  apiKey,
  isApiKeyMissing,
  initialFailure,
  loading,
  onSubmit,
  onCancel,
}) => {
  const { t } = useTranslation();
  const { token } = useTheme();
  const formRef = useRef<FormInstance<CustomEndpointFormValues>>(null);
  const [isProbing, setIsProbing] = useState(false);
  const [failure, setFailure] = useState<
    { error: ProbeFailure; baseURL: string } | undefined
  >(initialFailure && baseURL ? { error: initialFailure, baseURL } : undefined);

  const isBusy = !!loading || isProbing;
  // The server that the key in the field was typed for or sent to.
  const keyOriginRef = useRef(apiKey ? getOrigin(baseURL) : undefined);

  // Run when the address is complete: a half-typed one names other servers.
  const clearKeyOfOtherServer = () => {
    const form = formRef.current;
    const origin = getOrigin(form?.getFieldValue('baseURL'));
    if (!form || !origin) return;
    if (keyOriginRef.current && origin !== keyOriginRef.current) {
      keyOriginRef.current = undefined;
      form.setFieldsValue({ apiKey: '' });
    } else if (form.getFieldValue('apiKey')) {
      keyOriginRef.current = origin;
    }
  };

  const handleValuesChange = (changed: Partial<CustomEndpointFormValues>) => {
    if ('baseURL' in changed) setFailure(undefined);
    if ('apiKey' in changed) {
      keyOriginRef.current = changed.apiKey
        ? getOrigin(formRef.current?.getFieldValue('baseURL'))
        : undefined;
    }
  };

  const connect = async (values: CustomEndpointFormValues) => {
    const normalized = normalizeCustomEndpointURL(values.baseURL) ?? '';
    const key = values.apiKey?.trim() || undefined;
    setIsProbing(true);
    setFailure(undefined);
    try {
      const result = await fetchOpenAIModels(normalized, key);
      if (result.error) {
        setFailure({ error: result.error, baseURL: normalized });
        return;
      }
      if (result.data.length === 0) {
        setFailure({ error: { kind: 'no-models' }, baseURL: normalized });
        return;
      }
      onSubmit({ baseURL: normalized, apiKey: key }, result.data);
    } finally {
      setIsProbing(false);
    }
  };

  const submit = () => {
    clearKeyOfOtherServer();
    formRef.current?.validateFields().then(connect);
  };

  const retryWithV1 = (url: string) => {
    formRef.current?.setFieldsValue({ baseURL: url });
    connect({
      baseURL: url,
      apiKey: formRef.current?.getFieldValue('apiKey'),
    });
  };

  const describeFailure = ({
    error,
    baseURL: failedURL,
  }: NonNullable<typeof failure>): {
    title: string;
    description?: string;
    retryURL?: string;
  } => {
    switch (error.kind) {
      case 'http':
        if (error.status === 401 || error.status === 403) {
          return {
            title: t('chatui.customEndpoint.error.Unauthorized'),
            description: t('chatui.customEndpoint.error.UnauthorizedHint'),
          };
        }
        if (error.status === 404) {
          const retryURL = suggestV1(failedURL);
          return {
            title: t('chatui.customEndpoint.error.NotFound'),
            description: retryURL
              ? t('chatui.customEndpoint.error.NotFoundSuggestV1', {
                  url: retryURL,
                })
              : t('chatui.customEndpoint.error.NotFoundHint'),
            retryURL,
          };
        }
        if (error.status >= 500) {
          return {
            title: t('chatui.customEndpoint.error.ServerError', {
              status: error.status,
            }),
          };
        }
        return {
          title: t('chatui.customEndpoint.error.Http', {
            status: error.status,
          }),
        };
      case 'timeout':
        return { title: t('chatui.customEndpoint.error.Timeout') };
      case 'network':
        return {
          title: t('chatui.customEndpoint.error.Network'),
          description: t('chatui.customEndpoint.error.NetworkHint'),
        };
      case 'invalid-response':
        return {
          title: t('chatui.customEndpoint.error.InvalidResponse'),
          description: t('chatui.customEndpoint.error.NotFoundHint'),
        };
      case 'no-models':
        return { title: t('chatui.customEndpoint.error.NoModels') };
    }
  };

  const failureView = failure ? describeFailure(failure) : undefined;

  return (
    <BAIFlex
      direction="column"
      align="stretch"
      style={{
        padding: token('--spacing-4'),
        paddingInline: token('--spacing-4'),
        backgroundColor: token('--color-background-surface'),
        borderBottom: `1px solid ${token('--color-border')}`,
      }}
    >
      <Form
        ref={formRef}
        layout="vertical"
        size="small"
        key={baseURL}
        initialValues={{ baseURL: baseURL ?? '', apiKey: apiKey ?? '' }}
        onValuesChange={handleValuesChange}
      >
        {failureView ? (
          <Banner
            role="alert"
            status="error"
            title={failureView.title}
            description={failureView.description}
            endContent={
              failureView.retryURL ? (
                <Button
                  variant="secondary"
                  size="sm"
                  isDisabled={isBusy}
                  label={t('chatui.customEndpoint.error.RetryWithV1')}
                  onClick={() => retryWithV1(failureView.retryURL ?? '')}
                />
              ) : undefined
            }
            style={{ marginBottom: token('--spacing-4') }}
          />
        ) : isApiKeyMissing ? (
          <Banner
            role="alert"
            status="warning"
            title={t('chatui.customEndpoint.ApiKeyMissing')}
            style={{ marginBottom: token('--spacing-4') }}
          />
        ) : null}
        <BAIFormItem
          label={t('chatui.customEndpoint.BaseURL')}
          name="baseURL"
          rules={[
            {
              required: true,
              message: t('chatui.customEndpoint.BaseURLRequired'),
            },
            {
              validator: (_, value: string) =>
                !value || normalizeCustomEndpointURL(value)
                  ? Promise.resolve()
                  : Promise.reject(
                      new Error(t('chatui.customEndpoint.InvalidBaseURL')),
                    ),
            },
          ]}
          extra={t('chatui.customEndpoint.BaseURLHint')}
        >
          <BAITextInput
            aria-label={t('chatui.customEndpoint.BaseURL')}
            placeholder="https://api.example.com/v1"
            disabled={isBusy}
            hasAutoFocus={!baseURL}
            onBlur={clearKeyOfOtherServer}
            onEnter={submit}
          />
        </BAIFormItem>
        <BAIFormItem
          label={t('chatui.customEndpoint.ApiKey')}
          name="apiKey"
          extra={t('chatui.customEndpoint.ApiKeyHint')}
        >
          <BAITextInput
            type="password"
            aria-label={t('chatui.customEndpoint.ApiKey')}
            placeholder="sk-…"
            disabled={isBusy}
            autoComplete="off"
            hasAutoFocus={!!baseURL && isApiKeyMissing}
            onEnter={submit}
          />
        </BAIFormItem>
        <BAIFlex direction="row" gap="xs">
          <Button
            variant="primary"
            icon={<LinkIcon size="1em" />}
            isLoading={isBusy}
            label={t('chatui.customEndpoint.Connect')}
            onClick={submit}
          />
          {onCancel ? (
            <Button
              variant="secondary"
              isDisabled={isBusy}
              label={t('button.Cancel')}
              onClick={onCancel}
            />
          ) : null}
        </BAIFlex>
      </Form>
    </BAIFlex>
  );
};

export default CustomEndpointForm;
