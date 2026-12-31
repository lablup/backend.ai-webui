/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressSettingModalMutation } from '../../../__generated__/AppAddressSettingModalMutation.graphql';
import type { AppAddressSettingModal_frontend$key } from '../../../__generated__/AppAddressSettingModal_frontend.graphql';
import type { AppAddressSettingModal_group$key } from '../../../__generated__/AppAddressSettingModal_group.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, type FormInstance } from '../../../form-engine';
import { formatPorts } from '../../AdminIngressGatewayGroupListPage/helper/ingressGatewayGroupRules';
import { addressUrl, SUBDOMAIN_PATTERN } from '../helper/address';
import { HTTPS_DEFAULT_PORT } from '../helper/ports';
import {
  BAIAlert,
  BAIModal,
  type BAIModalProps,
  BAINumberInput,
  BAIText,
  BAITextInput,
  buildUpdateInput,
  getInputValidationErrors,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import { compact, uniq } from 'lodash-es';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

interface FormValues {
  subdomain: string;
  port: number;
}

interface AppAddressSettingModalProps extends Omit<
  BAIModalProps,
  'title' | 'children' | 'onOk' | 'onCancel' | 'okText' | 'confirmLoading'
> {
  frontendFrgmt: AppAddressSettingModal_frontend$key;
  /** `null` or `undefined` when the group cannot be read. */
  ingressGatewayGroupFrgmt?: AppAddressSettingModal_group$key | null;
  onRequestClose: (success: boolean) => void;
}

const AppAddressSettingModal: React.FC<AppAddressSettingModalProps> = ({
  frontendFrgmt,
  ingressGatewayGroupFrgmt,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance<FormValues>>(null);

  const frontend = useFragment(
    graphql`
      fragment AppAddressSettingModal_frontend on IngressFrontend {
        fieldId
        subdomain
        port
        url
        ingressGatewayGroupId
        ingressGatewayGroupPurpose
        previousAddress {
          ingressGatewayGroupId
          ingressGatewayGroupPurpose
          subdomain
          port
        }
      }
    `,
    frontendFrgmt,
  );
  const group = useFragment(
    graphql`
      fragment AppAddressSettingModal_group on IngressGatewayGroup {
        wildcardDomain
        httpsPorts
      }
    `,
    ingressGatewayGroupFrgmt,
  );

  const [commitUpdate, isUpdating] =
    useMutation<AppAddressSettingModalMutation>(graphql`
      mutation AppAddressSettingModalMutation(
        $id: UUID!
        $input: UpdateIngressFrontendInput!
      ) {
        updateIngressFrontend(id: $id, input: $input) {
          fieldId
          subdomain
          port
          url
          state
        }
      }
    `);

  const wildcardDomain = group?.wildcardDomain;
  const initialValues: FormValues = {
    subdomain: frontend.subdomain,
    port: frontend.port,
  };

  // A name or a port in use goes to its field.
  const showErrors = (errors: unknown, text: string) => {
    const fields = getInputValidationErrors(errors).flatMap(
      ({ field, rule }) =>
        rule === 'in_use' && (field === 'subdomain' || field === 'port')
          ? [
              {
                name: field as keyof FormValues,
                errors: [
                  field === 'subdomain'
                    ? t('appAddress.NameInUse')
                    : t('appAddress.PortInUse'),
                ],
              },
            ]
          : [],
    );
    if (fields.length) {
      formRef.current?.setFields(fields);
      return;
    }
    message.error(text);
  };

  const save = async () => {
    const values = await formRef.current?.validateFields().catch(() => null);
    if (!values) return;
    const input = buildUpdateInput(initialValues, values);
    if (Object.keys(input).length === 0) {
      onRequestClose(false);
      return;
    }
    commitUpdate({
      variables: { id: frontend.fieldId, input },
      onCompleted: (_res, errors) => {
        if (errors?.length) {
          showErrors(errors, errors[0].message);
          return;
        }
        message.success(t('appAddress.Updated'));
        onRequestClose(true);
      },
      onError: (error) => showErrors(error, getErrorMessage(error)),
    });
  };

  return (
    <BAIModal
      {...modalProps}
      title={t('appAddress.EditAddress')}
      okText={t('button.Save')}
      onOk={save}
      onCancel={() => onRequestClose(false)}
      confirmLoading={isUpdating}
    >
      <Form
        ref={formRef}
        layout="vertical"
        initialValues={initialValues}
        preserve={false}
      >
        {frontend.url ? (
          <Form.Item noStyle dependencies={['subdomain', 'port']}>
            {({ getFieldValue }) => {
              const { previousAddress } = frontend;
              // The server drops the replacement on a move back to the open one.
              const isMoveBack =
                !!previousAddress &&
                frontend.ingressGatewayGroupId ===
                  previousAddress.ingressGatewayGroupId &&
                getFieldValue('subdomain') === previousAddress.subdomain &&
                getFieldValue('port') === previousAddress.port;
              return (
                <BAIAlert
                  type="info"
                  showIcon
                  title={
                    isMoveBack
                      ? t('appAddress.MoveBackNotice')
                      : t('appAddress.PreviousAddressNotice')
                  }
                  description={
                    compact([
                      frontend.ingressGatewayGroupPurpose === 'AUTHENTICATED' &&
                        t('appAddress.TokensKept'),
                      // A public address still open, ahead of an authenticated one.
                      previousAddress?.ingressGatewayGroupPurpose ===
                        'PUBLIC' &&
                        frontend.ingressGatewayGroupPurpose ===
                          'AUTHENTICATED' &&
                        t('appAddress.SignInNeededAfterMove'),
                    ]).join(' ') || undefined
                  }
                />
              );
            }}
          </Form.Item>
        ) : null}
        <BAIFormItem
          name="subdomain"
          label={t('appAddress.AddressName')}
          required
          rules={[
            { required: true, message: t('data.explorer.ValueRequired') },
            {
              pattern: SUBDOMAIN_PATTERN,
              message: t('appAddress.NameInvalid'),
            },
          ]}
        >
          <BAITextInput aria-label={t('appAddress.AddressName')} />
        </BAIFormItem>
        <BAIFormItem
          name="port"
          label={t('appAddress.Port')}
          required
          extra={
            group
              ? t('appAddress.PortHelp', {
                  ports: formatPorts(
                    uniq([HTTPS_DEFAULT_PORT, ...group.httpsPorts]),
                  ),
                })
              : undefined
          }
          rules={[
            { required: true, message: t('data.explorer.ValueRequired') },
          ]}
        >
          <BAINumberInput
            aria-label={t('appAddress.Port')}
            min={1}
            max={65535}
            isIntegerOnly
          />
        </BAIFormItem>
        {wildcardDomain ? (
          <Form.Item noStyle dependencies={['subdomain', 'port']}>
            {({ getFieldValue }) => {
              const subdomain = getFieldValue('subdomain');
              const port = getFieldValue('port');
              if (!SUBDOMAIN_PATTERN.test(subdomain ?? '')) return null;
              return (
                <BAIText type="secondary">
                  {addressUrl(subdomain, wildcardDomain, port)}
                </BAIText>
              );
            }}
          </Form.Item>
        ) : null}
      </Form>
    </BAIModal>
  );
};

export default AppAddressSettingModal;
