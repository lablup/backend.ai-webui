/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { CSSTokenVariables } from '../../components/MainLayout/MainLayout';
import { Banner } from '@lablup/ui-common/Banner';
import React from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Renders outside MainLayout (no sidebar). The v2 server has no API behind
 * this page, so it only says so.
 */
const EmailVerificationPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  return (
    <>
      <CSSTokenVariables />
      <Banner
        role="status"
        title={t('general.UnavailableOnServer')}
        status="info"
      />
    </>
  );
};

export default EmailVerificationPage;
