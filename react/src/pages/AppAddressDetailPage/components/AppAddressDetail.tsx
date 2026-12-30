/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressDetailQuery } from '../../../__generated__/AppAddressDetailQuery.graphql';
import type { AppAddressDetail_frontend$key } from '../../../__generated__/AppAddressDetail_frontend.graphql';
import BAIErrorBoundary from '../../../components/BAIErrorBoundary';
import { isDeploymentTerminationRequested } from '../../../helper/deploymentStatusCategory';
import { useTabQuerySnapshot } from '../../../hooks';
import { useProjectPath } from '../../../hooks/useRouteScope';
import { FRONTEND_STATE_COLORS } from '../../AdminIngressGatewayGroupDetailPage/helper/frontendStateColors';
import AppAddressIngressGatewayTab from './AppAddressIngressGatewayTab';
import AppAddressOverview from './AppAddressOverview';
import AppAddressReleaseModal from './AppAddressReleaseModal';
import AppAddressSettingModal from './AppAddressSettingModal';
import { Heading } from '@lablup/ui-common/Heading';
import {
  BAIBadge,
  BAIButton,
  BAICard,
  BAIFlex,
  BAIUnmountAfterClose,
  isDeploymentInStoppedCategory,
  useToggle,
} from 'backend.ai-ui';
import { PencilIcon, Trash2 } from 'lucide-react';
import { parseAsStringLiteral } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

const tabParser = parseAsStringLiteral([
  'overview',
  'ingress-gateway',
]).withDefault('overview');

interface AppAddressDetailProps {
  frontendFrgmt: AppAddressDetail_frontend$key;
  onUpdated: () => void;
  /** `returnPath` is the target's page, where to go once the address is gone. */
  onReleased: (returnPath: string) => void;
}

const AppAddressDetail: React.FC<AppAddressDetailProps> = ({
  frontendFrgmt,
  onUpdated,
  onReleased,
}) => {
  'use memo';
  const { t } = useTranslation();
  const buildProjectPath = useProjectPath();
  const { currentTab, onTabChange } = useTabQuerySnapshot(tabParser);
  const [isEditing, { toggle: toggleEdit }] = useToggle(false);
  const [isReleasing, { toggle: toggleRelease }] = useToggle(false);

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
        ...AppAddressSettingModal_frontend
        ...AppAddressReleaseModal_frontend
      }
    `,
    frontendFrgmt,
  );
  const isDeployment = frontend.entityType === 'deployment';

  const { ingressGatewayGroup, deployment, session, myHeldPermissions } =
    useLazyLoadQuery<AppAddressDetailQuery>(
      graphql`
        query AppAddressDetailQuery(
          $entityId: UUID!
          $groupId: UUID!
          $isDeployment: Boolean!
        ) {
          ingressGatewayGroup(id: $groupId) @catch(to: NULL) {
            ...AppAddressIngressGatewayTab_group
            ...AppAddressSettingModal_group
          }
          deployment(id: $entityId)
            @include(if: $isDeployment)
            @catch(to: NULL) {
            name
            state
            desiredState
          }
          session(id: $entityId) @skip(if: $isDeployment) @catch(to: NULL) {
            name
          }
          # The server's own decision for a change of the frontend.
          myHeldPermissions(
            input: {
              items: [
                {
                  scopeType: "deployment"
                  scopeId: $entityId
                  entityType: "deployment"
                }
              ]
            }
          ) @include(if: $isDeployment) {
            items {
              permissions
            }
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

  // Only a deployment's address changes here.
  const canManage =
    !!myHeldPermissions?.items[0]?.permissions.includes('UPDATE');
  const isLocked =
    frontend.state === 'RELEASING' ||
    isDeploymentInStoppedCategory(deployment?.state) ||
    isDeploymentTerminationRequested(deployment);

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
        {canManage ? (
          <BAIFlex gap="xs">
            <BAIButton
              icon={<PencilIcon />}
              disabled={isLocked}
              onClick={toggleEdit}
            >
              {t('button.Edit')}
            </BAIButton>
            <BAIButton
              danger
              icon={<Trash2 />}
              disabled={isLocked}
              onClick={toggleRelease}
            >
              {t('appAddress.Release')}
            </BAIButton>
          </BAIFlex>
        ) : null}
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
      <BAIUnmountAfterClose>
        <AppAddressSettingModal
          open={isEditing}
          frontendFrgmt={frontend}
          ingressGatewayGroupFrgmt={ingressGatewayGroup}
          onRequestClose={(success) => {
            toggleEdit();
            if (success) onUpdated();
          }}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <AppAddressReleaseModal
          open={isReleasing}
          frontendFrgmt={frontend}
          onRequestClose={toggleRelease}
          onReleased={() => {
            toggleRelease();
            onReleased(buildProjectPath(`deployments/${frontend.entityId}`));
          }}
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default AppAddressDetail;
