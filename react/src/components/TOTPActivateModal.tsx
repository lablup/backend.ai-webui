/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { TOTPActivateModalFragment$key } from '../__generated__/TOTPActivateModalFragment.graphql';
import { App } from '../app-shim';
import { Form, FormInstance } from '../form-engine';
import { getTotpActivationErrorMessageKey } from '../helper/totpErrorType';
import { useSuspendedBackendaiClient } from '../hooks';
import { Spinner } from '@lablup/ui-common/Spinner';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIModal,
  BAIModalProps,
  BAIFlex,
  BAIText,
  BAITextInput,
  useTanMutation,
  useTanQuery,
} from 'backend.ai-ui';
import { QRCodeSVG } from 'qrcode.react';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

export type TOTPActivateFormData = {
  otp: number;
};

export interface TOTPActivateModalProps extends BAIModalProps {
  userFrgmt?: TOTPActivateModalFragment$key | null;
  onRequestClose: (success?: boolean) => void;
}

const TOTPActivateModal: React.FC<TOTPActivateModalProps> = ({
  userFrgmt = null,
  onRequestClose,
  ...baiModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  // Static `message` from antd -> the app-shim's `App.useApp()` bridge.
  const { message } = App.useApp();
  const formRef = useRef<FormInstance<TOTPActivateFormData>>(null);

  const user = useFragment(
    graphql`
      fragment TOTPActivateModalFragment on UserV2 {
        basicInfo {
          email
        }
        security {
          totpActivated
            @skipOnClient(if: $isNotSupportTotp)
            @skip(if: $isNotSupportTotp)
        }
      }
    `,
    userFrgmt,
  );

  const baiClient = useSuspendedBackendaiClient();

  const initializedTotp = useTanQuery<{
    totp_key: string;
    totp_uri: string;
  }>({
    queryKey: ['initialize_totp', baiClient?.email, baiModalProps.open],
    queryFn: () => {
      return user?.basicInfo?.email === baiClient?.email &&
        !user?.security?.totpActivated &&
        baiModalProps.open
        ? baiClient.initialize_totp()
        : null;
    },
    staleTime: 1000,
  });

  const mutationToActivateTotp = useTanMutation({
    mutationFn: (values: TOTPActivateFormData) => {
      return baiClient.activate_totp(values.otp);
    },
  });

  const _onOk = () => {
    formRef.current
      ?.validateFields()
      .then((values) => {
        mutationToActivateTotp.mutate(values, {
          onSuccess: () => {
            message.success(t('totp.TotpSetupCompleted'));
            onRequestClose(true);
          },
          onError: (error) => {
            message.error(t(getTotpActivationErrorMessageKey(error)));
          },
        });
      })
      .catch(() => {});
  };

  return (
    <BAIModal
      title={t('webui.menu.SetupTotp')}
      maskClosable={false}
      confirmLoading={mutationToActivateTotp.isPending}
      onOk={_onOk}
      onCancel={() => {
        onRequestClose();
      }}
      {...baiModalProps}
    >
      {initializedTotp.isLoading ? (
        <BAIFlex justify="center" direction="row">
          {/* MAPPING §3.14: a bare `Spin` indicator is `Spinner`. */}
          <Spinner />
        </BAIFlex>
      ) : !initializedTotp.data ? (
        <BAIFlex justify="center" direction="row">
          {t('totp.TotpSetupNotAvailable')}
        </BAIFlex>
      ) : (
        <TOTPActivateForm
          ref={formRef}
          totp_uri={initializedTotp.data.totp_uri}
          totp_key={initializedTotp.data.totp_key}
        />
      )}
    </BAIModal>
  );
};

interface TOTPActiveFormProps {
  totp_uri: string;
  totp_key: string;
  ref: React.Ref<FormInstance<TOTPActivateFormData>>;
}
export const TOTPActivateForm: React.FC<TOTPActiveFormProps> = ({
  totp_uri,
  totp_key,
  ref,
}) => {
  'use memo';
  const { token } = useTheme();
  const { t } = useTranslation();
  return (
    <>
      {t('totp.ScanQRToEnable')}
      <BAIFlex
        justify="center"
        style={{ margin: token('--spacing-3'), gap: token('--spacing-4') }}
      >
        {/* Black on white in both modes: a phone camera cannot read a themed QR. */}
        <QRCodeSVG
          value={totp_uri}
          size={160}
          marginSize={2}
          bgColor="#ffffff"
          fgColor="#000000"
        />
      </BAIFlex>
      {t('totp.TypeInAuthKey')}
      <BAIFlex
        justify="center"
        style={{ margin: token('--spacing-3'), gap: token('--spacing-4') }}
      >
        <BAIText code copyable>
          {totp_key}
        </BAIText>
      </BAIFlex>
      {t('totp.EnterConfirmationCode')}
      <Form ref={ref} preserve={false} validateTrigger={['onChange', 'onBlur']}>
        <BAIFlex
          justify="center"
          style={{ margin: token('--spacing-3'), gap: token('--spacing-4') }}
        >
          <Form.Item
            name="otp"
            rules={[
              {
                required: true,
                message: t('totp.RequireOTP'),
              },
              {
                pattern: /^[0-9]+$/,
                message: t('general.validation.NumbersOnly'),
              },
            ]}
          >
            <BAITextInput
              aria-label={t('totp.EnterConfirmationCode')}
              size="lg"
              width={200}
              htmlName="otp"
            />
          </Form.Item>
        </BAIFlex>
      </Form>
    </>
  );
};

export default TOTPActivateModal;
