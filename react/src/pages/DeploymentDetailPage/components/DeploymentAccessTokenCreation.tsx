/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DeploymentAccessTokenCreationMutation } from '../../../__generated__/DeploymentAccessTokenCreationMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form } from '../../../form-engine';
import type { ISODateTimeString } from '@lablup/ui-common/DateTimeInput';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIDateTimeInput,
  BAIFlex,
  BAIModal,
  type BAIModalProps,
  BAISelect,
  BAIText,
  BAIUnmountAfterClose,
  useBAILogger,
  useErrorMessageResolver,
  useMutationWithPromise,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql } from 'react-relay';

interface DeploymentAccessTokenCreationProps {
  deploymentId: string;
  open: boolean;
  onRequestClose: () => void;
  onCreated: () => void;
}

/**
 * The create-access-token modal, its mutation and the one-time token window.
 * The token is kept in this state only.
 */
const DeploymentAccessTokenCreation: React.FC<
  DeploymentAccessTokenCreationProps
> = ({ deploymentId, open, onRequestClose, onCreated }) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  // After successful creation, show the plaintext token once in a modal.
  const [createdToken, setCreatedToken] = useState<{
    token: string;
    expiresAt: string | null;
  } | null>(null);

  const commitCreateMutation =
    useMutationWithPromise<DeploymentAccessTokenCreationMutation>(graphql`
      mutation DeploymentAccessTokenCreationMutation(
        $deploymentId: UUID!
        $input: CreateDeploymentAccessTokenInput!
      ) {
        createDeploymentAccessToken(
          deploymentId: $deploymentId
          input: $input
        ) {
          token
          accessToken {
            id
            fieldId
            createdAt
            expiresAt
          }
        }
      }
    `);

  return (
    <>
      <BAIUnmountAfterClose>
        <CreateAccessTokenModal
          open={open}
          confirmLoading={false}
          onRequestClose={(result) => {
            onRequestClose();
            if (result) {
              // Kick off the mutation after the modal closes to avoid
              // overlapping dialogs.
              commitCreateMutation({
                deploymentId,
                // A null `expiresAt` creates a token with no expiry.
                input: { expiresAt: result.expiresAt },
              })
                .then((response) => {
                  const created = response.createDeploymentAccessToken;
                  setCreatedToken({
                    token: created.token,
                    expiresAt: created.accessToken.expiresAt ?? null,
                  });
                  message.success({
                    key: 'access-token-created',
                    content: t('deployment.accessToken.Created'),
                  });
                  onCreated();
                })
                .catch((error) => {
                  const errors = Array.isArray(error) ? error : [error];
                  for (const err of errors) {
                    message.error(
                      getErrorMessage(err, t('dialog.ErrorOccurred')),
                    );
                  }
                  logger.error(error);
                });
            }
          }}
        />
      </BAIUnmountAfterClose>

      <BAIUnmountAfterClose>
        <BAIModal
          open={createdToken !== null}
          title={t('deployment.accessToken.Token')}
          onCancel={() => setCreatedToken(null)}
          footer={null}
          width={520}
        >
          <BAIFlex direction="column" align="stretch" gap="sm">
            <Text>{t('deployment.accessToken.Created')}</Text>
            {/* `ellipsis` stays a bare boolean on purpose — a truncate tooltip
                would put the secret behind a hover. Copy is the way. FR-3698. */}
            {createdToken ? (
              <BAIText
                copyable={{ text: createdToken.token }}
                ellipsis
                code
                className="ph-no-capture"
              >
                {createdToken.token}
              </BAIText>
            ) : null}
            {createdToken?.expiresAt ? (
              <Text color="secondary">
                {`${t('deployment.accessToken.Expiration')}: ${dayjs(
                  createdToken.expiresAt,
                ).format('ll LT')}`}
              </Text>
            ) : (
              <Text color="secondary">
                {t('deployment.accessToken.NoExpiration')}
              </Text>
            )}
          </BAIFlex>
        </BAIModal>
      </BAIUnmountAfterClose>
    </>
  );
};

// ---------------------------------------------------------------------------
// Create Access Token modal — presets (7/30/90 days, custom, no expiration).
// ---------------------------------------------------------------------------

// PILOT-DECISION: antd Select carried number values (7 | 30 | 90) directly;
// Astryx Selector option values are strings, so the day presets become string
// literals and are converted with `Number()` at the submit boundary. The
// public `onRequestClose({ expiresAt })` contract is unchanged.
type ExpiryOption = '7' | '30' | '90' | 'custom' | 'none';

interface CreateAccessTokenFormValues {
  expiryOption: ExpiryOption;
  datetime: dayjs.Dayjs;
}

