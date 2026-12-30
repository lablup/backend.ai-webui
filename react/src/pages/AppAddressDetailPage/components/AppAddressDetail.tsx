/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressDetail_frontend$key } from '../../../__generated__/AppAddressDetail_frontend.graphql';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import { useTabQuerySnapshot } from '../../../hooks';
import { FRONTEND_STATE_COLORS } from '../../AdminIngressGatewayGroupDetailPage/helper/frontendStateColors';
import type { IssuedAccessToken } from './AppAddressAccessTokenModal';
import AppAddressAccessTokensTab from './AppAddressAccessTokensTab';
import AppAddressActions from './AppAddressActions';
import AppAddressIngressGatewayTab from './AppAddressIngressGatewayTab';
import AppAddressOverview from './AppAddressOverview';
import { Heading } from '@lablup/ui-common/Heading';
import { BAIBadge, BAICard, BAIFlex, BAISkeleton } from 'backend.ai-ui';
import { parseAsStringLiteral } from 'nuqs';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

const tabParser = parseAsStringLiteral([
  'overview',
  'access-tokens',
  'ingress-gateway',
]).withDefault('overview');

interface AppAddressDetailProps {
  frontendFrgmt: AppAddressDetail_frontend$key;
  onUpdated: () => void;
  /** `returnPath` is the target's page, where to go once the address is gone. */
  onReleased: (returnPath: string) => void;
  onTokenIssued: (issued: IssuedAccessToken) => void;
}

const AppAddressDetail: React.FC<AppAddressDetailProps> = ({
  frontendFrgmt,
  onUpdated,
  onReleased,
  onTokenIssued,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { currentTab, onTabChange } = useTabQuerySnapshot(tabParser);

  const frontend = useFragment(
    graphql`
      fragment AppAddressDetail_frontend on IngressFrontend {
        entityType
        subdomain
        state
        ...AppAddressOverview_frontend
        ...AppAddressAccessTokensTab_frontend
        ...AppAddressIngressGatewayTab_frontend
        ...AppAddressActions_frontend
      }
    `,
    frontendFrgmt,
  );
  const isDeployment = frontend.entityType === 'deployment';

  return (
    <>
      <BAIFlex justify="between" wrap="wrap" gap="sm">
        <BAIFlex gap="sm">
          <Heading level={3}>{frontend.subdomain}</Heading>
          <BAIBadge
            color={FRONTEND_STATE_COLORS[frontend.state]}
            text={t(`ingressGatewayGroup.State_${frontend.state}`)}
          />
        </BAIFlex>
        {/* No button shows until the permission is known. */}
        {isDeployment ? (
          <Suspense fallback={null}>
            <AppAddressActions
              frontendFrgmt={frontend}
              onUpdated={onUpdated}
              onReleased={onReleased}
            />
          </Suspense>
        ) : null}
      </BAIFlex>
      <BAICard
        activeTabKey={currentTab}
        onTabChange={onTabChange}
        tabList={[
          { key: 'overview', label: t('deployment.tab.Overview') },
          { key: 'access-tokens', label: t('appAddress.AccessTokens') },
          {
            key: 'ingress-gateway',
            label: t('ingressGatewayGroup.IngressGateways'),
          },
        ]}
      >
        <BAIErrorBoundary key={currentTab}>
          <Suspense fallback={<BAISkeleton />}>
            {currentTab === 'overview' ? (
              <AppAddressOverview frontendFrgmt={frontend} />
            ) : currentTab === 'access-tokens' ? (
              <AppAddressAccessTokensTab
                frontendFrgmt={frontend}
                onTokenIssued={onTokenIssued}
              />
            ) : (
              <AppAddressIngressGatewayTab frontendFrgmt={frontend} />
            )}
          </Suspense>
        </BAIErrorBoundary>
      </BAICard>
    </>
  );
};

export default AppAddressDetail;
