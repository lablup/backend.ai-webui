/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Form, FormInstance } from '../form-engine';
import { useTheme } from '@lablup/ui-common/theme';
import { BAIFlex, BAIText, BAITextInput } from 'backend.ai-ui';
// PILOT-DECISION (p3-w3b): antd `QRCode` was the last antd RENDER in this
// file. MAPPING.md §2 grades it **NONE** — neither Astryx core nor lab ships
// a QR renderer — so closing it meant adopting a dependency. `qrcode.react`
// is the one taken: 4.2.0, ISC, ZERO runtime dependencies, 115 KB unpacked,
// published 2024-12-11 and therefore already past `minimumReleaseAge`
// (no `minimumReleaseAgeExclude` entry needed). Catalogued in
// `pnpm-workspace.yaml` like every other shared dep.
import { QRCodeSVG } from 'qrcode.react';
import React from 'react';
import { useTranslation } from 'react-i18next';

export type TOTPActivateFormData = {
  otp: string;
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
        {/* PILOT-DECISION: the QR is pinned to literal black-on-white in
            BOTH modes rather than themed. That is a scanner-contrast
            requirement, not a styling choice — antd's `QRCode` defaulted to a
            TRANSPARENT background, which over the dark-mode dialog surface
            renders black modules on near-black and is unreadable by a phone
            camera. `marginSize` keeps the mandatory quiet zone. Size 160
            matches antd's default so the modal's layout is unchanged. */}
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
            {/* PILOT-DECISION (kept from wave 2): antd `Input.OTP` is
                MAPPING §3.6 **NONE** — Astryx has no segmented
                one-time-code control, and rebuilding the six-box widget
                (per-box focus movement, paste splitting, backspace
                traversal) is precisely the antd-equivalence reflex the
                simplicity policy forbids. It becomes one `TextInput`, and
                its `inputMode="numeric"` / `maxLength` /
                `autoComplete="one-time-code"` hints are dropped because
                `TextInputProps` is a closed surface with no raw-attribute
                passthrough; the `Form.Item` rules above already enforce
                required + digits-only. */}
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
