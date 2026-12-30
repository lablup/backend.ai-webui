/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressReleaseModalMutation } from '../../../__generated__/AppAddressReleaseModalMutation.graphql';
import type { AppAddressReleaseModal_frontend$key } from '../../../__generated__/AppAddressReleaseModal_frontend.graphql';
import { App } from '../../../app-shim';
import {
  BAIDeleteConfirmModal,
  type BAIModalProps,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

interface AppAddressReleaseModalProps extends Omit<
  BAIModalProps,
  | 'title'
  | 'children'
  | 'onOk'
  | 'onCancel'
  | 'okText'
  | 'cancelText'
  | 'confirmLoading'
> {
  frontendFrgmt: AppAddressReleaseModal_frontend$key;
  onRequestClose: () => void;
  onReleased: () => void;
}

const AppAddressReleaseModal: React.FC<AppAddressReleaseModalProps> = ({
  frontendFrgmt,
  onRequestClose,
  onReleased,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();

  const frontend = useFragment(
    graphql`
      fragment AppAddressReleaseModal_frontend on IngressFrontend {
        fieldId
        subdomain
        ingressGatewayGroupPurpose
      }
    `,
    frontendFrgmt,
  );

  const [commitPurge, isPurging] = useMutation<AppAddressReleaseModalMutation>(
    graphql`
      mutation AppAddressReleaseModalMutation($id: UUID!) {
        purgeIngressFrontend(id: $id) {
          fieldId
          state
        }
      }
    `,
  );

  return (
    <BAIDeleteConfirmModal
      {...modalProps}
      title={t('appAddress.ReleaseAddress')}
      okText={t('appAddress.Release')}
      description={
        frontend.ingressGatewayGroupPurpose === 'AUTHENTICATED'
          ? `${t('appAddress.ReleaseDescription')} ${t('appAddress.ReleaseKeepsTokens')}`
          : t('appAddress.ReleaseDescription')
      }
      items={[{ key: frontend.fieldId, label: frontend.subdomain }]}
      confirmText={frontend.subdomain}
      requireConfirmInput
      confirmLoading={isPurging}
      onOk={() => {
        commitPurge({
          variables: { id: frontend.fieldId },
          onCompleted: (_res, errors) => {
            if (errors?.length) {
              message.error(errors[0].message);
              return;
            }
            message.success(t('appAddress.Released'));
            onReleased();
          },
          onError: (error) => {
            message.error(getErrorMessage(error));
          },
        });
      }}
      onCancel={onRequestClose}
    />
  );
};

export default AppAddressReleaseModal;
