/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressMoveModalMutation } from '../../../__generated__/AppAddressMoveModalMutation.graphql';
import type { AppAddressMoveModal_frontend$key } from '../../../__generated__/AppAddressMoveModal_frontend.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, type FormInstance } from '../../../form-engine';
import { formatPorts } from '../../AdminIngressGatewayGroupListPage/helper/ingressGatewayGroupRules';
import IngressGatewayGroupField from '../../DeploymentDetailPage/components/IngressGatewayGroupField';
import type { IngressGatewayGroupOption } from '../../DeploymentDetailPage/components/IngressGatewayGroupSelect';
import { addressUrl, SUBDOMAIN_PATTERN } from '../helper/address';
import { HTTPS_DEFAULT_PORT } from '../helper/ports';
import {
  BAIAlert,
  BAIModal,
  type BAIModalProps,
  BAINumberInput,
  BAIText,
  BAITextInput,
  getInputValidationErrors,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import { compact, uniq } from 'lodash-es';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

interface FormValues {
  ingressGatewayGroup: IngressGatewayGroupOption;
  subdomain: string;
  port: number;
}

interface AppAddressMoveModalProps extends Omit<
  BAIModalProps,
  'title' | 'children' | 'onOk' | 'onCancel' | 'okText' | 'confirmLoading'
> {
  frontendFrgmt: AppAddressMoveModal_frontend$key;
  /** The project of the deployment, whose usable groups are offered. */
  projectId: string;
  onRequestClose: (success: boolean) => void;
}

const AppAddressMoveModal: React.FC<AppAddressMoveModalProps> = ({
  frontendFrgmt,
  projectId,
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
      fragment AppAddressMoveModal_frontend on IngressFrontend {
        fieldId
        subdomain
        port
        url
        ingressGatewayGroupId
        ingressGatewayGroupName
        ingressGatewayGroupPurpose
        ingressGatewayGroupNetwork
        previousAddress {
          ingressGatewayGroupId
          ingressGatewayGroupName
          ingressGatewayGroupPurpose
          subdomain
          port
        }
      }
    `,
    frontendFrgmt,
  );

  // The group of the address that is open. A previous one carries no network.
  const openGroup = frontend.previousAddress ?? frontend;
  const openNetwork =
    !frontend.previousAddress ||
    frontend.previousAddress.ingressGatewayGroupId ===
      frontend.ingressGatewayGroupId
      ? frontend.ingressGatewayGroupNetwork
      : null;

  const [commitMove, isMoving] = useMutation<AppAddressMoveModalMutation>(
    graphql`
      mutation AppAddressMoveModalMutation(
        $id: UUID!
        $input: MoveIngressFrontendInput!
      ) {
        moveIngressFrontend(id: $id, input: $input) {
          fieldId
          state
        }
      }
    `,
  );

  // A refused value goes to its field.
  const showErrors = (errors: unknown, text: string) => {
    // Keyed by the server's field names.
    const fieldOf: Partial<
      Record<string, { name: keyof FormValues; inUse: string }>
    > = {
      ingressGatewayGroupId: {
        name: 'ingressGatewayGroup',
        inUse: t('appAddress.GroupInUse'),
      },
      subdomain: { name: 'subdomain', inUse: t('appAddress.NameInUse') },
      port: { name: 'port', inUse: t('appAddress.PortInUse') },
    };
    const fields = getInputValidationErrors(errors).flatMap(
      ({ field, rule }) => {
        const at = fieldOf[field];
        return at && rule === 'in_use'
          ? [{ name: at.name, errors: [at.inUse] }]
          : [];
      },
    );
    if (fields.length) {
      formRef.current?.setFields(fields);
      return;
    }
    message.error(text);
  };

  const move = async () => {
    const values = await formRef.current?.validateFields().catch(() => null);
    if (!values) return;
    commitMove({
      variables: {
        id: frontend.fieldId,
        // The name and the port always go, so that one in use names its field.
        input: {
          ingressGatewayGroupId: values.ingressGatewayGroup.entityId,
          subdomain: values.subdomain,
          port: values.port,
        },
      },
      onCompleted: (_res, errors) => {
        if (errors?.length) {
          showErrors(errors, errors[0].message);
          return;
        }
        message.success(t('appAddress.Moved'));
        onRequestClose(true);
      },
      onError: (error) => showErrors(error, getErrorMessage(error)),
    });
  };

  return (
    <BAIModal
      {...modalProps}
      title={t('appAddress.MoveTitle')}
      okText={t('appAddress.Move')}
      onOk={move}
      onCancel={() => onRequestClose(false)}
      confirmLoading={isMoving}
    >
      <Form
        ref={formRef}
        layout="vertical"
        preserve={false}
        initialValues={{
          subdomain: frontend.subdomain,
          port: frontend.port,
        }}
      >
        <BAIFormItem label={t('appAddress.CurrentGroup')}>
          <BAIText>
            {compact([
              openGroup.ingressGatewayGroupName,
              openGroup.ingressGatewayGroupPurpose === 'PUBLIC'
                ? t('ingressGatewayGroup.Public')
                : t('ingressGatewayGroup.Authenticated'),
              openNetwork &&
                (openNetwork === 'INTERNAL'
                  ? t('ingressGatewayGroup.Internal')
                  : t('ingressGatewayGroup.External')),
            ]).join(', ')}
          </BAIText>
        </BAIFormItem>
        <BAIFormItem
          name="ingressGatewayGroup"
          label={t('appAddress.NewGroup')}
          required
          rules={[
            { required: true, message: t('data.explorer.ValueRequired') },
            {
              validator: async (_rule, value) => {
                if (value?.entityId === frontend.ingressGatewayGroupId) {
                  throw new Error(t('appAddress.SameGroup'));
                }
              },
            },
          ]}
        >
          <IngressGatewayGroupField projectId={projectId} />
        </BAIFormItem>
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
        <Form.Item noStyle dependencies={['ingressGatewayGroup']}>
          {({ getFieldValue }) => {
            const group = getFieldValue('ingressGatewayGroup');
            return (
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
            );
          }}
        </Form.Item>
        <Form.Item
          noStyle
          dependencies={['ingressGatewayGroup', 'subdomain', 'port']}
        >
          {({ getFieldValue }) => {
            const group = getFieldValue('ingressGatewayGroup');
            const subdomain = getFieldValue('subdomain');
            const { previousAddress } = frontend;
            // The server drops the replacement on a move back to the open one.
            const isMoveBack =
              !!previousAddress &&
              group?.entityId === previousAddress.ingressGatewayGroupId &&
              subdomain === previousAddress.subdomain &&
              getFieldValue('port') === previousAddress.port;
            return (
              <>
                {group?.wildcardDomain &&
                SUBDOMAIN_PATTERN.test(subdomain ?? '') ? (
                  <BAIText type="secondary">
                    {addressUrl(
                      subdomain,
                      group.wildcardDomain,
                      getFieldValue('port'),
                    )}
                  </BAIText>
                ) : null}
                {/* With no URL there is no previous address to speak of. */}
                <BAIAlert
                  type="info"
                  showIcon
                  title={
                    isMoveBack
                      ? t('appAddress.MoveBackNotice')
                      : frontend.url
                        ? t('appAddress.MoveNotice')
                        : t('appAddress.TokensKept')
                  }
                  description={
                    compact([
                      frontend.url && t('appAddress.TokensKept'),
                      openGroup.ingressGatewayGroupPurpose === 'PUBLIC' &&
                        group?.purpose === 'AUTHENTICATED' &&
                        t('appAddress.SignInNeededAfterMove'),
                    ]).join(' ') || undefined
                  }
                />
              </>
            );
          }}
        </Form.Item>
      </Form>
    </BAIModal>
  );
};

export default AppAddressMoveModal;
