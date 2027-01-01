/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressOverviewQuery } from '../../../__generated__/AppAddressOverviewQuery.graphql';
import type { AppAddressOverview_frontend$key } from '../../../__generated__/AppAddressOverview_frontend.graphql';
import { isAppSignInAsAdmin } from '../../../helper/actAsAppSignIn';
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
import { compact } from 'lodash-es';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

interface AppAddressOverviewProps {
  frontendFrgmt: AppAddressOverview_frontend$key;
}

const AppAddressOverview: React.FC<AppAddressOverviewProps> = ({
  frontendFrgmt,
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
        ingressGatewayGroupName
        ingressGatewayGroupPurpose
        port
        url
        state
        failureReason
        previousAddress {
          ingressGatewayGroupName
          ingressGatewayGroupPurpose
          port
        }
      }
    `,
    frontendFrgmt,
  );
  const isDeployment = frontend.entityType === 'deployment';
  const { previousAddress } = frontend;
  // The group of the address that is open.
  const openPurpose = (previousAddress ?? frontend).ingressGatewayGroupPurpose;
  const isAsAdmin = isAppSignInAsAdmin(frontend);
  // The values below are the new address's, unless a release dropped it.
  const isReleasing = frontend.state === 'RELEASING';
  const shown = isReleasing ? (previousAddress ?? frontend) : frontend;

  const { deployment, session } = useLazyLoadQuery<AppAddressOverviewQuery>(
    graphql`
      query AppAddressOverviewQuery($entityId: UUID!, $isDeployment: Boolean!) {
        deployment(id: $entityId) @include(if: $isDeployment) @catch(to: NULL) {
          name
        }
        session(id: $entityId) @skip(if: $isDeployment) @catch(to: NULL) {
          name
        }
      }
    `,
    { entityId: frontend.entityId, isDeployment },
    { fetchPolicy: 'store-and-network' },
  );
  // Nullish when the target cannot be read, so there is no page to link to.
  const target = isDeployment ? deployment : session;

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      {previousAddress ? (
        <BAIAlert
          type={frontend.state === 'FAILED' ? 'warning' : 'info'}
          showIcon
          title={
            frontend.state === 'FAILED'
              ? t('appAddress.ChangeNotAppliedPreviousKept')
              : isReleasing
                ? undefined
                : t('appAddress.PreviousAddressNotice')
          }
          description={compact([
            t('appAddress.PreviousAddressOf', {
              group: previousAddress.ingressGatewayGroupName,
              access:
                previousAddress.ingressGatewayGroupPurpose === 'PUBLIC'
                  ? t('ingressGatewayGroup.Public')
                  : t('ingressGatewayGroup.Authenticated'),
            }),
            !isReleasing &&
              t('appAddress.NewAddressValues', {
                group: frontend.ingressGatewayGroupName,
              }),
          ]).join(' ')}
        />
      ) : null}
      {/* A write fails without an edit too, so reachability is not claimed. */}
      {!previousAddress && frontend.state === 'FAILED' && frontend.url ? (
        <BAIAlert
          type="warning"
          showIcon
          title={t('appAddress.ChangeNotApplied')}
        />
      ) : null}
      {frontend.url ? (
        <BAIFlex direction="column" align="start">
          <BAIText copyable={{ text: frontend.url }}>
            {isAsAdmin ? (
              frontend.url
            ) : (
              <Link href={frontend.url} isExternalLink>
                {frontend.url}
              </Link>
            )}
          </BAIText>
          {isAsAdmin ? (
            <BAIText type="secondary">{t('actAs.AppSignsInAsAdmin')}</BAIText>
          ) : null}
        </BAIFlex>
      ) : (
        <BAIText type="secondary">{t('ingressGatewayGroup.NoAddress')}</BAIText>
      )}
      <BAIMetadataList>
        <MetadataListItem label={t('ingressGatewayGroup.Target')}>
          {target ? (
            <BAILink
              to={buildProjectPath(
                `${isDeployment ? 'deployments' : 'session'}/${frontend.entityId}`,
              )}
            >
              {target.name ?? frontend.entityId}
            </BAILink>
          ) : (
            frontend.entityId
          )}
          {', '}
          {isDeployment
            ? t('ingressGatewayGroup.Deployment')
            : t('ingressGatewayGroup.Session')}
        </MetadataListItem>
        {/* A session's address is for one of its apps, not a port number. */}
        <MetadataListItem
          label={
            isDeployment ? t('appAddress.TargetPort') : t('appAddress.App')
          }
        >
          {isDeployment
            ? (frontend.targetPort ?? t('appAddress.FirstPortOfRevision'))
            : (frontend.appName ?? '-')}
        </MetadataListItem>
        <MetadataListItem label={t('appAddress.Access')}>
          <Token
            color={
              shown.ingressGatewayGroupPurpose === 'PUBLIC'
                ? 'yellow'
                : 'default'
            }
            label={
              shown.ingressGatewayGroupPurpose === 'PUBLIC'
                ? t('ingressGatewayGroup.Public')
                : t('ingressGatewayGroup.Authenticated')
            }
          />
        </MetadataListItem>
        <MetadataListItem label={t('appAddress.Port')}>
          {shown.port}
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
      {openPurpose === 'AUTHENTICATED' ? (
        <BAIText type="secondary">{t('appAddress.AccessGuide')}</BAIText>
      ) : null}
    </BAIFlex>
  );
};

export default AppAddressOverview;
