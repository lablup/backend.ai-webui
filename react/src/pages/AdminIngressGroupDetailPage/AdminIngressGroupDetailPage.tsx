/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AdminIngressGroupDetailPageDeleteCheckQuery } from '../../__generated__/AdminIngressGroupDetailPageDeleteCheckQuery.graphql';
import type { AdminIngressGroupDetailPageQuery } from '../../__generated__/AdminIngressGroupDetailPageQuery.graphql';
import { App } from '../../app-shim';
import BAIErrorBoundary from '../../components/BAIErrorBoundary';
import { buildPath } from '../../helper/pathBuilder';
import { useTabQuerySnapshot, useWebUINavigate } from '../../hooks';
import IngressGroupSettingModal from '../AdminIngressGroupListPage/components/IngressGroupSettingModal';
import { formatPorts } from '../AdminIngressGroupListPage/helper/ingressGroupRules';
import IngressGroupAddressList from './components/IngressGroupAddressList';
import IngressGroupAllowList from './components/IngressGroupAllowList';
import IngressGroupDeleteModal from './components/IngressGroupDeleteModal';
import IngressGroupIngressList from './components/IngressGroupIngressList';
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
  'ingresses',
  'allow',
  'addresses',
]).withDefault('ingresses');

const AdminIngressGroupDetailPage: React.FC = () => {
  'use memo';
  const { t } = useTranslation();
  const webuiNavigate = useWebUINavigate();
  const relayEnvironment = useRelayEnvironment();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { ingressGroupId = '' } = useParams<{ ingressGroupId: string }>();
  const groupId = isValidUUID(ingressGroupId.toLowerCase())
    ? ingressGroupId.toLowerCase()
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
      await fetchQuery<AdminIngressGroupDetailPageDeleteCheckQuery>(
        relayEnvironment,
        graphql`
          query AdminIngressGroupDetailPageDeleteCheckQuery($id: UUID!) {
            ingressGroup(id: $id) {
              ...IngressGroupDeleteModalFragment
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

  const { ingressGroup } = useLazyLoadQuery<AdminIngressGroupDetailPageQuery>(
    graphql`
      query AdminIngressGroupDetailPageQuery($id: UUID!, $skip: Boolean!) {
        ingressGroup(id: $id) @skip(if: $skip) {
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
          ingressCount: ingresses {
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
          ...IngressGroupSettingModalFragment
          ...IngressGroupDeleteModalFragment
        }
      }
    `,
    { id: groupId ?? '', skip: !groupId },
    deferredFetchKey === INITIAL_FETCH_KEY
      ? { fetchPolicy: 'store-and-network' }
      : { fetchKey: deferredFetchKey, fetchPolicy: 'network-only' },
  );

  if (!ingressGroup) {
    return (
      <BAIAlert type="warning" showIcon title={t('ingressGroup.NotFound')} />
    );
  }

  return (
    <BAIFlex direction="column" align="stretch" gap="md">
      <BAIFlex justify="between" wrap="wrap" gap="sm">
        <BAIFlex gap="sm">
          <Heading level={3}>{ingressGroup.name}</Heading>
          <Token
            color={ingressGroup.purpose === 'PUBLIC' ? 'yellow' : 'default'}
            label={
              ingressGroup.purpose === 'PUBLIC'
                ? t('ingressGroup.Public')
                : t('ingressGroup.Authenticated')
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
          <MetadataListItem label={t('ingressGroup.Domain')}>
            {ingressGroup.wildcardDomain
              ? `*.${ingressGroup.wildcardDomain}`
              : `${t('ingressGroup.NotSet')}. ${t('ingressGroup.CannotMakeAddress')}`}
          </MetadataListItem>
          <MetadataListItem label={t('ingressGroup.Network')}>
            {ingressGroup.network === 'INTERNAL'
              ? t('ingressGroup.Internal')
              : t('ingressGroup.External')}
          </MetadataListItem>
          <MetadataListItem label={t('ingressGroup.HttpsPorts')}>
            {formatPorts(ingressGroup.httpsPorts) || '-'}
          </MetadataListItem>
          <MetadataListItem label={t('ingressGroup.TcpPorts')}>
            {formatPorts(ingressGroup.tcpPorts) || '-'}
          </MetadataListItem>
          <MetadataListItem label={t('ingressGroup.AllowedClientIps')}>
            {ingressGroup.allowedClientIps.join(', ') ||
              t('ingressGroup.NoRestriction')}
          </MetadataListItem>
          <MetadataListItem label={t('ingressGroup.Default')}>
            {ingressGroup.isDefault ? t('button.Yes') : t('button.No')}
          </MetadataListItem>
        </BAIMetadataList>
      </BAICard>

      <BAICard
        id="ingress-group-tabs"
        activeTabKey={currentTab}
        onTabChange={onTabChange}
        tabList={[
          {
            key: 'ingresses',
            label: t('ingressGroup.Ingresses'),
            endContent: (
              <BAITabCountBadge
                count={ingressGroup.ingressCount.totalCount}
                selected={currentTab === 'ingresses'}
              />
            ),
          },
          {
            key: 'allow',
            label: t('ingressGroup.Allowed'),
            endContent: (
              <BAITabCountBadge
                count={
                  ingressGroup.domainCount.totalCount +
                  ingressGroup.projectCount.totalCount
                }
                selected={currentTab === 'allow'}
              />
            ),
          },
          {
            key: 'addresses',
            label: t('ingressGroup.Addresses'),
            endContent: (
              <BAITabCountBadge
                count={ingressGroup.addressCount.totalCount}
                selected={currentTab === 'addresses'}
              />
            ),
          },
        ]}
      >
        <BAIErrorBoundary key={currentTab}>
          <Suspense fallback={<BAISkeleton />}>
            {currentTab === 'ingresses' ? (
              <IngressGroupIngressList
                ingressGroupId={ingressGroup.entityId}
                fetchKey={
                  deferredFetchKey === INITIAL_FETCH_KEY ? '' : deferredFetchKey
                }
                onChangeCount={updateFetchKey}
              />
            ) : currentTab === 'allow' ? (
              <IngressGroupAllowList
                ingressGroupId={ingressGroup.entityId}
                fetchKey={
                  deferredFetchKey === INITIAL_FETCH_KEY ? '' : deferredFetchKey
                }
                onChangeCount={updateFetchKey}
              />
            ) : (
              <IngressGroupAddressList
                ingressGroupId={ingressGroup.entityId}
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
        <IngressGroupSettingModal
          open={isEditing}
          ingressGroupFrgmt={ingressGroup}
          onRequestClose={(success) => {
            toggleEdit();
            if (success) updateAddressFetchKey();
          }}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <IngressGroupDeleteModal
          open={isDeleting}
          ingressGroupFrgmt={ingressGroup}
          onRequestClose={toggleDelete}
          onViewAddresses={() => {
            toggleDelete();
            onTabChange('addresses');
            document
              .getElementById('ingress-group-tabs')
              ?.scrollIntoView({ behavior: 'smooth' });
          }}
          onDeleted={() => webuiNavigate(buildPath('admin', 'ingress-groups'))}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default AdminIngressGroupDetailPage;
