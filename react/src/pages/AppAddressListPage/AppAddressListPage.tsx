/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useTabQuerySnapshot } from '../../hooks';
import { useUrlProjectValidity } from '../../hooks/useUrlProjectValidity';
import AppAddressAccessTokenModal, {
  type IssuedAccessToken,
} from '../AppAddressDetailPage/components/AppAddressAccessTokenModal';
import AppAddressInvitationAlert from './components/AppAddressInvitationAlert';
import AppAddressSharedTab from './components/AppAddressSharedTab';
import AppAddressTab from './components/AppAddressTab';
import AppAddressTokenTab from './components/AppAddressTokenTab';
import {
  BAIButton,
  BAICard,
  BAIFlex,
  BAIUnmountAfterClose,
} from 'backend.ai-ui';
import { parseAsStringLiteral } from 'nuqs';
import { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

const tabParser = parseAsStringLiteral([
  'addresses',
  'access-tokens',
  'shared',
]).withDefault('addresses');

const AppAddressListPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const { projectName } = useParams<{ projectName: string }>();
  // The URL keeps its page across a project switch, and so do the hidden tabs.
  const { currentTab, onTabChange } = useTabQuerySnapshot(tabParser, {
    pageScope: projectName,
  });

  const projectId = useUrlProjectValidity().resolvedId ?? '';
  // The project the issue dialog was opened in. A switch of the project or of
  // the tab closes it.
  const [issuingIn, setIssuingIn] = useState<string | null>(null);
  if (
    issuingIn !== null &&
    (issuingIn !== projectId || currentTab !== 'access-tokens')
  ) {
    setIssuingIn(null);
  }
  // Held here: nothing but the reader closes the only view of a token.
  const [issuedToken, setIssuedToken] = useState<IssuedAccessToken | null>(
    null,
  );

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      {projectId ? (
        <Suspense fallback={null}>
          <AppAddressInvitationAlert projectId={projectId} />
        </Suspense>
      ) : null}
      <BAICard
        title={t('appAddress.AppAddresses')}
        activeTabKey={currentTab}
        onTabChange={onTabChange}
        tabList={[
          { key: 'addresses', label: t('ingressGatewayGroup.Addresses') },
          { key: 'access-tokens', label: t('appAddress.AccessTokens') },
          { key: 'shared', label: t('appAddress.SharedApps') },
        ]}
        extra={
          currentTab === 'access-tokens' ? (
            <BAIButton type="primary" onClick={() => setIssuingIn(projectId)}>
              {t('appAddress.CreateToken')}
            </BAIButton>
          ) : null
        }
      >
        {currentTab === 'addresses' ? (
          <AppAddressTab />
        ) : currentTab === 'shared' ? (
          <AppAddressSharedTab />
        ) : (
          <AppAddressTokenTab
            isIssuing={issuingIn !== null}
            onIssueClose={() => setIssuingIn(null)}
            onTokenIssued={setIssuedToken}
          />
        )}
        <BAIUnmountAfterClose>
          <AppAddressAccessTokenModal
            open={!!issuedToken}
            issued={issuedToken}
            onRequestClose={() => setIssuedToken(null)}
          />
        </BAIUnmountAfterClose>
      </BAICard>
    </BAIFlex>
  );
};

export default AppAddressListPage;
