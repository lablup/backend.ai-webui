/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressAccessTokensTabDeleteMutation } from '../../../__generated__/AppAddressAccessTokensTabDeleteMutation.graphql';
import type {
  AppAddressAccessTokensTabQuery,
  IngressAccessTokenOrderBy,
} from '../../../__generated__/AppAddressAccessTokensTabQuery.graphql';
import type { AppAddressAccessTokensTab_frontend$key } from '../../../__generated__/AppAddressAccessTokensTab_frontend.graphql';
import { App } from '../../../app-shim';
import { maskUserIdentity } from '../../../helper';
import { getErrorCode } from '../../../helper/forbiddenError';
import { useCurrentUserInfo } from '../../../hooks/backendai';
import { useBAIOffsetPageStateOnSearchParam } from '../../../hooks/reactPaginationQueryOptions';
import { useLastPageFallback } from '../../../hooks/useLastPageFallback';
import { useEffectiveLoginConfig } from '../../../hooks/useWebUIConfig';
import AppAddressAccessTokenCreateModal, {
  type AccessTokenUse,
} from './AppAddressAccessTokenCreateModal';
import type { IssuedAccessToken } from './AppAddressAccessTokenModal';
import {
  BAIAlert,
  BAIBadge,
  BAIButton,
  BAIDeleteConfirmModal,
  BAIFlex,
  BAINameActionCell,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAITable,
  BAIText,
  BAIUnmountAfterClose,
  isPermissionDeniedCode,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { PlusIcon, Trash2 } from 'lucide-react';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
} from 'react-relay';

const tokenUseParser = parseAsStringLiteral(['shared', 'personal']).withDefault(
  'shared',
);

interface AppAddressAccessTokensTabProps {
  frontendFrgmt: AppAddressAccessTokensTab_frontend$key;
  onTokenIssued: (issued: IssuedAccessToken) => void;
}

