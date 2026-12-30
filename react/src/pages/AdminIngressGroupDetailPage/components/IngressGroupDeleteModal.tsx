/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { IngressGroupDeleteModalFragment$key } from '../../../__generated__/IngressGroupDeleteModalFragment.graphql';
import type { IngressGroupDeleteModalMutation } from '../../../__generated__/IngressGroupDeleteModalMutation.graphql';
import { App } from '../../../app-shim';
import {
  BAIButton,
  BAIDeleteConfirmModal,
  BAIFlex,
  BAIModal,
  type BAIModalProps,
  BAIText,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

// The server's refusals (`rules.go`), each with the reason shown for it.
const REFUSALS = [
  [
    /default ingress gateway group cannot be deleted/,
    'ingressGroup.DeleteDefault',
  ],
  [/frontend still has an address/, 'ingressGroup.DeleteHasAddressesLater'],
  [
    /an ingress gateway of the ingress gateway group remains/,
    'ingressGroup.DeleteHasIngress',
  ],
] as const;

interface IngressGroupDeleteModalProps extends Omit<
  BAIModalProps,
  | 'title'
  | 'children'
  | 'footer'
  | 'onOk'
  | 'onCancel'
  | 'okText'
  | 'cancelText'
  | 'confirmLoading'
> {
  ingressGatewayGroupFrgmt: IngressGroupDeleteModalFragment$key;
  onRequestClose: () => void;
  onViewAddresses: () => void;
  onDeleted: () => void;
}

const IngressGroupDeleteModal: React.FC<IngressGroupDeleteModalProps> = ({
  ingressGatewayGroupFrgmt,
  onRequestClose,
  onViewAddresses,
  onDeleted,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();

  const group = useFragment(
    graphql`
      fragment IngressGroupDeleteModalFragment on IngressGatewayGroup {
        entityId
        name
        isDefault
        addresses: ingressFrontends {
          totalCount
        }
        ingressGateways {
          totalCount
        }
      }
    `,
    ingressGatewayGroupFrgmt,
  );

  const [commitPurge, isPurging] = useMutation<IngressGroupDeleteModalMutation>(
    graphql`
      mutation IngressGroupDeleteModalMutation($id: UUID!) {
        purgeIngressGatewayGroup(id: $id) {
          id
        }
      }
    `,
  );

  const addressCount = group.addresses.totalCount;
  const reasons = [
    group.isDefault && t('ingressGroup.DeleteDefault'),
    addressCount > 0 &&
      t('ingressGroup.DeleteHasAddresses', { count: addressCount }),
    group.ingressGateways.totalCount > 0 && t('ingressGroup.DeleteHasIngress'),
  ].filter(Boolean) as string[];

  const showRefusal = (text: string) => {
    const refusal = REFUSALS.find(([pattern]) => pattern.test(text));
    message.error(refusal ? t(refusal[1]) : text);
  };

  if (reasons.length > 0) {
    return (
      <BAIModal
        {...modalProps}
        title={t('ingressGroup.CannotDelete', { name: group.name })}
        cancelText={t('button.Close')}
        okText={t('ingressGroup.ViewAddresses')}
        // Only addresses have somewhere to go from here.
        footer={
          addressCount > 0 ? undefined : (
            <BAIFlex justify="end">
              <BAIButton onClick={onRequestClose}>
                {t('button.Close')}
              </BAIButton>
            </BAIFlex>
          )
        }
        onOk={onViewAddresses}
        onCancel={onRequestClose}
      >
        <BAIFlex direction="column" align="start" gap="xs">
          {reasons.map((reason) => (
            <BAIText key={reason}>{reason}</BAIText>
          ))}
        </BAIFlex>
      </BAIModal>
    );
  }

  return (
    <BAIDeleteConfirmModal
      {...modalProps}
      title={t('ingressGroup.DeleteIngressGroup')}
      target={t('ingressGroup.IngressGroup')}
      items={[{ key: group.entityId, label: group.name }]}
      confirmText={group.name}
      requireConfirmInput
      confirmLoading={isPurging}
      onOk={() => {
        commitPurge({
          variables: { id: group.entityId },
          onCompleted: (_res, errors) => {
            if (errors?.length) {
              showRefusal(errors[0].message);
              return;
            }
            message.success(t('ingressGroup.Deleted'));
            onDeleted();
          },
          onError: (error) => {
            const source = (
              error as { source?: { errors?: Array<{ message: string }> } }
            ).source;
            showRefusal(source?.errors?.[0]?.message ?? getErrorMessage(error));
          },
        });
      }}
      onCancel={onRequestClose}
    />
  );
};

export default IngressGroupDeleteModal;
