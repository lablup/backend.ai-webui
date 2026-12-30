/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressAccessTokenCreateModalMutation } from '../../../__generated__/AppAddressAccessTokenCreateModalMutation.graphql';
import type { AppAddressAccessTokenCreateModalMyMutation } from '../../../__generated__/AppAddressAccessTokenCreateModalMyMutation.graphql';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, type FormInstance } from '../../../form-engine';
import type { IssuedAccessToken } from './AppAddressAccessTokenModal';
import type { ISODateString } from '@lablup/ui-common/Calendar';
import type { ISOTimeString } from '@lablup/ui-common/TimeInput';
import {
  BAIAlert,
  BAIDateInput,
  BAIFlex,
  BAIModal,
  type BAIModalProps,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAISelect,
  BAISkeleton,
  BAIText,
  BAITimeInput,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import { Suspense, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useMutation } from 'react-relay';

/** The server's longest life of a token. */
const MAX_DAYS = 365;
/** Hours, as the server counts: a calendar day may have 23 or 25. */
const MAX_HOURS = MAX_DAYS * 24;
const DATE_FORMAT = 'YYYY-MM-DD';

export type AccessTokenUse = 'shared' | 'personal';

interface FormValues {
  usage: AccessTokenUse;
  expiry: string;
  date?: ISODateString;
  time?: ISOTimeString;
  /** Set by `appField`. */
  ingressId?: string;
}

/** The app the token opens: one already known, or one chosen in the form. */
type AppProps =
  | {
      ingressId: string;
      /** The app, for a reader. */
      appLabel: string;
      appField?: never;
    }
  | {
      ingressId?: never;
      appLabel?: never;
      /** The control of the choice; its value is the ingress ID. */
      appField: React.ReactElement;
    };

type AppAddressAccessTokenCreateModalProps = Omit<
  BAIModalProps,
  'title' | 'children' | 'onOk' | 'onCancel' | 'okText' | 'confirmLoading'
> &
  AppProps & {
    defaultUsage: AccessTokenUse;
    onRequestClose: () => void;
    onIssued: (issued: IssuedAccessToken, usage: AccessTokenUse) => void;
  };

const AppAddressAccessTokenCreateModal: React.FC<
  AppAddressAccessTokenCreateModalProps
> = ({
  ingressId,
  appLabel,
  appField,
  defaultUsage,
  onRequestClose,
  onIssued,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance<FormValues>>(null);
  // Set while a field holds typed text it refuses; the form value is the
  // previous one then.
  const isDateRejected = useRef(false);
  const isTimeRejected = useRef(false);
  const [failure, setFailure] = useState<string | null>(null);

  const [commitCreate, isCreatingShared] =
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

  const [commitCreateMine, isCreatingMine] =
    useMutation<AppAddressAccessTokenCreateModalMyMutation>(graphql`
      mutation AppAddressAccessTokenCreateModalMyMutation(
        $ingressId: UUID!
        $input: CreateIngressAccessTokenInput!
      ) {
        createMyIngressAccessToken(ingressId: $ingressId, input: $input) {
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
    const targetId = ingressId ?? values?.ingressId;
    if (!values || !targetId) return;
    setFailure(null);
    const chosen =
      values.expiry === 'custom'
        ? dayjs(`${values.date}T${values.time}`)
        : dayjs().add(Number(values.expiry) * 24, 'hour');
    // Short of the limit, so that a server clock behind this one takes it.
    const latest = dayjs().add(MAX_HOURS, 'hour').subtract(5, 'minute');
    const isPersonal = values.usage === 'personal';
    const commit = isPersonal ? commitCreateMine : commitCreate;
    const rootField = isPersonal
      ? 'createMyIngressAccessToken'
      : 'createIngressAccessToken';
    let token = '';
    commit({
      variables: {
        ingressId: targetId,
        input: {
          expiresAt: (chosen.isAfter(latest) ? latest : chosen).toISOString(),
        },
      },
      // The token text must not stay in the Relay store.
      updater: (store) => {
        const payload = store.getRootField(rootField);
        token = String(payload?.getValue('token') ?? '');
        payload?.setValue('', 'token');
      },
      onCompleted: (
        res: Partial<
          AppAddressAccessTokenCreateModalMutation['response'] &
            AppAddressAccessTokenCreateModalMyMutation['response']
        >,
        errors,
      ) => {
        if (errors?.length) {
          setFailure(errors[0].message);
          return;
        }
        onIssued(
          { token, expiresAt: res[rootField]?.accessToken.expiresAt },
          values.usage,
        );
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
      confirmLoading={isCreatingShared || isCreatingMine}
    >
      {failure ? <BAIAlert type="error" showIcon title={failure} /> : null}
      <Form
        ref={formRef}
        layout="vertical"
        initialValues={{
          usage: defaultUsage,
          expiry: '90',
          date: dayjs()
            .add(90 * 24, 'hour')
            .format(DATE_FORMAT),
          time: dayjs().format('HH:mm'),
        }}
        preserve={false}
      >
        <BAIErrorBoundary>
          {/* The apps are read on the first draw; nothing is sent meanwhile. */}
          <Suspense fallback={<BAISkeleton />}>
            <BAIFormItem
              name={appField ? 'ingressId' : undefined}
              label={t('appAddress.App')}
              extra={t('appAddress.TokenAppScope')}
              required={!!appField}
              rules={
                appField
                  ? [
                      {
                        required: true,
                        message: t('appAddress.SelectAppRequired'),
                      },
                    ]
                  : undefined
              }
            >
              {appField ?? <BAIText>{appLabel}</BAIText>}
            </BAIFormItem>
          </Suspense>
        </BAIErrorBoundary>
        <Form.Item noStyle dependencies={['usage']}>
          {({ getFieldValue }) => (
            <BAIFormItem
              name="usage"
              label={t('appAddress.TokenUse')}
              extra={
                getFieldValue('usage') === 'personal'
                  ? t('appAddress.TokenUsePersonalHelp')
                  : t('appAddress.TokenUseSharedHelp')
              }
            >
              <BAISegmentedControl layout="fill">
                <BAISegmentedControlItem
                  value="shared"
                  label={t('appAddress.TokenUseShared')}
                />
                <BAISegmentedControlItem
                  value="personal"
                  label={t('appAddress.TokenUsePersonal')}
                />
              </BAISegmentedControl>
            </BAIFormItem>
          )}
        </Form.Item>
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
                  .add(num * 24, 'hour')
                  .format(DATE_FORMAT)}`,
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
              // Two fields: a date-time field does not report refused time text.
              <BAIFlex gap="xs" align="start">
                <BAIFormItem
                  name="date"
                  label={t('deployment.accessToken.CustomExpiration')}
                  required
                  dependencies={['time']}
                  rules={[
                    ({ getFieldValue }) => ({
                      validator: () => {
                        const chosen = dayjs(
                          `${getFieldValue('date')}T${getFieldValue('time')}`,
                        );
                        return !isDateRejected.current &&
                          !isTimeRejected.current &&
                          getFieldValue('date') &&
                          getFieldValue('time') &&
                          chosen.isAfter(dayjs()) &&
                          !chosen.isAfter(dayjs().add(MAX_HOURS, 'hour'))
                          ? Promise.resolve()
                          : Promise.reject(
                              new Error(t('appAddress.TokenExpiryOutOfRange')),
                            );
                      },
                    }),
                  ]}
                >
                  <BAIDateInput
                    aria-label={t('deployment.accessToken.CustomExpiration')}
                    min={dayjs().format(DATE_FORMAT) as ISODateString}
                    max={
                      dayjs()
                        .add(MAX_HOURS, 'hour')
                        .format(DATE_FORMAT) as ISODateString
                    }
                    onEntryErrorChange={(error) => {
                      isDateRejected.current = !!error;
                    }}
                  />
                </BAIFormItem>
                <BAIFormItem
                  name="time"
                  label={t('appAddress.TokenExpiryTime')}
                  required
                >
                  <BAITimeInput
                    aria-label={t('appAddress.TokenExpiryTime')}
                    onEntryErrorChange={(error) => {
                      isTimeRejected.current = !!error;
                    }}
                  />
                </BAIFormItem>
              </BAIFlex>
            ) : null
          }
        </Form.Item>
      </Form>
    </BAIModal>
  );
};

export default AppAddressAccessTokenCreateModal;
