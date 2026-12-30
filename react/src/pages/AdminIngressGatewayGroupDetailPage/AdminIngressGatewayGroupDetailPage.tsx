/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AdminIngressGatewayGroupDetailPageDeleteCheckQuery } from '../../__generated__/AdminIngressGatewayGroupDetailPageDeleteCheckQuery.graphql';
import type { AdminIngressGatewayGroupDetailPageQuery } from '../../__generated__/AdminIngressGatewayGroupDetailPageQuery.graphql';
import { App } from '../../app-shim';
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import { buildPath } from '../../helper/pathBuilder';
import { useTabQuerySnapshot, useWebUINavigate } from '../../hooks';
import IngressGatewayGroupSettingModal from '../AdminIngressGatewayGroupListPage/components/IngressGatewayGroupSettingModal';
import { formatPorts } from '../AdminIngressGatewayGroupListPage/helper/ingressGatewayGroupRules';
import IngressGatewayGroupAddressList from './components/IngressGatewayGroupAddressList';
import IngressGatewayGroupAllowList from './components/IngressGatewayGroupAllowList';
import IngressGatewayGroupDeleteModal from './components/IngressGatewayGroupDeleteModal';
import IngressGatewayGroupIngressGatewayList from './components/IngressGatewayGroupIngressGatewayList';
import { Heading } from '@lablup/ui-common/Heading';
import { MetadataListItem } from '@lablup/ui-common/MetadataList';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIAlert,
  BAIButton,
  BAICard,
  BAIFetchKeyButton,
  BAIFlex,
  BAIMetadataList,
  BAISkeleton,
  BAITabCountBadge,
  BAIUnmountAfterClose,
  isValidUUID,
  useErrorMessageResolver,
  useFetchKey,
  useToggle,
  INITIAL_FETCH_KEY,
} from 'backend.ai-ui';
import { PencilIcon, Trash2 } from 'lucide-react';
import { parseAsStringLiteral } from 'nuqs';
import { Suspense, useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';
import { useParams } from 'react-router-dom';

const tabParser = parseAsStringLiteral([
  'ingressGateways',
  'allow',
  'addresses',
]).withDefault('ingressGateways');

const AdminIngressGatewayGroupDetailPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const webuiNavigate = useWebUINavigate();
  const relayEnvironment = useRelayEnvironment();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { ingressGatewayGroupId = '' } = useParams<{
    ingressGatewayGroupId: string;
  }>();
  const groupId = isValidUUID(ingressGatewayGroupId.toLowerCase())
    ? ingressGatewayGroupId.toLowerCase()
    : null;
  const [fetchKey, updateFetchKey] = useFetchKey();
  const deferredFetchKey = useDeferredValue(fetchKey);
  // An edit can change the states of the addresses, which its response lacks.
  const [addressFetchKey, updateAddressFetchKey] = useFetchKey();
  const deferredAddressFetchKey = useDeferredValue(addressFetchKey);
  const { currentTab, onTabChange } = useTabQuerySnapshot(tabParser);
  const [isEditing, { toggle: toggleEdit }] = useToggle(false);
  const [isDeleting, { toggle: toggleDelete }] = useToggle(false);

  const openDeleteModal = async () => {
    // What blocks a delete may have changed since the page was read.
    try {
      await fetchQuery<AdminIngressGatewayGroupDetailPageDeleteCheckQuery>(
        relayEnvironment,
        graphql`
          query AdminIngressGatewayGroupDetailPageDeleteCheckQuery($id: UUID!) {
            ingressGatewayGroup(id: $id) {
              ...IngressGatewayGroupDeleteModalFragment
            }
          }
        `,
        { id: groupId ?? '' },
        { fetchPolicy: 'network-only' },
      ).toPromise();
    } catch (error) {
      message.error(getErrorMessage(error));
      return;
    }
    toggleDelete();
  };

  const { ingressGatewayGroup } =
    useLazyLoadQuery<AdminIngressGatewayGroupDetailPageQuery>(
      graphql`
        query AdminIngressGatewayGroupDetailPageQuery(
          $id: UUID!
          $skip: Boolean!
        ) {
          ingressGatewayGroup(id: $id) @skip(if: $skip) {
            id
            entityId
            name
            purpose
            network
            wildcardDomain
            httpsPorts
            tcpPorts
            allowedClientIps
            isDefault
            ingressGatewayCount: ingressGateways {
              totalCount
            }
            addressCount: ingressFrontends {
              totalCount
            }
            domainCount: domains {
              totalCount
            }
            projectCount: projects {
              totalCount
            }
            ...IngressGatewayGroupSettingModalFragment
            ...IngressGatewayGroupDeleteModalFragment
          }
        }
      `,
      { id: groupId ?? '', skip: !groupId },
      deferredFetchKey === INITIAL_FETCH_KEY
        ? { fetchPolicy: 'store-and-network' }
        : { fetchKey: deferredFetchKey, fetchPolicy: 'network-only' },
    );

  if (!ingressGatewayGroup) {
    return (
      <BAIAlert
        type="warning"
        showIcon
        title={t('ingressGatewayGroup.NotFound')}
      />
    );
  }

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <BAIFlex justify="between" wrap="wrap" gap="sm">
        <BAIFlex gap="sm">
          <Heading level={3}>{ingressGatewayGroup.name}</Heading>
          <Token
            color={
              ingressGatewayGroup.purpose === 'PUBLIC' ? 'yellow' : 'default'
            }
            label={
              ingressGatewayGroup.purpose === 'PUBLIC'
                ? t('ingressGatewayGroup.Public')
                : t('ingressGatewayGroup.Authenticated')
            }
          />
        </BAIFlex>
        <BAIFlex gap="xs">
          <BAIButton icon={<PencilIcon />} onClick={toggleEdit}>
            {t('button.Edit')}
          </BAIButton>
          <BAIFetchKeyButton
            value={fetchKey}
            loading={deferredFetchKey !== fetchKey}
            onChange={updateFetchKey}
          />
          <BAIButton danger icon={<Trash2 />} action={openDeleteModal}>
            {t('button.Delete')}
          </BAIButton>
        </BAIFlex>
      </BAIFlex>

      <BAICard>
        <BAIMetadataList>
          <MetadataListItem label={t('ingressGatewayGroup.Domain')}>
            {ingressGatewayGroup.wildcardDomain
              ? `*.${ingressGatewayGroup.wildcardDomain}`
              : `${t('ingressGatewayGroup.NotSet')}. ${t('ingressGatewayGroup.CannotMakeAddress')}`}
          </MetadataListItem>
          <MetadataListItem label={t('ingressGatewayGroup.Network')}>
            {ingressGatewayGroup.network === 'INTERNAL'
              ? t('ingressGatewayGroup.Internal')
              : t('ingressGatewayGroup.External')}
          </MetadataListItem>
          <MetadataListItem label={t('ingressGatewayGroup.HttpsPorts')}>
            {formatPorts(ingressGatewayGroup.httpsPorts) || '-'}
          </MetadataListItem>
          <MetadataListItem label={t('ingressGatewayGroup.TcpPorts')}>
            {formatPorts(ingressGatewayGroup.tcpPorts) || '-'}
          </MetadataListItem>
          <MetadataListItem label={t('ingressGatewayGroup.AllowedClientIps')}>
            {ingressGatewayGroup.allowedClientIps.join(', ') ||
              t('ingressGatewayGroup.NoRestriction')}
          </MetadataListItem>
          <MetadataListItem label={t('ingressGatewayGroup.Default')}>
            {ingressGatewayGroup.isDefault ? t('button.Yes') : t('button.No')}
          </MetadataListItem>
        </BAIMetadataList>
      </BAICard>

      <BAICard
        id="ingress-gateway-group-tabs"
        activeTabKey={currentTab}
        onTabChange={onTabChange}
        tabList={[
          {
            key: 'ingressGateways',
            label: t('ingressGatewayGroup.IngressGateways'),
            endContent: (
              <BAITabCountBadge
                count={ingressGatewayGroup.ingressGatewayCount.totalCount}
                selected={currentTab === 'ingressGateways'}
              />
            ),
          },
          {
            key: 'allow',
            label: t('ingressGatewayGroup.Allowed'),
            endContent: (
              <BAITabCountBadge
                count={
                  ingressGatewayGroup.domainCount.totalCount +
                  ingressGatewayGroup.projectCount.totalCount
                }
                selected={currentTab === 'allow'}
              />
            ),
          },
          {
            key: 'addresses',
            label: t('ingressGatewayGroup.Addresses'),
            endContent: (
              <BAITabCountBadge
                count={ingressGatewayGroup.addressCount.totalCount}
                selected={currentTab === 'addresses'}
              />
            ),
          },
        ]}
      >
        <BAIErrorBoundary key={currentTab}>
          <Suspense fallback={<BAISkeleton />}>
            {currentTab === 'ingressGateways' ? (
              <IngressGatewayGroupIngressGatewayList
                ingressGatewayGroupId={ingressGatewayGroup.entityId}
                fetchKey={
                  deferredFetchKey === INITIAL_FETCH_KEY ? '' : deferredFetchKey
                }
                onChangeCount={updateFetchKey}
              />
            ) : currentTab === 'allow' ? (
              <IngressGatewayGroupAllowList
                ingressGatewayGroupId={ingressGatewayGroup.entityId}
                fetchKey={
                  deferredFetchKey === INITIAL_FETCH_KEY ? '' : deferredFetchKey
                }
                onChangeCount={updateFetchKey}
              />
            ) : (
              <IngressGatewayGroupAddressList
                ingressGatewayGroupId={ingressGatewayGroup.entityId}
                fetchKey={
                  deferredFetchKey === INITIAL_FETCH_KEY &&
                  deferredAddressFetchKey === INITIAL_FETCH_KEY
                    ? ''
                    : `${deferredFetchKey}/${deferredAddressFetchKey}`
                }
              />
            )}
          </Suspense>
        </BAIErrorBoundary>
      </BAICard>

      <BAIUnmountAfterClose>
        <IngressGatewayGroupSettingModal
          open={isEditing}
          ingressGatewayGroupFrgmt={ingressGatewayGroup}
          onRequestClose={(success) => {
            toggleEdit();
            if (success) updateAddressFetchKey();
          }}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <IngressGatewayGroupDeleteModal
          open={isDeleting}
          ingressGatewayGroupFrgmt={ingressGatewayGroup}
          onRequestClose={toggleDelete}
          onViewAddresses={() => {
            toggleDelete();
            onTabChange('addresses');
            document
              .getElementById('ingress-gateway-group-tabs')
              ?.scrollIntoView({ behavior: 'smooth' });
          }}
          onDeleted={() =>
            webuiNavigate(buildPath('admin', 'ingress-gateway-groups'))
          }
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default AdminIngressGatewayGroupDetailPage;
