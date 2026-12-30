/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentAddressAddModalMutation } from '../../../__generated__/DeploymentAddressAddModalMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, type FormInstance } from '../../../form-engine';
import { formatPorts } from '../../AdminIngressGatewayGroupListPage/helper/ingressGatewayGroupRules';
import {
  addressUrl,
  SUBDOMAIN_PATTERN,
} from '../../AppAddressDetailPage/helper/address';
import { HTTPS_DEFAULT_PORT } from '../../AppAddressDetailPage/helper/ports';
import IngressGatewayGroupField from './IngressGatewayGroupField';
import type { IngressGatewayGroupOption } from './IngressGatewayGroupSelect';
import {
  BAIModal,
  type BAIModalProps,
  BAINumberInput,
  BAISelect,
  BAIText,
  BAITextInput,
  getInputValidationErrors,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import { uniq } from 'lodash-es';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useMutation } from 'react-relay';

export interface DeploymentApp {
  ingressId: string;
  /** `null` is the first port of the revision. */
  targetPort?: number | null;
}

interface FormValues {
  ingressId: string;
  ingressGatewayGroup: IngressGatewayGroupOption;
  subdomain?: string;
  port?: number | null;
}

interface DeploymentAddressAddModalProps extends Omit<
  BAIModalProps,
  'title' | 'children' | 'onOk' | 'onCancel' | 'okText' | 'confirmLoading'
> {
  /** The project of the deployment. */
  projectId: string;
  /** The apps of the deployment the caller may add an address to. */
  apps: ReadonlyArray<DeploymentApp>;
  onRequestClose: (success: boolean) => void;
}

const DeploymentAddressAddModal: React.FC<DeploymentAddressAddModalProps> = ({
  projectId,
  apps,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance<FormValues>>(null);

  const [commitCreate, isCreating] =
    useMutation<DeploymentAddressAddModalMutation>(graphql`
      mutation DeploymentAddressAddModalMutation(
        $ingressId: UUID!
        $input: CreateIngressFrontendInput!
      ) {
        createIngressFrontend(ingressId: $ingressId, input: $input) {
          fieldId
          state
        }
      }
    `);

  // A value another address holds goes to its field.
  const showErrors = (errors: unknown, text: string) => {
    // Keyed by the server's field names.
    const inUse: Partial<
      Record<string, { name: keyof FormValues; error: string }>
    > = {
      ingressGatewayGroupId: {
        name: 'ingressGatewayGroup',
        error: t('appAddress.GroupInUse'),
      },
      subdomain: { name: 'subdomain', error: t('appAddress.NameInUse') },
      port: { name: 'port', error: t('appAddress.PortInUse') },
    };
    const fields = getInputValidationErrors(errors).flatMap(
      ({ field, rule }) => {
        const taken = rule === 'in_use' ? inUse[field] : undefined;
        return taken ? [{ name: taken.name, errors: [taken.error] }] : [];
      },
    );
    if (fields.length) {
      formRef.current?.setFields(fields);
      return;
    }
    message.error(text);
  };

  const add = async () => {
    const values = await formRef.current?.validateFields().catch(() => null);
    if (!values) return;
    const { ingressGatewayGroup, subdomain, port } = values;
    commitCreate({
      variables: {
        // The field shows only with several apps.
        ingressId: apps.length === 1 ? apps[0].ingressId : values.ingressId,
        // Left out, the server assigns the name and takes port 443.
        input: {
          ingressGatewayGroupId: ingressGatewayGroup.entityId,
          ...(subdomain ? { subdomain } : {}),
          ...(port ? { port } : {}),
        },
      },
      onCompleted: (_res, errors) => {
        if (errors?.length) {
          showErrors(errors, errors[0].message);
          return;
        }
        message.success(t('appAddress.Added'));
        onRequestClose(true);
      },
      onError: (error) => showErrors(error, getErrorMessage(error)),
    });
  };

  return (
    <BAIModal
      {...modalProps}
      title={t('appAddress.AddAddress')}
      okText={t('button.Add')}
      onOk={add}
      onCancel={() => onRequestClose(false)}
      confirmLoading={isCreating}
    >
      <Form ref={formRef} layout="vertical" preserve={false}>
        {apps.length > 1 ? (
          <BAIFormItem
            name="ingressId"
            label={t('appAddress.App')}
            required
            rules={[
              { required: true, message: t('data.explorer.ValueRequired') },
            ]}
          >
            <BAISelect
              aria-label={t('appAddress.App')}
              options={apps.map(({ ingressId, targetPort }) => ({
                value: ingressId,
                label: targetPort
                  ? t('ingressGatewayGroup.PortNumber', { port: targetPort })
                  : t('appAddress.FirstPortOfRevision'),
              }))}
            />
          </BAIFormItem>
        ) : null}
        <BAIFormItem
          name="ingressGatewayGroup"
          label={t('ingressGatewayGroup.IngressGatewayGroup')}
          required
          rules={[
            { required: true, message: t('data.explorer.ValueRequired') },
          ]}
        >
          <IngressGatewayGroupField projectId={projectId} />
        </BAIFormItem>
        <BAIFormItem
          name="subdomain"
          label={t('appAddress.AddressName')}
          rules={[
            {
              pattern: SUBDOMAIN_PATTERN,
              message: t('appAddress.NameInvalid'),
            },
          ]}
        >
          <BAITextInput
            aria-label={t('appAddress.AddressName')}
            placeholder={t('appAddress.NameAssigned')}
          />
        </BAIFormItem>
        {/* Only when both the name and the domain are known. */}
        <Form.Item
          noStyle
          dependencies={['ingressGatewayGroup', 'subdomain', 'port']}
        >
          {({ getFieldValue }) => {
            const subdomain = getFieldValue('subdomain');
            const domain = getFieldValue('ingressGatewayGroup')?.wildcardDomain;
            if (!domain || !SUBDOMAIN_PATTERN.test(subdomain ?? '')) {
              return null;
            }
            return (
              <BAIText type="secondary">
                {addressUrl(subdomain, domain, getFieldValue('port'))}
              </BAIText>
            );
          }}
        </Form.Item>
        <Form.Item noStyle dependencies={['ingressGatewayGroup']}>
          {({ getFieldValue }) => {
            const group = getFieldValue('ingressGatewayGroup');
            return (
              <BAIFormItem
                name="port"
                label={t('appAddress.Port')}
                extra={
                  group
                    ? t('appAddress.PortHelp', {
                        ports: formatPorts(
                          uniq([HTTPS_DEFAULT_PORT, ...group.httpsPorts]),
                        ),
                      })
                    : undefined
                }
              >
                <BAINumberInput
                  aria-label={t('appAddress.Port')}
                  placeholder={t('appAddress.PortDefault')}
                  min={1}
                  max={65535}
                  isIntegerOnly
                />
              </BAIFormItem>
            );
          }}
        </Form.Item>
      </Form>
    </BAIModal>
  );
};

export default DeploymentAddressAddModal;
