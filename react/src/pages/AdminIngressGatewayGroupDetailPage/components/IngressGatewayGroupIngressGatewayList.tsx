/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  IngressGatewayGroupIngressGatewayListQuery,
  IngressGatewayOrderBy,
} from '../../../__generated__/IngressGatewayGroupIngressGatewayListQuery.graphql';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import { useLastPageFallback } from '../../../hooks/useLastPageFallback';
import IngressGatewayDeleteModal from './IngressGatewayDeleteModal';
import IngressGatewaySettingModal from './IngressGatewaySettingModal';
import {
  BAIBadge,
  BAIButton,
  BAIFlex,
  BAITable,
  BAIText,
  BAIUnmountAfterClose,
  type SemanticColor,
  type V2GraphQLFilter,
} from 'backend.ai-ui';
import { PlusIcon, Trash2 } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const AUTH_STATE_COLORS: Record<string, SemanticColor> = {
  PENDING: 'info',
  APPLIED: 'success',
  FAILED: 'error',
};

type IngressGateway = NonNullable<
  IngressGatewayGroupIngressGatewayListQuery['response']['ingressGatewayGroup']
>['ingressGateways']['items'][number];

interface IngressGatewayGroupIngressGatewayListProps {
  ingressGatewayGroupId: string;
  /** Changes when the page is read again. */
  fetchKey: string;
  /** An ingress gateway was registered or deleted, so the counts changed. */
  onChangeCount: () => void;
}

const IngressGatewayGroupIngressGatewayList: React.FC<
  IngressGatewayGroupIngressGatewayListProps
