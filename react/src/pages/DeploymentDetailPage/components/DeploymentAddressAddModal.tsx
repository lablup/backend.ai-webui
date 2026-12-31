/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { DeploymentAddressAddModalCreateAppMutation } from '../../../__generated__/DeploymentAddressAddModalCreateAppMutation.graphql';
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
  BAIFlex,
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

export interface DeploymentPortTarget {
  port: number;
  protocol: string;
  /** The app of the port. A port without one gets a new app. */
  ingressId?: string;
  /** Why the caller cannot add an address to the port. */
  blockedReason?: string;
}

interface FormValues {
  targetPort: number;
  ingressGatewayGroup: IngressGatewayGroupOption;
  subdomain?: string;
  port?: number | null;
}

interface DeploymentAddressAddModalProps extends Omit<
  BAIModalProps,
  'title' | 'children' | 'onOk' | 'onCancel' | 'okText' | 'confirmLoading'
> {
  deploymentId: string;
  /** The project of the deployment. */
  projectId: string;
  /** The HTTP ports of the active revisions. */
  ports: ReadonlyArray<DeploymentPortTarget>;
  /** The server has an app on a port that `ports` shows without one. */
  onAppTaken: () => void;
  onRequestClose: (success: boolean) => void;
}

const DeploymentAddressAddModal: React.FC<DeploymentAddressAddModalProps> = ({
  deploymentId,
  projectId,
  ports,
  onAppTaken,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance<FormValues>>(null);

  const selectable = ports.filter(({ blockedReason }) => !blockedReason);

  const [commitAdd, isAdding] = useMutation<DeploymentAddressAddModalMutation>(
    graphql`
      mutation DeploymentAddressAddModalMutation(
        $ingressId: UUID!
        $input: CreateIngressFrontendInput!
      ) {
        createIngressFrontend(ingressId: $ingressId, input: $input) {
          fieldId
          state
        }
      }
    `,
  );
  const [commitCreateApp, isCreatingApp] =
    useMutation<DeploymentAddressAddModalCreateAppMutation>(graphql`
      mutation DeploymentAddressAddModalCreateAppMutation(
        $deploymentId: UUID!
        $input: CreateDeploymentIngressInput!
      ) {
        createDeploymentIngress(deploymentId: $deploymentId, input: $input) {
          id
        }
      }
    `);

  // A refused value goes to its field.
  const showErrors = (errors: unknown, text: string) => {
    // Keyed by the server's field names.
    const fieldOf: Partial<
      Record<string, { name: keyof FormValues; inUse: string; invalid: string }>
    > = {
      targetPort: {
        name: 'targetPort',
        inUse: t('appAddress.PortHasApp'),
        invalid: t('appAddress.TargetPortRefused'),
      },
      ingressGatewayGroupId: {
        name: 'ingressGatewayGroup',
        inUse: t('appAddress.GroupInUse'),
        invalid: text,
      },
      subdomain: {
        name: 'subdomain',
        inUse: t('appAddress.NameInUse'),
        invalid: text,
      },
      port: { name: 'port', inUse: t('appAddress.PortInUse'), invalid: text },
    };
    const refused = getInputValidationErrors(errors);
    const fields = refused.flatMap(({ field, rule }) => {
      // A new app names the fields of its address under its list.
      const at = fieldOf[field.replace(/^frontends\[0\]\./, '')];
      if (!at || (rule !== 'in_use' && rule !== 'invalid')) return [];
      return [
        { name: at.name, errors: [rule === 'in_use' ? at.inUse : at.invalid] },
      ];
    });
    if (
      refused.some(
        ({ field, rule }) => field === 'targetPort' && rule === 'in_use',
      )
    ) {
      onAppTaken();
    }
    if (fields.length) {
      formRef.current?.setFields(fields);
      return;
    }
    message.error(text);
  };

  const add = async () => {
    const values = await formRef.current?.validateFields().catch(() => null);
    if (!values) return;
    const { targetPort, ingressGatewayGroup, subdomain, port } = values;
    const ingressId = ports.find((item) => item.port === targetPort)?.ingressId;
    // Left out, the server assigns the name and takes port 443.
    const frontend = {
      ingressGatewayGroupId: ingressGatewayGroup.entityId,
      ...(subdomain ? { subdomain } : {}),
      ...(port ? { port } : {}),
    };
    const handlers = {
      onCompleted: (
        _res: unknown,
        errors: ReadonlyArray<{ message: string }> | null | undefined,
      ) => {
        if (errors?.length) {
          showErrors(errors, errors[0].message);
          return;
        }
        message.success(t('appAddress.Added'));
        onRequestClose(true);
      },
      onError: (error: Error) => showErrors(error, getErrorMessage(error)),
    };
    if (ingressId) {
      commitAdd({ variables: { ingressId, input: frontend }, ...handlers });
    } else {
      commitCreateApp({
        variables: {
          deploymentId,
          input: { targetPort, frontends: [frontend] },
        },
        ...handlers,
      });
    }
  };

  return (
    <BAIModal
      {...modalProps}
      title={t('appAddress.AddAddress')}
      okText={t('button.Add')}
      onOk={add}
      onCancel={() => onRequestClose(false)}
      confirmLoading={isAdding || isCreatingApp}
    >
      <Form
        ref={formRef}
        layout="vertical"
        preserve={false}
        initialValues={{
          targetPort: selectable.length === 1 ? selectable[0].port : undefined,
        }}
      >
        <BAIFormItem
          name="targetPort"
          label={t('appAddress.TargetPort')}
          extra={t('appAddress.TargetPortHelp')}
          required
          rules={[
            { required: true, message: t('data.explorer.ValueRequired') },
            {
              // An app found while the dialog is open may not be allowed.
              validator: async (_rule, value) => {
                const reason = ports.find(
                  (item) => item.port === value,
                )?.blockedReason;
                if (reason) throw new Error(reason);
              },
            },
          ]}
        >
          <BAISelect
            aria-label={t('appAddress.TargetPort')}
            options={ports.map(({ port, protocol, blockedReason }) => ({
              value: port,
              label: `${port}, ${protocol}`,
              disabled: !!blockedReason,
              reason: blockedReason,
            }))}
            // A string `description` is cut to one line; the reason wraps.
            optionRender={({ label, data }) => (
              <BAIFlex
                direction="column"
                align="stretch"
                style={{ flex: 1, minWidth: 0 }}
              >
                {label}
                {data.reason ? (
                  // Zero width, so a long reason does not widen the list.
                  <BAIText
                    type="secondary"
                    size="sm"
                    style={{
                      display: 'block',
                      width: 0,
                      minWidth: '100%',
                      whiteSpace: 'normal',
                    }}
                  >
                    {data.reason}
                  </BAIText>
                ) : null}
              </BAIFlex>
            )}
          />
        </BAIFormItem>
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
