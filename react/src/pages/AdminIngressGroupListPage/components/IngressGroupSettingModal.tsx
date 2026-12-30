/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  CreateIngressGatewayGroupInput,
  IngressGroupSettingModalCreateMutation,
} from '../../../__generated__/IngressGroupSettingModalCreateMutation.graphql';
import type { IngressGroupSettingModalFragment$key } from '../../../__generated__/IngressGroupSettingModalFragment.graphql';
import type {
  IngressGroupSettingModalUpdateMutation,
  UpdateIngressGatewayGroupInput,
} from '../../../__generated__/IngressGroupSettingModalUpdateMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, type FormInstance } from '../../../form-engine';
import {
  checkClientIps,
  checkPortPool,
  formatPorts,
  isValidDomain,
  MAX_NAME_LENGTH,
  normalizeDomain,
  parseClientIps,
  parsePorts,
} from '../helper/ingressGroupRules';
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

interface IngressGroupSettingModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel'
> {
  /** The group to edit; `null` creates one. */
  ingressGatewayGroupFrgmt?: IngressGroupSettingModalFragment$key | null;
  onRequestClose: (success: boolean) => void;
}

const IngressGroupSettingModal: React.FC<IngressGroupSettingModalProps> = ({
  ingressGatewayGroupFrgmt = null,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance<FormValues>>(null);

  const group = useFragment(
    graphql`
      fragment IngressGroupSettingModalFragment on IngressGatewayGroup {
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
    useMutation<IngressGroupSettingModalCreateMutation>(graphql`
      mutation IngressGroupSettingModalCreateMutation(
        $input: CreateIngressGatewayGroupInput!
      ) {
        adminCreateIngressGatewayGroup(input: $input) {
          id
        }
      }
    `);

  const [commitUpdate, isUpdating] =
    useMutation<IngressGroupSettingModalUpdateMutation>(graphql`
      mutation IngressGroupSettingModalUpdateMutation(
        $id: UUID!
        $input: UpdateIngressGatewayGroupInput!
      ) {
        updateIngressGatewayGroup(id: $id, input: $input) {
          id
          ...IngressGroupSettingModalFragment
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
          fields.push({ name: 'name', errors: [t('ingressGroup.NameTaken')] });
        } else if (!input.name && input.wildcardDomain) {
          fields.push({
            name: 'domain',
            errors: [t('ingressGroup.DomainTaken')],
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
          message.success(t('ingressGroup.Created'));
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
        message.success(t('ingressGroup.Updated'));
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
        if (error) throw new Error(t(`ingressGroup.PortError_${error}`));
      },
    });

  return (
    <BAIModal
      title={
        group
          ? t('ingressGroup.EditIngressGroup')
          : t('ingressGroup.CreateIngressGroup')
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
          label={t('ingressGroup.Name')}
          required
          rules={[
            { required: true, message: t('data.explorer.ValueRequired') },
            {
              validator: async (_rule, value?: string) => {
                if ([...(value ?? '')].length > MAX_NAME_LENGTH) {
                  throw new Error(
                    t('ingressGroup.NameTooLong', { max: MAX_NAME_LENGTH }),
                  );
                }
              },
            },
          ]}
        >
          <BAITextInput aria-label={t('ingressGroup.Name')} />
        </BAIFormItem>
        {group ? (
          <BAIFormItem label={t('ingressGroup.Purpose')} required>
            <BAITextInput
              aria-label={t('ingressGroup.Purpose')}
              value={
                group.purpose === 'PUBLIC'
                  ? t('ingressGroup.Public')
                  : t('ingressGroup.Authenticated')
              }
              disabled
            />
          </BAIFormItem>
        ) : (
          <BAIFormItem
            name="purpose"
            label={t('ingressGroup.Purpose')}
            extra={t('ingressGroup.PurposeHelp')}
            required
          >
            <BAISegmentedControl aria-label={t('ingressGroup.Purpose')}>
              <BAISegmentedControlItem
                value="AUTHENTICATED"
                label={t('ingressGroup.Authenticated')}
              />
              <BAISegmentedControlItem
                value="PUBLIC"
                label={t('ingressGroup.Public')}
              />
            </BAISegmentedControl>
          </BAIFormItem>
        )}
        <BAIFormItem name="network" label={t('ingressGroup.Network')} required>
          <BAISegmentedControl aria-label={t('ingressGroup.Network')}>
            <BAISegmentedControlItem
              value="EXTERNAL"
              label={t('ingressGroup.External')}
            />
            <BAISegmentedControlItem
              value="INTERNAL"
              label={t('ingressGroup.Internal')}
            />
          </BAISegmentedControl>
        </BAIFormItem>
        <BAIFormItem
          name="domain"
          label={t('ingressGroup.Domain')}
          extra={t('ingressGroup.DomainHelp')}
          rules={[
            {
              validator: async (_rule, value?: string) => {
                const domain = normalizeDomain(value);
                if (domain && !isValidDomain(domain)) {
                  throw new Error(t('ingressGroup.DomainInvalid'));
                }
              },
            },
          ]}
        >
          <BAITextInput
            aria-label={t('ingressGroup.Domain')}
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
                      ? t('ingressGroup.DomainChangeTitle', { count })
                      : t('ingressGroup.DomainClearTitle', { count })
                  }
                  description={
                    domain
                      ? t('ingressGroup.DomainChangeDescription')
                      : t('ingressGroup.DomainClearDescription')
                  }
                />
              );
            }}
          </Form.Item>
        ) : null}
        <BAIFormItem
          name="httpsPorts"
          label={t('ingressGroup.HttpsPorts')}
          dependencies={['tcpPorts']}
          rules={[portRule('https')]}
        >
          <BAITextInput
            aria-label={t('ingressGroup.HttpsPorts')}
            placeholder="443"
          />
        </BAIFormItem>
        <BAIFormItem
          name="tcpPorts"
          label={t('ingressGroup.TcpPorts')}
          extra={t('ingressGroup.PortsHelp')}
          dependencies={['httpsPorts']}
          rules={[portRule('tcp')]}
        >
          <BAITextInput
            aria-label={t('ingressGroup.TcpPorts')}
            placeholder="10000-10010"
          />
        </BAIFormItem>
        <BAIFormItem
          name="allowedClientIps"
          label={t('ingressGroup.AllowedClientIps')}
          extra={t('ingressGroup.AllowedClientIpsHelp')}
          rules={[
            {
              validator: async (_rule, value?: string) => {
                const result = checkClientIps(value);
                if (result) {
                  throw new Error(
                    t(`ingressGroup.ClientIpError_${result.error}`, {
                      item: result.item,
                    }),
                  );
                }
              },
            },
          ]}
        >
          <BAITextInput
            aria-label={t('ingressGroup.AllowedClientIps')}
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
                {t('ingressGroup.SetAsDefault', {
                  purpose:
                    (group?.purpose ?? getFieldValue('purpose')) === 'PUBLIC'
                      ? t('ingressGroup.Public')
                      : t('ingressGroup.Authenticated'),
                })}
              </BAISwitch>
            </BAIFormItem>
          )}
        </Form.Item>
      </Form>
    </BAIModal>
  );
};

export default IngressGroupSettingModal;
