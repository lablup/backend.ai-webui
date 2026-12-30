/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressAccessTokenCreateModalMutation } from '../../../__generated__/AppAddressAccessTokenCreateModalMutation.graphql';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, type FormInstance } from '../../../form-engine';
import type { IssuedAccessToken } from './AppAddressAccessTokenModal';
import type { ISODateTimeString } from '@lablup/ui-common/DateTimeInput';
import {
  BAIAlert,
  BAIDateTimeInput,
  BAIModal,
  type BAIModalProps,
  BAISelect,
  BAIText,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useMutation } from 'react-relay';

/** The server's longest life of a token. */
const MAX_DAYS = 365;
const DATE_TIME_FORMAT = 'YYYY-MM-DDTHH:mm';

interface FormValues {
  expiry: string;
  datetime?: ISODateTimeString;
}

interface AppAddressAccessTokenCreateModalProps extends Omit<
  BAIModalProps,
  'title' | 'children' | 'onOk' | 'onCancel' | 'okText' | 'confirmLoading'
> {
  ingressId: string;
  /** The app the token opens, for a reader. */
  appLabel: string;
  onRequestClose: () => void;
  onIssued: (issued: IssuedAccessToken) => void;
}

const AppAddressAccessTokenCreateModal: React.FC<
  AppAddressAccessTokenCreateModalProps
> = ({ ingressId, appLabel, onRequestClose, onIssued, ...modalProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance<FormValues>>(null);
  // Set while the date field holds typed text it refuses; the form value is the
  // previous one then.
  const isEntryRejected = useRef(false);
  const [failure, setFailure] = useState<string | null>(null);

  const [commitCreate, isCreating] =
    useMutation<AppAddressAccessTokenCreateModalMutation>(graphql`
      mutation AppAddressAccessTokenCreateModalMutation(
        $ingressId: UUID!
        $input: CreateIngressAccessTokenInput!
      ) {
        createIngressAccessToken(ingressId: $ingressId, input: $input) {
          token
          accessToken {
            fieldId
            expiresAt
          }
        }
      }
    `);

  const create = async () => {
    const values = await formRef.current?.validateFields().catch(() => null);
    if (!values) return;
    setFailure(null);
    const chosen =
      values.expiry === 'custom'
        ? dayjs(values.datetime)
        : dayjs().add(Number(values.expiry), 'day');
    // Short of the limit, so that a server clock behind this one takes it.
    const latest = dayjs().add(MAX_DAYS, 'day').subtract(5, 'minute');
    let token = '';
    commitCreate({
      variables: {
        ingressId,
        input: {
          expiresAt: (chosen.isAfter(latest) ? latest : chosen).toISOString(),
        },
      },
      // The token text must not stay in the Relay store.
      updater: (store) => {
        const payload = store.getRootField('createIngressAccessToken');
        token = String(payload?.getValue('token') ?? '');
        payload?.setValue('', 'token');
      },
      onCompleted: (res, errors) => {
        if (errors?.length) {
          setFailure(errors[0].message);
          return;
        }
        onIssued({
          token,
          expiresAt: res.createIngressAccessToken.accessToken.expiresAt,
        });
        onRequestClose();
      },
      onError: (error) => setFailure(getErrorMessage(error)),
    });
  };

  return (
    <BAIModal
      {...modalProps}
      title={t('appAddress.CreateToken')}
      okText={t('button.Create')}
      onOk={create}
      onCancel={onRequestClose}
      confirmLoading={isCreating}
    >
      {failure ? <BAIAlert type="error" showIcon title={failure} /> : null}
      <Form
        ref={formRef}
        layout="vertical"
        initialValues={{
          expiry: '90',
          datetime: dayjs().add(90, 'day').format(DATE_TIME_FORMAT),
        }}
        preserve={false}
      >
        <BAIFormItem
          label={t('appAddress.App')}
          extra={t('appAddress.TokenAppScope')}
        >
          <BAIText>{appLabel}</BAIText>
        </BAIFormItem>
        <BAIFormItem
          name="expiry"
          label={t('deployment.accessToken.Expiration')}
          extra={t('appAddress.TokenExpiryLimit')}
          required
        >
          <BAISelect
            showSearch={false}
            aria-label={t('deployment.accessToken.Expiration')}
            options={[
              ...[7, 30, 90, MAX_DAYS].map((num) => ({
                value: String(num),
                label: `${t('general.Days', { num })}, ${dayjs()
                  .add(num, 'day')
                  .format('YYYY-MM-DD')}`,
              })),
              {
                value: 'custom',
                label: t('deployment.accessToken.CustomExpiration'),
              },
            ]}
          />
        </BAIFormItem>
        <Form.Item noStyle dependencies={['expiry']}>
          {({ getFieldValue }) =>
            getFieldValue('expiry') === 'custom' ? (
              <BAIFormItem
                name="datetime"
                label={t('deployment.accessToken.CustomExpiration')}
                required
                rules={[
                  {
                    validator: (_rule, value?: string) =>
                      !isEntryRejected.current &&
                      value &&
                      dayjs(value).isAfter(dayjs()) &&
                      !dayjs(value).isAfter(dayjs().add(MAX_DAYS, 'day'))
                        ? Promise.resolve()
                        : Promise.reject(
                            new Error(t('appAddress.TokenExpiryOutOfRange')),
                          ),
                  },
                ]}
              >
                <BAIDateTimeInput
                  aria-label={t('deployment.accessToken.CustomExpiration')}
                  width="100%"
                  min={dayjs().format(DATE_TIME_FORMAT) as ISODateTimeString}
                  max={
                    dayjs()
                      .add(MAX_DAYS, 'day')
                      .format(DATE_TIME_FORMAT) as ISODateTimeString
                  }
                  onEntryErrorChange={(error) => {
                    isEntryRejected.current = !!error;
                  }}
                />
              </BAIFormItem>
            ) : null
          }
        </Form.Item>
      </Form>
    </BAIModal>
  );
};

export default AppAddressAccessTokenCreateModal;
