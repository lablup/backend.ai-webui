/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { IngressSettingModalConflictQuery } from '../../../__generated__/IngressSettingModalConflictQuery.graphql';
import type {
  CreateIngressInput,
  IngressSettingModalCreateMutation,
} from '../../../__generated__/IngressSettingModalCreateMutation.graphql';
import type { IngressSettingModalFragment$key } from '../../../__generated__/IngressSettingModalFragment.graphql';
import type { IngressSettingModalUpdateMutation } from '../../../__generated__/IngressSettingModalUpdateMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, type FormInstance } from '../../../form-engine';
import { isValidGatewayName } from '../helper/gatewayName';
import IngressClusterSelect from './IngressClusterSelect';
import {
  BAIModal,
  type BAIModalProps,
  BAISkeleton,
  BAITextInput,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import { Suspense, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useFragment,
  useMutation,
  useRelayEnvironment,
} from 'react-relay';

interface FormValues {
  cluster: string;
  gatewayName: string;
  namespace: string;
}

type ServerError = {
  message?: string;
  extensions?: { code?: string };
};

interface IngressSettingModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel'
> {
  ingressGroupId: string;
  /** The ingress to edit; `null` registers one. */
  ingressFrgmt?: IngressSettingModalFragment$key | null;
  onRequestClose: (success: boolean) => void;
}

const IngressSettingModal: React.FC<IngressSettingModalProps> = ({
  ingressGroupId,
  ingressFrgmt = null,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const relayEnvironment = useRelayEnvironment();
  const formRef = useRef<FormInstance<FormValues>>(null);

  const ingress = useFragment(
    graphql`
      fragment IngressSettingModalFragment on Ingress {
        entityId
        executionEnvironmentId
        gateway {
          namespace
          name
        }
        executionEnvironment {
          name
          namespace
        }
      }
    `,
    ingressFrgmt,
  );

  const [commitCreate, isCreating] =
    useMutation<IngressSettingModalCreateMutation>(graphql`
      mutation IngressSettingModalCreateMutation($input: CreateIngressInput!) {
        adminCreateIngress(input: $input) {
          id
        }
      }
    `);

  const [commitUpdate, isUpdating] =
    useMutation<IngressSettingModalUpdateMutation>(graphql`
      mutation IngressSettingModalUpdateMutation(
        $id: UUID!
        $input: UpdateIngressInput!
      ) {
        updateIngress(id: $id, input: $input) {
          id
          gateway {
            namespace
            name
          }
          authState
          authFailureReason
        }
      }
    `);

  // The server takes only the namespace the cluster has now.
  const currentNamespace =
    ingress?.executionEnvironment?.namespace ?? ingress?.gateway?.namespace;

  // The server's conflict names no field, so the other ingresses are read.
  const showConflict = async (clusterId: string, gatewayName: string) => {
    const found = await fetchQuery<IngressSettingModalConflictQuery>(
      relayEnvironment,
      graphql`
        query IngressSettingModalConflictQuery(
          $sameGateway: AdminIngressFilter!
          $sameCluster: AdminIngressFilter!
          $isCreate: Boolean!
        ) {
          sameGateway: adminIngresses(filter: $sameGateway, limit: 1) {
            items {
              ingressGroup {
                name
              }
            }
          }
          sameCluster: adminIngresses(filter: $sameCluster, limit: 1)
            @include(if: $isCreate) {
            totalCount
          }
        }
      `,
      {
        sameGateway: {
          executionEnvironmentId: { equals: clusterId },
          gatewayName: { equals: gatewayName },
        },
        sameCluster: {
          ingressGroupId: { equals: ingressGroupId },
          executionEnvironmentId: { equals: clusterId },
        },
        isCreate: !ingress,
      },
      { fetchPolicy: 'network-only' },
    )
      .toPromise()
      // The refusal still has to be shown when the lookup fails.
      .catch(() => undefined);

    if (found?.sameCluster?.totalCount) {
      formRef.current?.setFields([
        { name: 'cluster', errors: [t('ingressGroup.ClusterHasIngress')] },
      ]);
      return;
    }
    const group = found?.sameGateway.items[0]?.ingressGroup?.name;
    formRef.current?.setFields([
      {
        name: 'gatewayName',
        errors: [
          group
            ? t('ingressGroup.GatewayUsedBy', { group })
            : t('ingressGroup.GatewayUsed'),
        ],
      },
    ]);
  };

  const showErrors = (
    errors: ReadonlyArray<ServerError>,
    clusterId: string,
    gatewayName: string,
  ) => {
    const [error] = errors;
    if (error?.extensions?.code?.endsWith('_conflict')) {
      return showConflict(clusterId, gatewayName);
    }
    message.error(error?.message || getErrorMessage(undefined));
  };

  const save = async () => {
    const values = await formRef.current?.validateFields().catch(() => null);
    if (!values) return;
    const { gatewayName, namespace } = values;
    const gateway = { namespace, name: gatewayName };

    if (!ingress) {
      // The cluster field is not there while its choices are loading.
      if (!values.cluster) return;
      const input: CreateIngressInput = {
        ingressGroupId,
        executionEnvironmentId: values.cluster,
        kind: 'kubernetes',
        gateway,
      };
      commitCreate({
        variables: { input },
        onCompleted: (_res, errors) => {
          if (errors?.length) {
            showErrors(errors, values.cluster, gatewayName);
            return;
          }
          message.success(t('ingressGroup.IngressRegistered'));
          onRequestClose(true);
        },
        onError: (error) => {
          const source = (
            error as { source?: { errors?: ReadonlyArray<ServerError> } }
          ).source;
          showErrors(
            source?.errors ?? [{ message: getErrorMessage(error) }],
            values.cluster,
            gatewayName,
          );
        },
      });
      return;
    }
    if (
      gatewayName === ingress.gateway?.name &&
      namespace === ingress.gateway?.namespace
    ) {
      onRequestClose(false);
      return;
    }
    commitUpdate({
      variables: { id: ingress.entityId, input: { gateway } },
      onCompleted: (_res, errors) => {
        if (errors?.length) {
          showErrors(errors, ingress.executionEnvironmentId, gatewayName);
          return;
        }
        message.success(t('ingressGroup.IngressUpdated'));
        onRequestClose(true);
      },
      onError: (error) => {
        const source = (
          error as { source?: { errors?: ReadonlyArray<ServerError> } }
        ).source;
        showErrors(
          source?.errors ?? [{ message: getErrorMessage(error) }],
          ingress.executionEnvironmentId,
          gatewayName,
        );
      },
    });
  };

  return (
    <BAIModal
      title={
        ingress
          ? t('ingressGroup.EditIngress')
          : t('ingressGroup.RegisterIngress')
      }
      okText={ingress ? t('button.Save') : t('ingressGroup.Register')}
      onOk={save}
      onCancel={() => onRequestClose(false)}
      confirmLoading={isCreating || isUpdating}
      {...modalProps}
    >
      <Form
        ref={formRef}
        layout="vertical"
        initialValues={
          ingress
            ? {
                cluster: ingress.executionEnvironmentId,
                gatewayName: ingress.gateway?.name,
                namespace: currentNamespace,
              }
            : undefined
        }
        preserve={false}
      >
        {ingress ? (
          <BAIFormItem label={t('ingressGroup.Cluster')} required>
            <BAITextInput
              aria-label={t('ingressGroup.Cluster')}
              value={
                ingress.executionEnvironment?.name ??
                ingress.executionEnvironmentId
              }
              disabled
            />
          </BAIFormItem>
        ) : (
          <Suspense fallback={<BAISkeleton />}>
            <BAIFormItem
              name="cluster"
              label={t('ingressGroup.Cluster')}
              rules={[
                { required: true, message: t('data.explorer.ValueRequired') },
              ]}
            >
              <IngressClusterSelect
                ingressGroupId={ingressGroupId}
                onSelectNamespace={(namespace) =>
                  formRef.current?.setFieldsValue({ namespace })
                }
              />
            </BAIFormItem>
          </Suspense>
        )}
        <BAIFormItem
          name="gatewayName"
          label={t('ingressGroup.GatewayName')}
          required
          rules={[
            { required: true, message: t('data.explorer.ValueRequired') },
            {
              validator: async (_rule, value?: string) => {
                if (value && !isValidGatewayName(value)) {
                  throw new Error(t('ingressGroup.GatewayNameInvalid'));
                }
              },
            },
          ]}
        >
          <BAITextInput aria-label={t('ingressGroup.GatewayName')} />
        </BAIFormItem>
        <BAIFormItem
          name="namespace"
          label={t('ingressGroup.Namespace')}
          extra={t('ingressGroup.NamespaceHelp')}
          // Read-only: `required` only keeps the "(Optional)" mark off.
          required
        >
          <BAITextInput aria-label={t('ingressGroup.Namespace')} disabled />
        </BAIFormItem>
      </Form>
    </BAIModal>
  );
};

export default IngressSettingModal;
