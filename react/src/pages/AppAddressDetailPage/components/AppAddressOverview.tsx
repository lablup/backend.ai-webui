/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressOverview_frontend$key } from '../../../__generated__/AppAddressOverview_frontend.graphql';
import { useProjectPath } from '../../../hooks/useRouteScope';
import { Link } from '@lablup/ui-common/Link';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIAlert,
  BAIFlex,
  BAILink,
  BAIMetadataList,
  BAIText,
} from 'backend.ai-ui';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment } from 'react-relay';

interface AppAddressOverviewProps {
  frontendFrgmt: AppAddressOverview_frontend$key;
  /** `undefined` when the target cannot be read. */
  targetName?: string | null;
}

const AppAddressOverview: React.FC<AppAddressOverviewProps> = ({
  frontendFrgmt,
  targetName,
}) => {
  'use memo';
  const { t } = useTranslation();
  const buildProjectPath = useProjectPath();

  const frontend = useFragment(
    graphql`
      fragment AppAddressOverview_frontend on IngressFrontend {
        entityType
        entityId
        appName
        targetPort
        ingressGatewayGroupPurpose
        port
        url
        state
        failureReason
      }
    `,
    frontendFrgmt,
  );
  const isDeployment = frontend.entityType === 'deployment';

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      {/* The URL is the previous one until the change is written. */}
      {frontend.state === 'PENDING' && frontend.url ? (
        <BAIAlert
          type="info"
          showIcon
          title={t('appAddress.PreviousAddressNotice')}
        />
      ) : null}
      {frontend.url ? (
        <BAIText copyable={{ text: frontend.url }}>
          <Link href={frontend.url} isExternalLink>
            {frontend.url}
          </Link>
        </BAIText>
      ) : (
        <BAIText type="secondary">{t('ingressGatewayGroup.NoAddress')}</BAIText>
      )}
      <BAIMetadataList>
        <MetadataListItem label={t('ingressGatewayGroup.Target')}>
          <BAILink
            to={buildProjectPath(
              `${isDeployment ? 'deployments' : 'session'}/${frontend.entityId}`,
            )}
          >
            {targetName ?? frontend.entityId}
          </BAILink>
          {', '}
          {isDeployment
            ? t('ingressGatewayGroup.Deployment')
            : t('ingressGatewayGroup.Session')}
        </MetadataListItem>
        <MetadataListItem label={t('appAddress.TargetPort')}>
          {isDeployment
            ? (frontend.targetPort ?? t('appAddress.FirstPortOfRevision'))
            : (frontend.appName ?? '-')}
        </MetadataListItem>
        <MetadataListItem label={t('appAddress.Access')}>
          <Token
            color={
              frontend.ingressGatewayGroupPurpose === 'PUBLIC'
                ? 'yellow'
                : 'default'
            }
            label={
              frontend.ingressGatewayGroupPurpose === 'PUBLIC'
                ? t('ingressGatewayGroup.Public')
                : t('ingressGatewayGroup.Authenticated')
            }
          />
        </MetadataListItem>
        <MetadataListItem label={t('appAddress.Port')}>
          {frontend.port}
        </MetadataListItem>
        <MetadataListItem label={t('ingressGatewayGroup.Status')}>
          {t(`ingressGatewayGroup.State_${frontend.state}`)}
        </MetadataListItem>
        {frontend.state === 'FAILED' && frontend.failureReason ? (
          <MetadataListItem label={t('ingressGatewayGroup.Reason')}>
            <BAIText type="danger">{frontend.failureReason}</BAIText>
          </MetadataListItem>
        ) : null}
      </BAIMetadataList>
      {frontend.ingressGatewayGroupPurpose === 'AUTHENTICATED' ? (
        <BAIText type="secondary">{t('appAddress.AccessGuide')}</BAIText>
      ) : null}
    </BAIFlex>
  );
};

export default AppAddressOverview;
