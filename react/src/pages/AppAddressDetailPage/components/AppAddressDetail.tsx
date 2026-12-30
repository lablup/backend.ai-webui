/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressDetailQuery } from '../../../__generated__/AppAddressDetailQuery.graphql';
import type { AppAddressDetail_frontend$key } from '../../../__generated__/AppAddressDetail_frontend.graphql';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import { useTabQuerySnapshot } from '../../../hooks';
import { FRONTEND_STATE_COLORS } from '../../AdminIngressGatewayGroupDetailPage/helper/frontendStateColors';
import AppAddressIngressGatewayTab from './AppAddressIngressGatewayTab';
import AppAddressOverview from './AppAddressOverview';
import { Heading } from '@lablup/ui-common/Heading';
import { BAIBadge, BAICard, BAIFlex } from 'backend.ai-ui';
import { parseAsStringLiteral } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

const tabParser = parseAsStringLiteral([
  'overview',
  'ingress-gateway',
]).withDefault('overview');

interface AppAddressDetailProps {
  frontendFrgmt: AppAddressDetail_frontend$key;
}

const AppAddressDetail: React.FC<AppAddressDetailProps> = ({
  frontendFrgmt,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { currentTab, onTabChange } = useTabQuerySnapshot(tabParser);

  const frontend = useFragment(
    graphql`
      fragment AppAddressDetail_frontend on IngressFrontend {
        entityType
        entityId
        ingressGatewayGroupId
        subdomain
        state
        ...AppAddressOverview_frontend
        ...AppAddressIngressGatewayTab_frontend
      }
    `,
    frontendFrgmt,
  );
  const isDeployment = frontend.entityType === 'deployment';

  const { ingressGatewayGroup, deployment, session } =
    useLazyLoadQuery<AppAddressDetailQuery>(
      graphql`
        query AppAddressDetailQuery(
          $entityId: UUID!
          $groupId: UUID!
          $isDeployment: Boolean!
        ) {
          ingressGatewayGroup(id: $groupId) @catch(to: NULL) {
            ...AppAddressIngressGatewayTab_group
          }
          deployment(id: $entityId)
            @include(if: $isDeployment)
            @catch(to: NULL) {
            name
          }
          session(id: $entityId) @skip(if: $isDeployment) @catch(to: NULL) {
            name
          }
        }
      `,
      {
        entityId: frontend.entityId,
        groupId: frontend.ingressGatewayGroupId,
        isDeployment,
      },
      { fetchPolicy: 'store-and-network' },
    );

  return (
    <>
      <BAIFlex gap="sm" wrap="wrap">
        <Heading level={3}>{frontend.subdomain}</Heading>
        <BAIBadge
          color={FRONTEND_STATE_COLORS[frontend.state]}
          text={t(`ingressGatewayGroup.State_${frontend.state}`)}
        />
      </BAIFlex>
      <BAICard
        activeTabKey={currentTab}
        onTabChange={onTabChange}
        tabList={[
          { key: 'overview', label: t('deployment.tab.Overview') },
          {
            key: 'ingress-gateway',
            label: t('ingressGatewayGroup.IngressGateways'),
          },
        ]}
      >
        <BAIErrorBoundary key={currentTab}>
          {currentTab === 'overview' ? (
            <AppAddressOverview
              frontendFrgmt={frontend}
              targetName={(isDeployment ? deployment : session)?.name}
            />
          ) : (
            <AppAddressIngressGatewayTab
              frontendFrgmt={frontend}
              ingressGatewayGroupFrgmt={ingressGatewayGroup}
            />
          )}
        </BAIErrorBoundary>
      </BAICard>
    </>
  );
};

export default AppAddressDetail;
