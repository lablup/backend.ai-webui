/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useTabQuerySnapshot } from '../../hooks';
import AppAddressTab from './components/AppAddressTab';
import AppAddressTokenTab from './components/AppAddressTokenTab';
import { BAICard } from 'backend.ai-ui';
import { parseAsStringLiteral } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

const tabParser = parseAsStringLiteral([
  'addresses',
  'access-tokens',
]).withDefault('addresses');

const AppAddressListPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const { projectName } = useParams<{ projectName: string }>();
  // The URL keeps its page across a project switch, and so do the hidden tabs.
  const { currentTab, onTabChange } = useTabQuerySnapshot(tabParser, {
    pageScope: projectName,
  });

  return (
    <BAICard
      title={t('appAddress.AppAddresses')}
      activeTabKey={currentTab}
      onTabChange={onTabChange}
      tabList={[
        { key: 'addresses', label: t('ingressGatewayGroup.Addresses') },
        { key: 'access-tokens', label: t('appAddress.AccessTokens') },
      ]}
    >
      {currentTab === 'addresses' ? <AppAddressTab /> : <AppAddressTokenTab />}
    </BAICard>
  );
};

export default AppAddressListPage;
