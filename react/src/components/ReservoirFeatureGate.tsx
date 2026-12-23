/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useEffectiveLoginConfig } from '../hooks/useWebUIConfig';
import { Banner } from '@lablup/ui-common/Banner';
import { useTranslation } from 'react-i18next';
import { Outlet } from 'react-router-dom';

/** The artifact reservoir routes: a notice when `enableReservoir` is off. */
const ReservoirFeatureGate: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const { enableReservoir } = useEffectiveLoginConfig();

  if (!enableReservoir) {
    return (
      <Banner
        role="status"
        status="info"
        title={t('general.UnavailableOnServer')}
      />
    );
  }
  return <Outlet />;
};

export default ReservoirFeatureGate;
