/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressTokenTableDeleteMutation } from '../../../__generated__/AppAddressTokenTableDeleteMutation.graphql';
import type { AppAddressTokenTablePermissionsQuery } from '../../../__generated__/AppAddressTokenTablePermissionsQuery.graphql';
import type {
  AppAddressTokenTableQuery,
  IngressAccessTokenOrderBy,
} from '../../../__generated__/AppAddressTokenTableQuery.graphql';
import { App } from '../../../app-shim';
import { maskUserIdentity } from '../../../helper';
import { getErrorCode } from '../../../helper/forbiddenError';
import { useCurrentUserInfo } from '../../../hooks/backendai';
import type { BAIOffsetPageState } from '../../../hooks/reactPaginationQueryOptions';
import { useTanQuery } from '../../../hooks/reactQueryAlias';
import { useLastPageFallback } from '../../../hooks/useLastPageFallback';
import { useProjectPath } from '../../../hooks/useRouteScope';
import { useEffectiveLoginConfig } from '../../../hooks/useWebUIConfig';
import { useAppTargetNames } from '../hooks/useAppTargetNames';
import { Skeleton } from '@lablup/ui-common/Skeleton';
import {
  BAIBadge,
  BAIButton,
  BAIDeleteConfirmModal,
  BAIFlex,
  BAILink,
  BAITable,
  BAIText,
  useErrorMessageResolver,
  useInterval,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useLazyLoadQuery,
  useMutation,
  useRelayEnvironment,
} from 'react-relay';

// Wait (ms) before a failed read is read again.
const RETRY_INTERVAL = 5000;
const DAY = 24 * 60 * 60 * 1000;

export const appAddressTokenTableQuery = graphql`
  query AppAddressTokenTableQuery(
    $projectId: UUID!
    $limit: Int!
    $offset: Int!
    $filter: IngressAccessTokenFilter
    $orderBy: [IngressAccessTokenOrderBy!]
  ) {
    project(id: $projectId) @catch(to: RESULT) {
      ingressAccessTokens(
        limit: $limit
        offset: $offset
        filter: $filter
        orderBy: $orderBy
      ) {
        totalCount
        items {
          fieldId
          ingressId
          userId
          expiresAt
          createdAt
          ingress {
            targetEntityType
            targetEntityId
            appName
            targetPort
            frontends {
              fieldId
              url
              state
            }
          }
        }
      }
    }
  }
`;

// The server's own decision for deleting a token of each app.
const permissionsQuery = graphql`
  query AppAddressTokenTablePermissionsQuery($input: MyHeldPermissionsInput!) {
    myHeldPermissions(input: $input) {
      items {
        permissions
      }
    }
  }
`;

interface AppAddressTokenTableProps {
  variables: AppAddressTokenTableQuery['variables'];
  page: BAIOffsetPageState<never, IngressAccessTokenOrderBy>;
  /** The variables on screen are behind the ones asked for. */
  isLoading: boolean;
  /** The last read failed. */
  needsRead: boolean;
  onReread: () => void;
}

