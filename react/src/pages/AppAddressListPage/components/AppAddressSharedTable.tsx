/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressSharedTableQuery } from '../../../__generated__/AppAddressSharedTableQuery.graphql';
import type { AppAddressSharedTable_shares$key } from '../../../__generated__/AppAddressSharedTable_shares.graphql';
import { FRONTEND_STATE_COLORS } from '../../../helper/frontendStateColors';
import type { BAIOffsetPageState } from '../../../hooks/reactPaginationQueryOptions';
import { useLastPageFallback } from '../../../hooks/useLastPageFallback';
import { acceptedAppShareCountAtom } from '../../../hooks/useVFolderInvitations';
import { Link } from '@lablup/ui-common/Link';
import {
  BAIBadge,
  BAIFlex,
  BAITable,
  BAIText,
  ENTITY_SHARE_PERMISSION_BITS,
  normalizeEntitySharePermissionBits,
  useEntitySharePermissionLabels,
  useInterval,
} from 'backend.ai-ui';
import { useAtomValue } from 'jotai';
import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useLazyLoadQuery } from 'react-relay';

// Wait (ms) before a failed read is read again.
const RETRY_INTERVAL = 5000;

export const appAddressSharedTableQuery = graphql`
  query AppAddressSharedTableQuery(
    $isPersonal: Boolean!
    $scope: EntityShareScope!
    $limit: Int!
    $offset: Int!
  ) {
    myEntityShares(
      sides: [RECIPIENT]
      filter: {
        targetEntityType: { equals: "ingress" }
        status: { equals: ACCEPTED }
      }
      orderBy: [{ createdAt: DESC }]
      limit: $limit
      offset: $offset
    ) @include(if: $isPersonal) {
      totalCount
      items {
        ...AppAddressSharedTable_shares
      }
    }
    scopedEntityShares(
      scope: $scope
      filter: {
        targetEntityType: { equals: "ingress" }
        status: { equals: ACCEPTED }
      }
      orderBy: [{ createdAt: DESC }]
      limit: $limit
      offset: $offset
    ) @skip(if: $isPersonal) {
      totalCount
      items {
        ...AppAddressSharedTable_shares
      }
    }
  }
`;

interface AppAddressSharedTableProps {
  variables: AppAddressSharedTableQuery['variables'];
  page: BAIOffsetPageState<never, never>;
  /** The variables on screen are behind the ones asked for. */
  isLoading: boolean;
  /** The last read failed. */
  needsRead: boolean;
  onReread: () => void;
}

const AppAddressSharedTable: React.FC<AppAddressSharedTableProps> = ({
  variables,
  page,
  isLoading,
  needsRead,
  onReread,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { bitLabel } = useEntitySharePermissionLabels();

  const data = useLazyLoadQuery<AppAddressSharedTableQuery>(
    appAddressSharedTableQuery,
    variables,
    { fetchPolicy: 'network-only' },
  );
  const result = variables.isPersonal
    ? data.myEntityShares
    : data.scopedEntityShares;
  const items = useFragment<AppAddressSharedTable_shares$key>(
    graphql`
      fragment AppAddressSharedTable_shares on EntityShare
      @relay(plural: true) {
        entityId
        targetName
        permissions
        sharer {
          email
        }
        targetEntity {
          __typename
          ... on Ingress {
            frontends {
              fieldId
              url
              state
            }
          }
        }
      }
    `,
    result?.items ?? [],
  );
  const totalCount = result?.totalCount ?? 0;

  useLastPageFallback({
    current: page.tablePaginationOption.current,
    pageSize: page.tablePaginationOption.pageSize,
    totalCount,
    isStale: isLoading,
    onChangePage: (current) => page.setTablePaginationOption({ current }),
  });

  useInterval(onReread, needsRead ? RETRY_INTERVAL : null);

  // An app invitation accepted while the list is up reads it again.
  const acceptedCount = useAtomValue(acceptedAppShareCountAtom);
  const [countAtMount] = useState(acceptedCount);
  const readAgain = useEffectEvent(onReread);
  useEffect(() => {
    if (acceptedCount !== countAtMount) readAgain();
  }, [acceptedCount, countAtMount]);

  return (
    <BAITable
      rowKey="entityId"
      scroll={{ x: 'max-content' }}
      loading={isLoading}
      dataSource={[...items]}
      columns={[
        {
          key: 'app',
          title: t('appAddress.App'),
          render: (__, record) => record.targetName ?? t('data.Deleted'),
        },
        {
          key: 'address',
          title: t('ingressGatewayGroup.Address'),
          render: (__, { targetEntity }) => {
            const frontends =
              targetEntity?.__typename === 'Ingress'
                ? targetEntity.frontends
                : null;
            if (!frontends) {
              return (
                <BAIText type="secondary">
                  {t('appAddress.AppUnreadable')}
                </BAIText>
              );
            }
            if (!frontends.length) {
              return (
                <BAIText type="secondary">
                  {t('appAddress.AppHasNoAddress')}
                </BAIText>
              );
            }
            return (
              <BAIFlex direction="column" align="start">
                {frontends.map(({ fieldId, url, state }) => (
                  <BAIFlex key={fieldId} gap="xs">
                    {url ? (
                      <BAIText copyable={{ text: url }}>
                        <Link href={url} isExternalLink>
                          {url}
                        </Link>
                      </BAIText>
                    ) : (
                      <BAIText type="secondary">
                        {t('ingressGatewayGroup.NoAddress')}
                      </BAIText>
                    )}
                    <BAIBadge
                      color={FRONTEND_STATE_COLORS[state]}
                      text={t(`ingressGatewayGroup.State_${state}`)}
                    />
                  </BAIFlex>
                ))}
              </BAIFlex>
            );
          },
        },
        {
          key: 'permission',
          title: t('general.Permission'),
          render: (__, record) => {
            // An empty list is every permission; `UPDATE` is what opens an app.
            const permissions = record.permissions.length
              ? normalizeEntitySharePermissionBits(record.permissions)
              : ENTITY_SHARE_PERMISSION_BITS;
            return (
              <BAIFlex direction="column" align="start">
                <BAIText>{permissions.map(bitLabel).join(', ')}</BAIText>
                <BAIText type="secondary">
                  {permissions.includes('UPDATE')
                    ? t('appAddress.InvitationCanManage')
                    : t('appAddress.InvitationCannotOpen')}
                </BAIText>
              </BAIFlex>
            );
          },
        },
        {
          key: 'sharer',
          title: t('appAddress.InviterEmail'),
          render: (__, record) =>
            record.sharer?.email || t('data.invitation.UnknownUser'),
        },
      ]}
      pagination={{
        ...page.tablePaginationOption,
        total: totalCount,
        onChange: (current, pageSize) =>
          page.setTablePaginationOption({ current, pageSize }),
      }}
    />
  );
};

export default AppAddressSharedTable;