> = ({ ingressGatewayGroupId, fetchKey, onChangeCount }) => {
  'use memo';
  const { t } = useTranslation();
  const page = useBAIOffsetPageStateOnSearchParam<
    V2GraphQLFilter,
    IngressGatewayOrderBy
  >({ pageSize: 10, order: '-createdAt', orderFields: ['createdAt'] });
  const deferredVariables = useDeferredValue(page.variables);
  const [isRegistering, setIsRegistering] = useState(false);
  const [editing, setEditing] = useState<IngressGateway | null>(null);
  // Apart from `editing`, which the closing modal still reads.
  const [isEditing, setIsEditing] = useState(false);
  const [deleting, setDeleting] = useState<IngressGateway | null>(null);

  const { ingressGatewayGroup } =
    useLazyLoadQuery<IngressGatewayGroupIngressGatewayListQuery>(
      graphql`
        query IngressGatewayGroupIngressGatewayListQuery(
          $id: UUID!
          $limit: Int!
          $offset: Int!
          $orderBy: [IngressGatewayOrderBy!]
        ) {
          ingressGatewayGroup(id: $id) {
            ingressGateways(limit: $limit, offset: $offset, orderBy: $orderBy) {
              totalCount
              items {
                id
                executionEnvironmentId
                kind
                gateway {
                  namespace
                  name
                }
                authState
                authFailureReason
                executionEnvironment {
                  name
                }
                ...IngressGatewaySettingModalFragment
                ...IngressGatewayDeleteModalFragment
              }
            }
          }
        }
      `,
      { id: ingressGatewayGroupId, ...deferredVariables },
      fetchKey
        ? { fetchKey, fetchPolicy: 'network-only' }
        : { fetchPolicy: 'store-and-network' },
    );
  useLastPageFallback({
    current: page.tablePaginationOption.current,
    pageSize: page.tablePaginationOption.pageSize,
    totalCount: ingressGatewayGroup?.ingressGateways.totalCount ?? 0,
    isStale:
      !ingressGatewayGroup ||
      deferredVariables.offset !== page.variables.offset ||
      deferredVariables.limit !== page.variables.limit,
    onChangePage: (current) => page.setTablePaginationOption({ current }),
  });

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex justify="between" wrap="wrap" gap="sm">
        <BAIText type="secondary">
          {t('ingressGatewayGroup.OnePerCluster')}
        </BAIText>
        <BAIButton
          type="primary"
          icon={<PlusIcon />}
          onClick={() => setIsRegistering(true)}
        >
          {t('ingressGatewayGroup.RegisterIngressGateway')}
        </BAIButton>
      </BAIFlex>
      <BAITable
        rowKey="id"
        scroll={{ x: 'max-content' }}
        dataSource={[...(ingressGatewayGroup?.ingressGateways.items ?? [])]}
        columns={[
          {
            key: 'cluster',
            title: t('ingressGatewayGroup.Cluster'),
            render: (__, record) =>
              record.executionEnvironment?.name ??
              record.executionEnvironmentId,
          },
          {
            key: 'kind',
            title: t('ingressGatewayGroup.Kind'),
            render: (__, record) =>
              record.kind === 'kubernetes' ? 'Kubernetes' : record.kind,
          },
          {
            key: 'gateway',
            title: t('ingressGatewayGroup.Gateway'),
            render: (__, record) =>
              record.gateway ? (
                <BAIFlex direction="column" align="start">
                  <BAIText>{record.gateway.name}</BAIText>
                  <BAIText type="secondary">{record.gateway.namespace}</BAIText>
                </BAIFlex>
              ) : (
                '-'
              ),
          },
          {
            key: 'authState',
            title: t('ingressGatewayGroup.RequestCheck'),
            render: (__, record) =>
              record.authState ? (
                <BAIFlex direction="column" align="start">
                  <BAIBadge
                    color={AUTH_STATE_COLORS[record.authState]}
                    text={t(
                      `ingressGatewayGroup.AuthState_${record.authState}`,
                    )}
                  />
                  {record.authState === 'FAILED' ? (
                    <>
                      {record.authFailureReason ? (
                        <BAIText
                          type="danger"
                          style={{
                            display: 'block',
                            maxWidth: 320,
                            whiteSpace: 'normal',
                            overflowWrap: 'anywhere',
                          }}
                        >
                          {record.authFailureReason}
                        </BAIText>
                      ) : null}
                      <BAIText
                        type="danger"
                        style={{
                          display: 'block',
                          maxWidth: 320,
                          whiteSpace: 'normal',
                          overflowWrap: 'anywhere',
                        }}
                      >
                        {t('ingressGatewayGroup.AddressesStayClosed')}
                      </BAIText>
                    </>
                  ) : null}
                </BAIFlex>
              ) : (
                '-'
              ),
          },
          {
            key: 'actions',
            title: '',
            render: (__, record) => (
              <BAIFlex gap="xs" justify="end">
                <BAIButton
                  size="small"
                  onClick={() => {
                    setEditing(record);
                    setIsEditing(true);
                  }}
                >
                  {t('button.Edit')}
                </BAIButton>
                <BAIButton
                  type="text"
                  size="small"
                  danger
                  icon={<Trash2 />}
                  aria-label={t('button.Delete')}
                  onClick={() => setDeleting(record)}
                />
              </BAIFlex>
            ),
          },
        ]}
        pagination={{
          ...page.tablePaginationOption,
          total: ingressGatewayGroup?.ingressGateways.totalCount ?? 0,
          onChange: (current, pageSize) =>
            page.setTablePaginationOption({ current, pageSize }),
        }}
      />
      <BAIUnmountAfterClose>
        <IngressGatewaySettingModal
          open={isRegistering}
          ingressGatewayGroupId={ingressGatewayGroupId}
          onRequestClose={(success) => {
            setIsRegistering(false);
            if (success) onChangeCount();
          }}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <IngressGatewaySettingModal
          open={isEditing}
          ingressGatewayGroupId={ingressGatewayGroupId}
          ingressGatewayFrgmt={editing}
          onRequestClose={() => setIsEditing(false)}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <IngressGatewayDeleteModal
          open={!!deleting}
          ingressGatewayFrgmt={deleting}
          onRequestClose={(success) => {
            setDeleting(null);
            if (success) onChangeCount();
          }}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default IngressGatewayGroupIngressGatewayList;