const AppAddressAccessTokensTab: React.FC<AppAddressAccessTokensTabProps> = ({
  frontendFrgmt,
  onTokenIssued,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isIssuing, setIsIssuing] = useState(false);
  const [currentUser] = useCurrentUserInfo();
  const loginConfig = useEffectiveLoginConfig();

  const frontend = useFragment(
    graphql`
      fragment AppAddressAccessTokensTab_frontend on IngressFrontend {
        ingressId
        entityType
        entityId
        appName
        targetPort
        ingressGatewayGroupPurpose
        previousAddress {
          ingressGatewayGroupPurpose
        }
      }
    `,
    frontendFrgmt,
  );
  const page = useBAIOffsetPageStateOnSearchParam<
    never,
    IngressAccessTokenOrderBy
  >({
    pageSize: 10,
    order: '-createdAt',
    orderFields: ['createdAt', 'expiresAt'],
  });
  const [tokenUse, setTokenUse] = useQueryState(
    'tokenUse',
    tokenUseParser.withOptions({ history: 'replace' }),
  );
  const showTokenList = (use: AccessTokenUse) => {
    setTokenUse(use);
    page.setTablePaginationOption({ current: 1 });
  };
  const isDeployment = frontend.entityType === 'deployment';
  const variables = {
    ingressId: frontend.ingressId,
    entityId: frontend.entityId,
    isDeployment,
    hasUser: tokenUse === 'personal',
    limit: page.variables.limit,
    offset: page.variables.offset,
    orderBy: page.variables.orderBy,
  };
  const deferredVariables = useDeferredValue(variables);

  const {
    ingress: result,
    myHeldPermissions,
    deployment,
    session,
  } = useLazyLoadQuery<AppAddressAccessTokensTabQuery>(
    graphql`
      query AppAddressAccessTokensTabQuery(
        $ingressId: UUID!
        $entityId: UUID!
        $isDeployment: Boolean!
        $hasUser: Boolean!
        $limit: Int!
        $offset: Int!
        $orderBy: [IngressAccessTokenOrderBy!]
      ) {
        ingress(id: $ingressId) @catch {
          accessTokens(
            filter: { hasUser: $hasUser }
            limit: $limit
            offset: $offset
            orderBy: $orderBy
          ) {
            totalCount
            items {
              fieldId
              userId
              expiresAt
              createdAt
            }
          }
        }
        # The names the issue dialog shows.
        deployment(id: $entityId) @include(if: $isDeployment) @catch(to: NULL) {
          name
        }
        session(id: $entityId) @skip(if: $isDeployment) @catch(to: NULL) {
          name
        }
        # The server's own decision for issuing and deleting a token.
        myHeldPermissions(
          input: {
            items: [
              {
                scopeType: "ingress"
                scopeId: $ingressId
                entityType: "ingress"
              }
            ]
          }
        ) {
          items {
            permissions
          }
        }
      }
    `,
    deferredVariables,
    page.queryOptions,
  );

  const [commitDelete, isDeleting] =
    useMutation<AppAddressAccessTokensTabDeleteMutation>(graphql`
      mutation AppAddressAccessTokensTabDeleteMutation($id: UUID!) {
        purgeIngressAccessToken(id: $id) {
          fieldId
        }
      }
    `);

  const isRefused =
    !!result &&
    !result.ok &&
    result.errors.every((error) =>
      isPermissionDeniedCode(getErrorCode(error) ?? ''),
    );
  if (result && !result.ok && !isRefused) {
    throw new Error(
      result.errors.map((error) => getErrorCode(error)).join(', ') ||
        'AppAddressAccessTokensTabQuery failed.',
    );
  }
  const accessTokens = result?.ok ? result.value?.accessTokens : undefined;
  const canManage =
    !!myHeldPermissions?.items[0]?.permissions.includes('UPDATE');
  const isStale =
    !_.isEqual(deferredVariables, variables) ||
    page.queryOptions.fetchKey !== page.fetchKey;
  useLastPageFallback({
    current: page.tablePaginationOption.current,
    pageSize: page.tablePaginationOption.pageSize,
    totalCount: accessTokens?.totalCount ?? 0,
    isStale: !accessTokens || isStale,
    onChangePage: (current) => page.setTablePaginationOption({ current }),
  });

  if (isRefused) {
    return (
      <BAIAlert
        type="warning"
        showIcon
        title={t('appAddress.TokenReadDenied')}
      />
    );
  }

  // The target's name, and the port or the app of the address.
  const appLabel = [
    (isDeployment ? deployment : session)?.name ?? frontend.entityId,
    !isDeployment
      ? frontend.appName
      : frontend.targetPort
        ? t('ingressGatewayGroup.PortNumber', { port: frontend.targetPort })
        : t('appAddress.FirstPortOfRevision'),
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      <BAIFlex justify="between" wrap="wrap" gap="sm">
        <BAISegmentedControl
          aria-label={t('appAddress.TokenUse')}
          value={tokenUse}
          onChange={(value) => showTokenList(value as AccessTokenUse)}
        >
          <BAISegmentedControlItem
            value="shared"
            label={t('appAddress.TokenUseShared')}
          />
          <BAISegmentedControlItem
            value="personal"
            label={t('appAddress.TokenUsePersonal')}
          />
        </BAISegmentedControl>
        {canManage ? (
          <BAIButton
            type="primary"
            icon={<PlusIcon />}
            onClick={() => setIsIssuing(true)}
          >
            {t('appAddress.CreateToken')}
          </BAIButton>
        ) : null}
      </BAIFlex>
      <BAIText type="secondary">
        {tokenUse === 'personal'
          ? t('appAddress.TokenNoticePersonal')
          : t('appAddress.TokenNotice')}
      </BAIText>
      {/* While it is replaced, the open address and the new one both count. */}
      {frontend.ingressGatewayGroupPurpose === 'PUBLIC' &&
      frontend.previousAddress?.ingressGatewayGroupPurpose !==
        'AUTHENTICATED' ? (
        <BAIAlert
          type="info"
          showIcon
          title={t('appAddress.TokenPublicNotice')}
        />
      ) : null}
      <BAITable
        rowKey="fieldId"
        scroll={{ x: 'max-content' }}
        loading={isStale}
        dataSource={[...(accessTokens?.items ?? [])]}
        order={page.order}
        onChangeOrder={page.setOrder}
        columns={[
          {
            key: 'id',
            title: t('general.ID'),
            render: (__, record) => (
              <BAINameActionCell
                title={
                  <BAIText copyable={{ text: record.fieldId }}>
                    {record.fieldId}
                  </BAIText>
                }
                showActions="always"
                actions={
                  canManage
                    ? [
                        {
                          key: 'delete',
                          title: t('appAddress.DeleteToken'),
                          icon: <Trash2 size="1em" />,
                          type: 'danger',
                          // Only a deployment group issues one with no expiry.
                          disabled: record.expiresAt
                            ? false
                            : { reason: t('appAddress.TokenNotDeletable') },
                          onClick: () => setDeletingId(record.fieldId),
                        },
                      ]
                    : []
                }
              />
            ),
          },
          // The column follows the rows on screen, not the choice being read.
          ...(deferredVariables.hasUser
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
            render: (__, record) =>
              record.expiresAt ? (
                <BAIFlex gap="xs">
                  {dayjs(record.expiresAt).format('ll LT')}
                  {dayjs(record.expiresAt).isBefore(dayjs()) ? (
                    <BAIBadge color="error" text={t('appAddress.Expired')} />
                  ) : null}
                </BAIFlex>
              ) : (
                t('deployment.accessToken.NoExpiration')
              ),
          },
          {
            key: 'createdAt',
            title: t('deployment.CreatedAt'),
            sorter: true,
            render: (__, record) => dayjs(record.createdAt).format('ll LT'),
          },
        ]}
        pagination={{
          ...page.tablePaginationOption,
          total: accessTokens?.totalCount ?? 0,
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
              page.updateFetchKey();
            },
            onError: (error) => {
              message.error(getErrorMessage(error));
            },
          });
        }}
        onCancel={() => setDeletingId(null)}
      />
      <BAIUnmountAfterClose>
        <AppAddressAccessTokenCreateModal
          open={isIssuing}
          ingressId={frontend.ingressId}
          appLabel={appLabel}
          defaultUsage={tokenUse}
          onRequestClose={() => setIsIssuing(false)}
          onIssued={(issued, usage) => {
            onTokenIssued(issued);
            if (usage !== tokenUse) showTokenList(usage);
            page.updateFetchKey();
          }}
        />
      </BAIUnmountAfterClose>
    </BAIFlex>
  );
};

export default AppAddressAccessTokensTab;
