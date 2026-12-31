/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  CreateIngressGatewayGroupInput,
  IngressGatewayGroupSettingModalCreateMutation,
} from '../../../__generated__/IngressGatewayGroupSettingModalCreateMutation.graphql';
import type { IngressGatewayGroupSettingModalFragment$key } from '../../../__generated__/IngressGatewayGroupSettingModalFragment.graphql';
import type {
  IngressGatewayGroupSettingModalUpdateMutation,
  UpdateIngressGatewayGroupInput,
} from '../../../__generated__/IngressGatewayGroupSettingModalUpdateMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, type FormInstance } from '../../../form-engine';
import { formatPorts } from '../../../helper/ingressAddress';
import {
  checkClientIps,
  checkPortPool,
  isValidDomain,
  MAX_NAME_LENGTH,
  normalizeDomain,
  parseClientIps,
  parsePorts,
} from '../helper/ingressGatewayGroupRules';
import { Banner } from '@lablup/ui-common/Banner';
import {
  BAIModal,
  type BAIModalProps,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAISwitch,
  BAITextInput,
  buildUpdateInput,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

interface FormValues {
  name: string;
  purpose: 'AUTHENTICATED' | 'PUBLIC';
  network: 'EXTERNAL' | 'INTERNAL';
  domain: string;
  httpsPorts: string;
  tcpPorts: string;
  allowedClientIps: string;
  isDefault: boolean;
}

type ServerError = {
  message?: string;
  extensions?: { code?: string };
};

const toInput = (values: FormValues) => ({
  name: values.name,
  network: values.network,
  wildcardDomain: normalizeDomain(values.domain) || null,
  httpsPorts: parsePorts(values.httpsPorts) ?? [],
  tcpPorts: parsePorts(values.tcpPorts) ?? [],
  allowedClientIps: parseClientIps(values.allowedClientIps),
  isDefault: values.isDefault,
});

interface IngressGatewayGroupSettingModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel'
> {
  /** The group to edit; `null` creates one. */
  ingressGatewayGroupFrgmt?: IngressGatewayGroupSettingModalFragment$key | null;
  onRequestClose: (success: boolean) => void;
}

const IngressGatewayGroupSettingModal: React.FC<
  IngressGatewayGroupSettingModalProps
> = ({ ingressGatewayGroupFrgmt = null, onRequestClose, ...modalProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance<FormValues>>(null);

  const group = useFragment(
    graphql`
      fragment IngressGatewayGroupSettingModalFragment on IngressGatewayGroup {
        entityId
        name
        purpose
        network
        wildcardDomain
        httpsPorts
        tcpPorts
        allowedClientIps
        isDefault
        # The addresses a changed domain moves: all but the releasing ones.
        domainFrontends: ingressFrontends(
          filter: { state: { notEquals: RELEASING } }
        ) {
          totalCount
        }
      }
    `,
    ingressGatewayGroupFrgmt,
  );

  const [commitCreate, isCreating] =
    useMutation<IngressGatewayGroupSettingModalCreateMutation>(graphql`
      mutation IngressGatewayGroupSettingModalCreateMutation(
        $input: CreateIngressGatewayGroupInput!
      ) {
        adminCreateIngressGatewayGroup(input: $input) {
          id
        }
      }
    `);

  const [commitUpdate, isUpdating] =
    useMutation<IngressGatewayGroupSettingModalUpdateMutation>(graphql`
      mutation IngressGatewayGroupSettingModalUpdateMutation(
        $id: UUID!
        $input: UpdateIngressGatewayGroupInput!
      ) {
        updateIngressGatewayGroup(id: $id, input: $input) {
          id
          ...IngressGatewayGroupSettingModalFragment
        }
      }
    `);

  const initialValues: Partial<FormValues> = group
    ? {
        name: group.name,
        purpose: group.purpose as FormValues['purpose'],
        network: group.network as FormValues['network'],
        domain: group.wildcardDomain ? `*.${group.wildcardDomain}` : '',
        httpsPorts: formatPorts(group.httpsPorts),
        tcpPorts: formatPorts(group.tcpPorts),
        allowedClientIps: group.allowedClientIps.join(', '),
        isDefault: group.isDefault,
      }
    : {
        purpose: 'AUTHENTICATED',
        network: 'EXTERNAL',
        isDefault: false,
      };

  // A conflict goes to its field when the server's error tells which one it is.
  const showErrors = (
    errors: ReadonlyArray<ServerError>,
    input: CreateIngressGatewayGroupInput | UpdateIngressGatewayGroupInput,
  ) => {
    const [error] = errors;
    const text = error?.message ?? '';
    if (error?.extensions?.code?.endsWith('_conflict')) {
      const fields: Array<{ name: keyof FormValues; errors: string[] }> = [];
      if (/allowed client IPs/.test(text)) {
        fields.push({ name: 'allowedClientIps', errors: [text] });
      } else if (/a port the update removes/.test(text)) {
        if (input.httpsPorts) {
          fields.push({ name: 'httpsPorts', errors: [text] });
        }
        if (input.tcpPorts) fields.push({ name: 'tcpPorts', errors: [text] });
      } else if (text === 'Conflict') {
        // A unique violation names no field: only a lone candidate is certain.
        if (input.name && !input.wildcardDomain) {
          fields.push({
            name: 'name',
            errors: [t('ingressGatewayGroup.NameTaken')],
          });
        } else if (!input.name && input.wildcardDomain) {
          fields.push({
            name: 'domain',
            errors: [t('ingressGatewayGroup.DomainTaken')],
          });
        }
      }
      if (fields.length) {
        formRef.current?.setFields(fields);
        return;
      }
    }
    message.error(text || getErrorMessage(undefined));
  };

  const save = async () => {
    const values = await formRef.current?.validateFields().catch(() => null);
    if (!values) return;
    const next = toInput(values);
    if (!group) {
      const input: CreateIngressGatewayGroupInput = {
        ...next,
        purpose: values.purpose,
      };
      commitCreate({
        variables: { input },
        onCompleted: (_res, errors) => {
          if (errors?.length) {
            showErrors(errors as ReadonlyArray<ServerError>, input);
            return;
          }
          message.success(t('ingressGatewayGroup.Created'));
          onRequestClose(true);
        },
        onError: (error) => {
          const source = (
            error as { source?: { errors?: ReadonlyArray<ServerError> } }
          ).source;
          showErrors(
            source?.errors ?? [{ message: getErrorMessage(error) }],
            input,
          );
        },
      });
      return;
    }
    const input = buildUpdateInput(
      toInput(initialValues as FormValues),
      next,
    ) as UpdateIngressGatewayGroupInput;
    if (Object.keys(input).length === 0) {
      onRequestClose(false);
      return;
    }
    commitUpdate({
      variables: { id: group.entityId, input },
      onCompleted: (_res, errors) => {
        if (errors?.length) {
          showErrors(errors as ReadonlyArray<ServerError>, input);
          return;
        }
        message.success(t('ingressGatewayGroup.Updated'));
        onRequestClose(true);
      },
      onError: (error) => {
        const source = (
          error as { source?: { errors?: ReadonlyArray<ServerError> } }
        ).source;
        showErrors(
          source?.errors ?? [{ message: getErrorMessage(error) }],
          input,
        );
      },
    });
  };

  const portRule =
    (protocol: 'https' | 'tcp') =>
    ({ getFieldValue }: Pick<FormInstance<FormValues>, 'getFieldValue'>) => ({
      validator: async () => {
        const error = checkPortPool(
          getFieldValue('httpsPorts'),
          getFieldValue('tcpPorts'),
          protocol,
        );
        if (error) throw new Error(t(`ingressGatewayGroup.PortError_${error}`));
      },
    });

  return (
    <BAIModal
      title={
        group
          ? t('ingressGatewayGroup.EditIngressGatewayGroup')
          : t('ingressGatewayGroup.CreateIngressGatewayGroup')
      }
      okText={group ? t('button.Save') : t('button.Create')}
      onOk={save}
      onCancel={() => onRequestClose(false)}
      confirmLoading={isCreating || isUpdating}
      {...modalProps}
    >
      <Form
        ref={formRef}
        layout="vertical"
        initialValues={initialValues}
        preserve={false}
      >
        <BAIFormItem
          name="name"
          label={t('ingressGatewayGroup.Name')}
          required
          rules={[
            { required: true, message: t('data.explorer.ValueRequired') },
            {
              validator: async (_rule, value?: string) => {
                if ([...(value ?? '')].length > MAX_NAME_LENGTH) {
                  throw new Error(
                    t('ingressGatewayGroup.NameTooLong', {
                      max: MAX_NAME_LENGTH,
                    }),
                  );
                }
              },
            },
          ]}
        >
          <BAITextInput aria-label={t('ingressGatewayGroup.Name')} />
        </BAIFormItem>
        {group ? (
          <BAIFormItem label={t('ingressGatewayGroup.Purpose')} required>
            <BAITextInput
              aria-label={t('ingressGatewayGroup.Purpose')}
              value={
                group.purpose === 'PUBLIC'
                  ? t('ingressGatewayGroup.Public')
                  : t('ingressGatewayGroup.Authenticated')
              }
              disabled
            />
          </BAIFormItem>
        ) : (
          <BAIFormItem
            name="purpose"
            label={t('ingressGatewayGroup.Purpose')}
            extra={t('ingressGatewayGroup.PurposeHelp')}
            required
          >
            <BAISegmentedControl aria-label={t('ingressGatewayGroup.Purpose')}>
              <BAISegmentedControlItem
                value="AUTHENTICATED"
                label={t('ingressGatewayGroup.Authenticated')}
              />
              <BAISegmentedControlItem
                value="PUBLIC"
                label={t('ingressGatewayGroup.Public')}
              />
            </BAISegmentedControl>
          </BAIFormItem>
        )}
        <BAIFormItem
          name="network"
          label={t('ingressGatewayGroup.Network')}
          required
        >
          <BAISegmentedControl aria-label={t('ingressGatewayGroup.Network')}>
            <BAISegmentedControlItem
              value="EXTERNAL"
              label={t('ingressGatewayGroup.External')}
            />
            <BAISegmentedControlItem
              value="INTERNAL"
              label={t('ingressGatewayGroup.Internal')}
            />
          </BAISegmentedControl>
        </BAIFormItem>
        <BAIFormItem
          name="domain"
          label={t('ingressGatewayGroup.Domain')}
          extra={t('ingressGatewayGroup.DomainHelp')}
          rules={[
            {
              validator: async (_rule, value?: string) => {
                const domain = normalizeDomain(value);
                if (domain && !isValidDomain(domain)) {
                  throw new Error(t('ingressGatewayGroup.DomainInvalid'));
                }
              },
            },
          ]}
        >
          <BAITextInput
            aria-label={t('ingressGatewayGroup.Domain')}
            placeholder="*.apps.example.com"
          />
        </BAIFormItem>
        {group && group.domainFrontends.totalCount > 0 ? (
          <Form.Item noStyle dependencies={['domain']}>
            {({ getFieldValue }) => {
              const domain = normalizeDomain(getFieldValue('domain'));
              if (domain === (group.wildcardDomain ?? '')) return null;
              const count = group.domainFrontends.totalCount;
              return (
                <Banner
                  status="warning"
                  title={
                    domain
                      ? t('ingressGatewayGroup.DomainChangeTitle', { count })
                      : t('ingressGatewayGroup.DomainClearTitle', { count })
                  }
                  description={
                    domain
                      ? t('ingressGatewayGroup.DomainChangeDescription')
                      : t('ingressGatewayGroup.DomainClearDescription')
                  }
                />
              );
            }}
          </Form.Item>
        ) : null}
        <BAIFormItem
          name="httpsPorts"
          label={t('ingressGatewayGroup.HttpsPorts')}
          dependencies={['tcpPorts']}
          rules={[portRule('https')]}
        >
          <BAITextInput
            aria-label={t('ingressGatewayGroup.HttpsPorts')}
            placeholder="443"
          />
        </BAIFormItem>
        <BAIFormItem
          name="tcpPorts"
          label={t('ingressGatewayGroup.TcpPorts')}
          extra={t('ingressGatewayGroup.PortsHelp')}
          dependencies={['httpsPorts']}
          rules={[portRule('tcp')]}
        >
          <BAITextInput
            aria-label={t('ingressGatewayGroup.TcpPorts')}
            placeholder="10000-10010"
          />
        </BAIFormItem>
        <BAIFormItem
          name="allowedClientIps"
          label={t('ingressGatewayGroup.AllowedClientIps')}
          extra={t('ingressGatewayGroup.AllowedClientIpsHelp')}
          rules={[
            {
              validator: async (_rule, value?: string) => {
                const result = checkClientIps(value);
                if (result) {
                  throw new Error(
                    t(`ingressGatewayGroup.ClientIpError_${result.error}`, {
                      item: result.item,
                    }),
                  );
                }
              },
            },
          ]}
        >
          <BAITextInput
            aria-label={t('ingressGatewayGroup.AllowedClientIps')}
            placeholder="10.0.0.0/8"
          />
        </BAIFormItem>
        <Form.Item noStyle dependencies={['purpose']}>
          {({ getFieldValue }) => (
            <BAIFormItem name="isDefault" valuePropName="checked">
              <BAISwitch
                // The server refuses to unset the default.
                disabled={group?.isDefault}
              >
                {t('ingressGatewayGroup.SetAsDefault', {
                  purpose:
                    (group?.purpose ?? getFieldValue('purpose')) === 'PUBLIC'
                      ? t('ingressGatewayGroup.Public')
                      : t('ingressGatewayGroup.Authenticated'),
                })}
              </BAISwitch>
            </BAIFormItem>
          )}
        </Form.Item>
      </Form>
    </BAIModal>
  );
};

export default IngressGatewayGroupSettingModal;
