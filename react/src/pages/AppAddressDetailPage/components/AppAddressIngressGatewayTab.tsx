/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressIngressGatewayTabQuery } from '../../../__generated__/AppAddressIngressGatewayTabQuery.graphql';
import type { AppAddressIngressGatewayTab_frontend$key } from '../../../__generated__/AppAddressIngressGatewayTab_frontend.graphql';
import { formatPorts } from '../../AdminIngressGatewayGroupListPage/helper/ingressGatewayGroupRules';
import { HTTPS_DEFAULT_PORT } from '../helper/ports';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Token } from '@lablup/ui-common/Token';
import { BAIFlex, BAIMetadataList, BAIText } from 'backend.ai-ui';
import { uniq } from 'lodash-es';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

interface AppAddressIngressGatewayTabProps {
  frontendFrgmt: AppAddressIngressGatewayTab_frontend$key;
}

const AppAddressIngressGatewayTab: React.FC<
  AppAddressIngressGatewayTabProps
> = ({ frontendFrgmt }) => {
  'use memo';
  const { t } = useTranslation();

  const frontend = useFragment(
    graphql`
      fragment AppAddressIngressGatewayTab_frontend on IngressFrontend {
        entityType
        ingressGatewayGroupId
        ingressGatewayGroupName
        ingressGatewayGroupPurpose
        ingressGatewayGroupNetwork
        ingressGateway {
          kind
        }
      }
    `,
    frontendFrgmt,
  );
  const { ingressGatewayGroup: group } =
    useLazyLoadQuery<AppAddressIngressGatewayTabQuery>(
      graphql`
        query AppAddressIngressGatewayTabQuery($groupId: UUID!) {
          ingressGatewayGroup(id: $groupId) @catch(to: NULL) {
            wildcardDomain
            httpsPorts
            tcpPorts
            allowedClientIps
          }
        }
      `,
      { groupId: frontend.ingressGatewayGroupId },
      { fetchPolicy: 'store-and-network' },
    );

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIMetadataList>
        <MetadataListItem label={t('ingressGatewayGroup.IngressGatewayGroup')}>
          {frontend.ingressGatewayGroupName}
        </MetadataListItem>
        <MetadataListItem label={t('ingressGatewayGroup.Purpose')}>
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
        <MetadataListItem label={t('ingressGatewayGroup.Network')}>
          {frontend.ingressGatewayGroupNetwork === 'INTERNAL'
            ? t('ingressGatewayGroup.Internal')
            : t('ingressGatewayGroup.External')}
        </MetadataListItem>
        {group ? (
          <>
            <MetadataListItem label={t('ingressGatewayGroup.Domain')}>
              {group.wildcardDomain
                ? `*.${group.wildcardDomain}`
                : t('ingressGatewayGroup.NotSet')}
            </MetadataListItem>
            <MetadataListItem label={t('appAddress.PortRange')}>
              {/* A deployment takes HTTPS listeners only. */}
              {formatPorts(
                uniq([
                  HTTPS_DEFAULT_PORT,
                  ...group.httpsPorts,
                  ...(frontend.entityType === 'deployment'
                    ? []
                    : group.tcpPorts),
                ]),
              )}
            </MetadataListItem>
            <MetadataListItem label={t('ingressGatewayGroup.AllowedClientIps')}>
              {group.allowedClientIps.join(', ') ||
                t('ingressGatewayGroup.NoRestriction')}
            </MetadataListItem>
          </>
        ) : frontend.ingressGateway ? (
          <MetadataListItem label={t('ingressGatewayGroup.Kind')}>
            {frontend.ingressGateway.kind === 'kubernetes'
              ? 'Kubernetes'
              : frontend.ingressGateway.kind}
          </MetadataListItem>
        ) : null}
      </BAIMetadataList>
      <BAIText type="secondary">{t('appAddress.GroupManagedNote')}</BAIText>
    </BAIFlex>
  );
};

export default AppAddressIngressGatewayTab;
