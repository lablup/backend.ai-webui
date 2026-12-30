/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { IngressDeleteModalFragment$key } from '../../../__generated__/IngressDeleteModalFragment.graphql';
import type { IngressDeleteModalMutation } from '../../../__generated__/IngressDeleteModalMutation.graphql';
import { App } from '../../../app-shim';
import {
  BAIDeleteConfirmModal,
  type BAIModalProps,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

interface IngressDeleteModalProps extends Omit<
  BAIModalProps,
  'title' | 'children' | 'onOk' | 'onCancel' | 'confirmLoading'
> {
  ingressGatewayFrgmt?: IngressDeleteModalFragment$key | null;
  onRequestClose: (success: boolean) => void;
}

const IngressDeleteModal: React.FC<IngressDeleteModalProps> = ({
  ingressGatewayFrgmt = null,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();

  const ingressGateway = useFragment(
    graphql`
      fragment IngressDeleteModalFragment on IngressGateway {
        entityId
        gateway {
          name
        }
      }
    `,
    ingressGatewayFrgmt,
  );

  // No `@deleteRecord`: the caller reads the list again.
  const [commitPurge, isPurging] = useMutation<IngressDeleteModalMutation>(
    graphql`
      mutation IngressDeleteModalMutation($id: UUID!) {
        purgeIngressGateway(id: $id) {
          id
        }
      }
    `,
  );

  const name = ingressGateway?.gateway?.name ?? ingressGateway?.entityId ?? '';

  const showRefusal = (text: string) => {
    message.error(
      /an ingress frontend still has an address/.test(text)
        ? t('ingressGroup.IngressDeleteHasAddresses')
        : text,
    );
  };

  return (
    <BAIDeleteConfirmModal
      {...modalProps}
      title={t('ingressGroup.DeleteIngress')}
      target={t('ingressGroup.Ingresses')}
      items={[{ key: ingressGateway?.entityId ?? '', label: name }]}
      confirmText={name}
      requireConfirmInput
      confirmLoading={isPurging}
      onOk={() => {
        if (!ingressGateway) return;
        commitPurge({
          variables: { id: ingressGateway.entityId },
          onCompleted: (_res, errors) => {
            if (errors?.length) {
              showRefusal(errors[0].message);
              return;
            }
            message.success(t('ingressGroup.IngressDeleted'));
            onRequestClose(true);
          },
          onError: (error) => {
            const source = (
              error as { source?: { errors?: Array<{ message: string }> } }
            ).source;
            showRefusal(source?.errors?.[0]?.message ?? getErrorMessage(error));
          },
        });
      }}
      onCancel={() => onRequestClose(false)}
    />
  );
};

export default IngressDeleteModal;