/**
 * Inline value adapter between the antd form (which stores `datetime` as a
 * dayjs instance — the submit boundary calls `.toISOString()`) and Astryx
 * `DateTimeInput`, which speaks ISO strings. Conversion happens here so the
 * form values keep their existing shape.
 *
 * PILOT-DECISION: antd DatePicker's explicit `format="YYYY-MM-DD HH:mm:ss"`
 * display format is dropped — DateTimeInput renders its own locale-aware
 * date + time fields; `hasSeconds` keeps second precision.
 */
const DayjsDateTimeInput: React.FC<{
  value?: dayjs.Dayjs;
  onChange?: (value: dayjs.Dayjs | undefined) => void;
  label: string;
}> = ({ value, onChange, label }) => {
  'use memo';
  return (
    <BAIDateTimeInput
      aria-label={label}
      hasSeconds
      width="100%"
      value={
        value?.isValid()
          ? (value.format('YYYY-MM-DDTHH:mm:ss') as ISODateTimeString)
          : undefined
      }
      onChange={(iso) => onChange?.(iso ? dayjs(iso) : undefined)}
    />
  );
};

interface CreateAccessTokenModalProps extends Pick<
  BAIModalProps,
  'afterOpenChange' | 'afterClose'
> {
  open: boolean;
  confirmLoading?: boolean;
  onRequestClose: (result?: { expiresAt: string | null }) => void;
}

const CreateAccessTokenModal: React.FC<CreateAccessTokenModalProps> = ({
  open,
  confirmLoading,
  onRequestClose,
  afterOpenChange,
  afterClose,
}) => {
  'use memo';
  const { t } = useTranslation();
  const [form] = Form.useForm<CreateAccessTokenFormValues>();

  // Form.useWatch re-renders this component when expiryOption changes,
  // replacing the Form.Item dependencies render-prop pattern which only
  // triggers re-validation (not re-render) when a dependency changes.
  const expiryOption = Form.useWatch<ExpiryOption>('expiryOption', form) ?? '7';

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        let expiresAt: string | null;
        if (values.expiryOption === 'none') {
          expiresAt = null;
        } else if (values.expiryOption === 'custom') {
          expiresAt = values.datetime.toISOString();
        } else {
          expiresAt = dayjs()
            .add(Number(values.expiryOption), 'day')
            .toISOString();
        }
        onRequestClose({ expiresAt });
      })
      .catch(() => {
        // validation failures surface inline; do nothing.
      });
  };

  const options: Array<{ value: ExpiryOption; label: string }> = [
    {
      value: '7',
      label: t('general.Days', { num: 7, defaultValue: '7 days' }),
    },
    {
      value: '30',
      label: t('general.Days', { num: 30, defaultValue: '30 days' }),
    },
    {
      value: '90',
      label: t('general.Days', { num: 90, defaultValue: '90 days' }),
    },
    {
      value: 'custom',
      label: t('deployment.accessToken.CustomExpiration'),
    },
    {
      value: 'none',
      label: t('deployment.accessToken.NoExpiration'),
    },
  ];

  return (
    <BAIModal
      open={open}
      centered
      width={420}
      title={t('deployment.accessToken.Create')}
      okText={t('deployment.accessToken.Create')}
      confirmLoading={confirmLoading}
      onOk={handleOk}
      onCancel={() => onRequestClose()}
      afterOpenChange={afterOpenChange}
      afterClose={afterClose}
    >
      <Form<CreateAccessTokenFormValues>
        form={form}
        layout="vertical"
        initialValues={{
          expiryOption: '7' as ExpiryOption,
          datetime: dayjs().add(7, 'day'),
        }}
        validateTrigger={['onChange', 'onBlur']}
      >
        <BAIFormItem
          name="expiryOption"
          label={t('deployment.accessToken.Expiration')}
          rules={[{ required: true }]}
        >
          <BAISelect
            showSearch={false}
            aria-label={t('deployment.accessToken.Expiration')}
            style={{ width: 200 }}
            options={options}
            onChange={(value) => {
              const days = Number(value);
              if (!Number.isNaN(days)) {
                form.setFieldValue('datetime', dayjs().add(days, 'day'));
              }
            }}
          />
        </BAIFormItem>
        {expiryOption === 'custom' && (
          <BAIFormItem
            name="datetime"
            label={t('deployment.accessToken.CustomExpiration')}
            rules={[
              {
                type: 'object' as const,
                required: true,
              },
              () => ({
                validator(_rule, value) {
                  if (value && dayjs(value).isAfter(dayjs())) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error(t('dialog.ErrorOccurred')));
                },
              }),
            ]}
          >
            <DayjsDateTimeInput
              label={t('deployment.accessToken.CustomExpiration')}
            />
          </BAIFormItem>
        )}
      </Form>
    </BAIModal>
  );
};

export default DeploymentAccessTokenCreation;
