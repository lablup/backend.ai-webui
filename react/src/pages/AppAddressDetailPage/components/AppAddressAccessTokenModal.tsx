/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { BAIFlex, BAIModal, type BAIModalProps, BAIText } from 'backend.ai-ui';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

/** A new token and its text, which the server answers once. */
export interface IssuedAccessToken {
  token: string;
  expiresAt?: string | null;
}

interface AppAddressAccessTokenModalProps extends Omit<
  BAIModalProps,
  'title' | 'children' | 'onCancel' | 'footer'
> {
  issued: IssuedAccessToken | null;
  onRequestClose: () => void;
}

const AppAddressAccessTokenModal: React.FC<AppAddressAccessTokenModalProps> = ({
  issued,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();

  return (
    <BAIModal
      {...modalProps}
      title={t('deployment.accessToken.Token')}
      onCancel={onRequestClose}
      // A stray click would lose the token for good.
      maskClosable={false}
      footer={null}
    >
      {issued ? (
        <BAIFlex direction="column" align="stretch" gap="sm">
          <BAIText>{t('appAddress.TokenCreated')}</BAIText>
          {/* No truncation tooltip: it would show the secret on hover. */}
          <BAIText
            copyable={{ text: issued.token }}
            ellipsis
            code
            className="ph-no-capture"
          >
            {issued.token}
          </BAIText>
          {issued.expiresAt ? (
            <BAIText type="secondary">
              {`${t('deployment.accessToken.Expiration')}: ${dayjs(
                issued.expiresAt,
              ).format('ll LT')}`}
            </BAIText>
          ) : null}
        </BAIFlex>
      ) : null}
    </BAIModal>
  );
};

export default AppAddressAccessTokenModal;
