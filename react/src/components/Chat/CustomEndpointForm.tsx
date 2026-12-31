/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Form, type FormInstance } from '../../form-engine';
import BAIFormItem from '../BAIFormItem';
import {
  getCustomEndpointOrigin,
  normalizeCustomEndpointURL,
  type ChatModel,
} from './ChatModel';
import { fetchOpenAIModels, type ModelsFetchError } from './openAIModels';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIFlex, BAITextInput } from 'backend.ai-ui';
import { LinkIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export type CustomEndpointFormValues = {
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
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const formRef = useRef<FormInstance<CustomEndpointFormValues>>(null);
  const [isProbing, setIsProbing] = useState(false);
  const [failure, setFailure] = useState<
    { error: ProbeFailure; baseURL: string } | undefined
  >(initialFailure && baseURL ? { error: initialFailure, baseURL } : undefined);

  const isBusy = !!loading || isProbing;

  // The key last filled in or sent, and the server it belongs to.
  const sentKeyRef = useRef(
    apiKey
      ? { key: apiKey, origin: getCustomEndpointOrigin(baseURL) }
      : undefined,
  );
  // Run on a complete address only: a half-typed one names other servers.
  const clearKeyOfOtherServer = () => {
    const sent = sentKeyRef.current;
    const origin = getCustomEndpointOrigin(
      formRef.current?.getFieldValue('baseURL'),
    );
    if (
      sent &&
      origin &&
      origin !== sent.origin &&
      formRef.current?.getFieldValue('apiKey')?.trim() === sent.key
    ) {
      sentKeyRef.current = undefined;
      formRef.current?.setFieldsValue({ apiKey: '' });
    }
  };

  const connect = async (values: CustomEndpointFormValues) => {
    const normalized = normalizeCustomEndpointURL(values.baseURL) ?? '';
    const key = values.apiKey?.trim() || undefined;
    setIsProbing(true);
    setFailure(undefined);
    if (key) {
      sentKeyRef.current = {
        key,
        origin: getCustomEndpointOrigin(normalized),
      };
    }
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
    clearKeyOfOtherServer();
    connect({ baseURL: url, apiKey: formRef.current?.getFieldValue('apiKey') });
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
        onValuesChange={(changed) => {
          // An emptied field holds no key; the same text typed again is a new one.
          if ('apiKey' in changed && !changed.apiKey) {
            sentKeyRef.current = undefined;
          }
          // Its retry button would put the failed address back under a newer key.
          if ('baseURL' in changed) setFailure(undefined);
          // The filled key belongs to the saved address; a typed one stays.
          if (
            'baseURL' in changed &&
            !formRef.current?.isFieldTouched('apiKey')
          ) {
            sentKeyRef.current = undefined;
            formRef.current?.setFieldsValue({ apiKey: '' });
          }
        }}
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
            onBlur={(event) => {
              // Switching windows blurs the input too, but it stays the active element.
              if (event.target !== document.activeElement) {
                clearKeyOfOtherServer();
              }
            }}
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
