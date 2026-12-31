/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Form } from '../../form-engine';
import BAIFormItem from '../BAIFormItem';
import {
  getCustomEndpointOrigin,
  normalizeCustomEndpointURL,
  type ChatModel,
} from '../Chat/ChatModel';
import { fetchOpenAIModels, type ModelsFetchError } from '../Chat/openAIModels';
import { Banner } from '@lablup/ui-common/Banner';
import { Button } from '@lablup/ui-common/Button';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIFlex, BAITextInput } from 'backend.ai-ui';
import { useImperativeHandle, useRef, useState, type Ref } from 'react';
import { useTranslation } from 'react-i18next';

export type WebUIAssistantEndpointFormValues = {
  baseURL: string;
  apiKey?: string;
};

export interface WebUIAssistantEndpointFormHandle {
  /** Validates, probes `/models`, and resolves after `onSubmit` settles or the probe fails. */
  submit: () => Promise<void>;
}

interface WebUIAssistantEndpointFormProps {
  baseURL?: string;
  apiKey?: string;
  /** Called only after `/models` answered with at least one model. */
  onSubmit: (
    values: WebUIAssistantEndpointFormValues,
    models: ChatModel[],
  ) => Promise<void> | void;
  /** The connect modal's footer submits through this handle. */
  ref?: Ref<WebUIAssistantEndpointFormHandle>;
}

type ProbeFailure = ModelsFetchError | { kind: 'no-models' };

function suggestV1(baseURL: string) {
  const url = new URL(baseURL);
  return /\/v1$/.test(url.pathname) ? undefined : `${baseURL}/v1`;
}

/**
 * A URL and key typed in for the assistant's connect modal: probes `/models`
 * and explains a failure, laid out flush with the modal's other fields.
 */
const WebUIAssistantEndpointForm: React.FC<WebUIAssistantEndpointFormProps> = ({
  baseURL,
  apiKey,
  onSubmit,
  ref,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  // Kept on `useForm` (ADR 0040): saving moves the address, which remounts the
  // Form, and the typed values must survive a failed save.
  const [form] = Form.useForm<WebUIAssistantEndpointFormValues>();
  const [isBusy, setIsBusy] = useState(false);

  const [failure, setFailure] = useState<{
    error: ProbeFailure;
    baseURL: string;
  }>();

  // Keys filled in or sent since the field was last empty, with their server.
  const keysRef = useRef<Map<string, { origin?: string; isFilled: boolean }>>(
    new Map(
      apiKey
        ? [
            [
              apiKey,
              { origin: getCustomEndpointOrigin(baseURL), isFilled: true },
            ],
          ]
        : [],
    ),
  );
  const emptyKey = () => {
    keysRef.current.clear();
    form.setFieldsValue({ apiKey: '' });
  };
  const keyInField = () =>
    keysRef.current.get(form.getFieldValue('apiKey')?.trim() ?? '');
  // Run on a complete address only: a half-typed one names other servers.
  const clearKeyOfOtherServer = () => {
    const known = keyInField();
    const origin = getCustomEndpointOrigin(form.getFieldValue('baseURL'));
    if (known && origin && origin !== known.origin) emptyKey();
  };

  const connect = async (values: WebUIAssistantEndpointFormValues) => {
    const normalized = normalizeCustomEndpointURL(values.baseURL) ?? '';
    const key = values.apiKey?.trim() || undefined;
    setIsBusy(true);
    setFailure(undefined);
    if (key && !keysRef.current.has(key)) {
      keysRef.current.set(key, {
        origin: getCustomEndpointOrigin(normalized),
        isFilled: false,
      });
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
      await onSubmit({ baseURL: normalized, apiKey: key }, result.data);
    } finally {
      setIsBusy(false);
    }
  };

  const submit = () => {
    clearKeyOfOtherServer();
    return form.validateFields().then(connect, () => undefined);
  };
  useImperativeHandle(ref, () => ({ submit }));

  const retryWithV1 = (url: string) => {
    form.setFieldsValue({ baseURL: url });
    clearKeyOfOtherServer();
    connect({ baseURL: url, apiKey: form.getFieldValue('apiKey') });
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
    <BAIFlex direction="column" align="stretch">
      <Form
        form={form}
        layout="vertical"
        size="small"
        key={baseURL}
        initialValues={{ baseURL: baseURL ?? '', apiKey: apiKey ?? '' }}
        onValuesChange={(changed) => {
          // An emptied field holds no key; the same text typed again is a new one.
          if ('apiKey' in changed && !changed.apiKey) keysRef.current.clear();
          if ('baseURL' in changed) {
            // Its retry button would put the failed address back under a newer key.
            setFailure(undefined);
            // A filled key belongs to the saved address; a typed one stays.
            if (keyInField()?.isFilled) emptyKey();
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
          tooltip={t('chatui.customEndpoint.BaseURLHint')}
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
            onEnter={() => void submit()}
          />
        </BAIFormItem>
        <BAIFormItem
          label={t('chatui.customEndpoint.ApiKey')}
          name="apiKey"
          tooltip={t('webuiAssistant.ApiKeyHint')}
        >
          <BAITextInput
            type="password"
            aria-label={t('chatui.customEndpoint.ApiKey')}
            placeholder="sk-…"
            disabled={isBusy}
            autoComplete="off"
            onEnter={() => void submit()}
          />
        </BAIFormItem>
      </Form>
    </BAIFlex>
  );
};

export default WebUIAssistantEndpointForm;