const AppAddressTokenTable: React.FC<AppAddressTokenTableProps> = ({
  variables,
  page,
  isLoading,
  needsRead,
  onReread,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const environment = useRelayEnvironment();
  const buildProjectPath = useProjectPath();
  const [currentUser] = useCurrentUserInfo();
  const loginConfig = useEffectiveLoginConfig();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { project: result } = useLazyLoadQuery<AppAddressTokenTableQuery>(
    appAddressTokenTableQuery,
    variables,
    // The store may hold the error of a read again; it is not drawn first.
    { fetchPolicy: 'network-only' },
  );
  // A failed read again clears the record, so the last good one stays on screen.
  const [lastRead, setLastRead] = useState<{
    variables: AppAddressTokenTableQuery['variables'];
    project: Extract<typeof result, { ok: true }>['value'];
  }>();
  if (result.ok) {
    const read = { variables, project: result.value };
    if (!_.isEqual(lastRead, read)) setLastRead(read);
  } else if (!_.isEqual(lastRead?.variables, variables)) {
    throw new Error(
      result.errors.map((error) => getErrorCode(error)).join(', ') ||
        'AppAddressTokenTableQuery failed.',
    );
  }
  const project = result.ok ? result.value : lastRead?.project;
  const items = project?.ingressAccessTokens.items ?? [];
  const totalCount = project?.ingressAccessTokens.totalCount ?? 0;

  const { names, isFetchingNames } = useAppTargetNames(
    variables.projectId,
    _.compact(
      items.map(
        ({ ingress }) =>
          ingress && {
            entityType: ingress.targetEntityType,
            entityId: ingress.targetEntityId,
          },
      ),
    ),
  );

  const ingressIds = _.sortBy(_.uniq(_.map(items, 'ingressId'))) as string[];
  // Kept for the read of another set of apps, which starts with no data.
  const [lastUpdatableIds, setLastUpdatableIds] = useState<string[]>();
  const { data, error } = useTanQuery({
    queryKey: ['appAddressUpdatableApps', ingressIds],
    queryFn: async () => {
      const answer = await fetchQuery<AppAddressTokenTablePermissionsQuery>(
        environment,
        permissionsQuery,
        {
          input: {
            items: ingressIds.map((scopeId) => ({
              scopeType: 'ingress',
              scopeId,
              entityType: 'ingress',
            })),
          },
        },
      ).toPromise();
      // The answers come in the order asked.
      return ingressIds.filter((_id, index) =>
        answer?.myHeldPermissions.items[index]?.permissions.includes('UPDATE'),
      );
    },
    enabled: ingressIds.length > 0,
    refetchInterval: (query) =>
      query.state.status === 'error' ? RETRY_INTERVAL : false,
  });
  if (data && !_.isEqual(lastUpdatableIds, data)) setLastUpdatableIds(data);
  const updatableIds = data ?? lastUpdatableIds;
  // A failed first read is not the absence of the permission. Not
  // `throwOnError`, which also keeps a new mount from reading again.
  if (error && !updatableIds) throw error;

  useLastPageFallback({
    current: page.tablePaginationOption.current,
    pageSize: page.tablePaginationOption.pageSize,
    totalCount,
    isStale: !project || isLoading,
    onChangePage: (current) => page.setTablePaginationOption({ current }),
  });

  useInterval(onReread, !result.ok || needsRead ? RETRY_INTERVAL : null);

  const [commitDelete, isDeleting] =
    useMutation<AppAddressTokenTableDeleteMutation>(graphql`
      mutation AppAddressTokenTableDeleteMutation($id: UUID!) {
        purgeIngressAccessToken(id: $id) {
          fieldId
        }
      }
    `);

  return (
    <>
      <BAITable
        rowKey="fieldId"
        scroll={{ x: 'max-content' }}
        loading={isLoading}
        order={page.order}
        onChangeOrder={(order) => page.setOrder(order ?? null)}
        dataSource={[...items]}
        columns={[
          {
            key: 'id',
            title: t('general.ID'),
            render: (__, record) => (
              <BAIText copyable={{ text: record.fieldId }}>
                {record.fieldId}
              </BAIText>
            ),
          },
          {
            key: 'app',
            title: t('appAddress.App'),
            render: (__, { ingress }) =>
              !ingress ? (
                '-'
              ) : (
                <BAIFlex direction="column" align="start">
                  {!names?.[ingress.targetEntityId] && isFetchingNames ? (
                    <Skeleton width={120} height={16} />
                  ) : (
                    <BAIText>
                      {names?.[ingress.targetEntityId] ??
                        ingress.targetEntityId}
                    </BAIText>
                  )}
                  <BAIText type="secondary">
                    {ingress.targetEntityType === 'deployment'
                      ? [
                          t('ingressGatewayGroup.Deployment'),
                          ingress.targetPort === null
                            ? t('appAddress.FirstPortOfRevision')
                            : t('appAddress.PortNumber', {
                                port: ingress.targetPort,
                              }),
                        ].join(', ')
                      : _.compact([
                          t('ingressGatewayGroup.Session'),
                          ingress.appName,
                        ]).join(', ')}
                  </BAIText>
                </BAIFlex>
              ),
          },
          {
            key: 'address',
            title: t('ingressGatewayGroup.Address'),
            render: (__, { ingress }) => {
              const [first, ...others] = _.reject(ingress?.frontends, {
                state: 'RELEASING',
              });
              return first ? (
                <BAIFlex direction="column" align="start">
                  <BAILink
                    to={buildProjectPath(`app-addresses/${first.fieldId}`)}
                  >
                    {first.url ?? t('ingressGatewayGroup.NoAddress')}
                  </BAILink>
                  {others.length ? (
                    <BAIText type="secondary">
                      {t('appAddress.MoreAddresses', { num: others.length })}
                    </BAIText>
                  ) : null}
                </BAIFlex>
              ) : (
                '-'
              );
            },
          },
          // The column follows the rows on screen, not the choice being read.
          ...(variables.filter?.hasUser
            ? [
                {
                  key: 'user',
                  title: t('appAddress.TokenUser'),
                  render: (__: unknown, record: { userId?: string | null }) =>
                    !record.userId ? (
                      '-'
                    ) : record.userId === currentUser.uuid ? (
                      loginConfig.maskUserInfo ? (
                        maskUserIdentity(currentUser.email ?? '')
                      ) : (
                        currentUser.email
                      )
                    ) : (
                      <BAIText copyable={{ text: record.userId }}>
                        {record.userId}
                      </BAIText>
                    ),
                },
              ]
            : []),
          {
            key: 'expiresAt',
            title: t('deployment.accessToken.Expiration'),
            sorter: true,
            render: (__, record) => {
              if (!record.expiresAt) {
                return t('deployment.accessToken.NoExpiration');
              }
              const expiresAt = dayjs(record.expiresAt);
              const left = expiresAt.diff(dayjs());
              return (
                <BAIFlex direction="column" align="start">
                  <BAIFlex gap="xs">
                    {expiresAt.format('ll LT')}
                    {left <= 0 ? (
                      <BAIBadge color="error" text={t('appAddress.Expired')} />
                    ) : null}
                  </BAIFlex>
                  {left > 0 && left <= 7 * DAY ? (
                    <BAIText type="danger">
                      {left < DAY
                        ? t('appAddress.LessThanADayLeft')
                        : t('appAddress.DaysLeft', {
                            num: Math.floor(left / DAY),
                          })}
                    </BAIText>
                  ) : null}
                </BAIFlex>
              );
            },
          },
          {
            key: 'createdAt',
            title: t('deployment.CreatedAt'),
            sorter: true,
            render: (__, record) => dayjs(record.createdAt).format('ll LT'),
          },
          {
            key: 'actions',
            title: '',
            render: (__, record) =>
              updatableIds?.includes(record.ingressId) ? (
                <BAIButton
                  type="text"
                  size="small"
                  danger
                  icon={<Trash2 size="1em" />}
                  aria-label={t('appAddress.DeleteToken')}
                  // Only a deployment group issues one with no expiry.
                  disabled={!record.expiresAt}
                  title={
                    record.expiresAt
                      ? t('appAddress.DeleteToken')
                      : t('appAddress.TokenNotDeletable')
                  }
                  onClick={() => setDeletingId(record.fieldId)}
                />
              ) : null,
          },
        ]}
        pagination={{
          ...page.tablePaginationOption,
          total: totalCount,
          onChange: (current, pageSize) =>
            page.setTablePaginationOption({ current, pageSize }),
        }}
      />
      <BAIDeleteConfirmModal
        open={!!deletingId}
        title={t('appAddress.DeleteToken')}
        description={t('appAddress.DeleteTokenWarning')}
        items={deletingId ? [{ key: deletingId, label: deletingId }] : []}
        confirmText={t('data.folders.DeleteForeverConfirmText')}
        requireConfirmInput
        inputProps={{ placeholder: t('data.folders.DeleteForeverConfirmText') }}
        confirmLoading={isDeleting}
        onOk={() => {
          if (!deletingId) return;
          commitDelete({
            variables: { id: deletingId },
            onCompleted: (_res, errors) => {
              if (errors?.length) {
                message.error(errors[0].message);
                return;
              }
              message.success(t('appAddress.TokenDeleted'));
              setDeletingId(null);
              onReread();
            },
            onError: (error) => {
              message.error(getErrorMessage(error));
            },
          });
        }}
        onCancel={() => setDeletingId(null)}
      />
    </>
  );
};

export default AppAddressTokenTable;
