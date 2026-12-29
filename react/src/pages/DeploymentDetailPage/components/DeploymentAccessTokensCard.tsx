/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { DeploymentAccessTokensCardDeleteMutation } from '../../../__generated__/DeploymentAccessTokensCardDeleteMutation.graphql';
import { DeploymentAccessTokensCardListQuery } from '../../../__generated__/DeploymentAccessTokensCardListQuery.graphql';
import { DeploymentAccessTokensCard_deployment$key } from '../../../__generated__/DeploymentAccessTokensCard_deployment.graphql';
import { App } from '../../../app-shim';
import { useBAIPaginationOptionState } from '../../../hooks/reactPaginationQueryOptions';
import { Heading } from '@lablup/ui-common/Heading';
import {
  BAISkeleton,
  BAIButton,
  BAICard,
  BAIDeleteConfirmModal,
  BAIFetchKeyButton,
  BAIFlex,
  BAINameActionCell,
  type BAINameActionCellAction,
  disabledReason,
  BAIQuestionIconWithTooltip,
  BAITable,
  BAIText,
  INITIAL_FETCH_KEY,
  useBAILogger,
  useFetchKey,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { Trash2, PlusIcon } from 'lucide-react';
import React, {
  Suspense,
  useDeferredValue,
  useState,
  useTransition,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
} from 'react-relay';

interface DeploymentAccessTokensCardProps {
  deploymentFrgmt: DeploymentAccessTokensCard_deployment$key;
  deploymentId: string;
  isOwnedByCurrentUser?: boolean;
  isDeploymentDestroying?: boolean;
  /** The page owns the create flow, which outlives this card's tab. */
  onCreateClick: () => void;
  /** Bumped by the page to reload the list. */
  fetchKey?: string;
  cardRef?: React.RefObject<HTMLDivElement | null>;
}

const DeploymentAccessTokensCard: React.FC<DeploymentAccessTokensCardProps> = ({
  deploymentFrgmt,
  deploymentId,
  isOwnedByCurrentUser = true,
  isDeploymentDestroying = false,
  onCreateClick,
  fetchKey: pageFetchKey = INITIAL_FETCH_KEY,
  cardRef,
}) => {
  'use memo';
  const { t } = useTranslation();
  const [isPendingRefetch, startRefetchTransition] = useTransition();
  const [fetchKey, updateFetchKey] = useFetchKey();

  // useDeferredValue schedules Relay re-renders at low priority so the card
  // header stays interactive while the list suspends.
  const deferredFetchKey = useDeferredValue(
    pageFetchKey === INITIAL_FETCH_KEY
      ? fetchKey
      : `${pageFetchKey}-${fetchKey}`,
  );

  const deployment = useFragment(
    graphql`
      fragment DeploymentAccessTokensCard_deployment on Deployment {
        url
      }
    `,
    deploymentFrgmt,
  );

  const handleRefetch = () => {
    startRefetchTransition(() => {
      updateFetchKey();
    });
  };

  const hasEndpointUrl = !!deployment.url;
  // The reason rides inside the disabled flag (`BAINameActionCellAction`'s
  // union), so "disabled with no reason" — the FR-3679 defect — cannot be
  // expressed. Ordered most- to least-specific.
  const mutationDisabled: BAINameActionCellAction['disabled'] =
    isDeploymentDestroying
      ? { reason: t('deployment.DeploymentStopped') }
      : !isOwnedByCurrentUser
        ? { reason: t('deployment.accessToken.OnlyOwnerCanManage') }
        : false;
  // Creating is additionally blocked until the manager issues a network
  // endpoint — a token would have nothing to authenticate against.
  const createDisabled: BAINameActionCellAction['disabled'] = mutationDisabled
    ? mutationDisabled
    : !hasEndpointUrl
      ? { reason: t('deployment.accessToken.EndpointNotIssuedYet') }
      : false;

  return (
    <BAICard
      ref={cardRef}
      title={
        <BAIFlex gap="xs" align="center">
          <Heading level={5}>{t('deployment.tab.AccessTokens')}</Heading>
          <BAIQuestionIconWithTooltip
            title={t('deployment.tab.description.AccessTokens')}
          />
        </BAIFlex>
      }
      extra={
        <BAIFlex gap="xs" align="center">
          <BAIFetchKeyButton
            loading={isPendingRefetch}
            value=""
            onChange={handleRefetch}
          />
          <BAIButton
            type="primary"
            icon={<PlusIcon />}
            disabled={!!createDisabled}
            title={disabledReason(createDisabled)}
            onClick={onCreateClick}
          >
            {t('deployment.accessToken.Create')}
          </BAIButton>
        </BAIFlex>
      }
      styles={{ body: { paddingTop: 0 } }}
    >
      <Suspense fallback={<BAISkeleton />}>
        <DeploymentAccessTokensTable
          deploymentId={deploymentId}
          fetchKey={deferredFetchKey}
          isPendingRefetch={isPendingRefetch}
          deleteDisabled={mutationDisabled}
          onAfterDelete={handleRefetch}
        />
      </Suspense>
    </BAICard>
  );
};

// ---------------------------------------------------------------------------
// Inner table component — owns the data fetch and per-row delete mutation so
// the BAICard header above can remain visible while the list suspends.
// ---------------------------------------------------------------------------

interface DeploymentAccessTokensTableProps {
  deploymentId: string;
  fetchKey: string;
  isPendingRefetch: boolean;
  /** `{ reason }` disables deleting and says why; `false` enables it. */
  deleteDisabled?: BAINameActionCellAction['disabled'];
  onAfterDelete: () => void;
}

const DeploymentAccessTokensTable: React.FC<
  DeploymentAccessTokensTableProps
> = ({
  deploymentId,
  fetchKey,
  isPendingRefetch,
  deleteDisabled,
  onAfterDelete,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const [deletingToken, setDeletingToken] = useState<{
    id: string;
    fieldId: string;
  } | null>(null);

  // First load serves cached tokens immediately + refreshes in the background;
  // an explicit refresh / a just-created token bumps the (deferred) fetchKey so
  // those go network-only. Mirrors DeploymentRevisionHistoryTab / Replicas.
  const isInitialFetch = fetchKey === INITIAL_FETCH_KEY;

  const {
    baiPaginationOption,
    tablePaginationOption,
    setTablePaginationOption,
  } = useBAIPaginationOptionState({ current: 1, pageSize: 10 });
  const queryVariables = {
    deploymentId,
    limit: baiPaginationOption.limit,
    offset: baiPaginationOption.offset,
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);

  const { deployment: listData } =
    useLazyLoadQuery<DeploymentAccessTokensCardListQuery>(
      graphql`
        query DeploymentAccessTokensCardListQuery(
          $deploymentId: UUID!
          $limit: Int!
          $offset: Int!
        ) {
          deployment(id: $deploymentId) {
            accessTokens(limit: $limit, offset: $offset) {
              totalCount
              items {
                id
                fieldId
                createdAt
                expiresAt
              }
            }
          }
        }
      `,
      deferredQueryVariables,
      {
        fetchKey,
        fetchPolicy: isInitialFetch ? 'store-and-network' : 'network-only',
      },
    );

  type AccessTokenNode = NonNullable<
    NonNullable<typeof listData>['accessTokens']
  >['items'][number];

  const accessTokens = listData?.accessTokens?.items ?? [];

  const [commitDelete, isDeletingToken] =
    useMutation<DeploymentAccessTokensCardDeleteMutation>(graphql`
      mutation DeploymentAccessTokensCardDeleteMutation($id: UUID!) {
        purgeDeploymentAccessToken(id: $id) {
          id
          fieldId
        }
      }
    `);

  return (
    <>
      <BAITable<AccessTokenNode>
        scroll={{ x: 'max-content' }}
        rowKey="id"
        loading={
          isPendingRefetch ||
          isDeletingToken ||
          deferredQueryVariables !== queryVariables
        }
        dataSource={accessTokens}
        pagination={{
          pageSize: tablePaginationOption.pageSize,
          current: tablePaginationOption.current,
          total: listData?.accessTokens?.totalCount ?? 0,
          onChange(current, pageSize) {
            if (_.isNumber(current) && _.isNumber(pageSize)) {
              setTablePaginationOption({ pageSize, current });
            }
          },
        }}
        resizable
        columns={[
          {
            key: 'id',
            title: t('general.ID'),
            dataIndex: 'fieldId',
            render: (_text, row) => {
              if (!row) return '-';
              return (
                <BAINameActionCell
                  title={
                    <BAIText copyable={{ text: row.fieldId }}>
                      {row.fieldId}
                    </BAIText>
                  }
                  showActions="always"
                  actions={[
                    {
                      key: 'delete',
                      title: t('deployment.accessToken.Delete'),
                      icon: <Trash2 size="1em" />,
                      type: 'danger',
                      disabled: deleteDisabled,
                      onClick: () =>
                        setDeletingToken({
                          id: row.id,
                          fieldId: row.fieldId,
                        }),
                    },
                  ]}
                />
              );
            },
          },
          {
            key: 'createdAt',
            title: t('deployment.CreatedAt'),
            dataIndex: 'createdAt',
            render: (_text, row) =>
              row?.createdAt ? dayjs(row.createdAt).format('ll LT') : '-',
          },
          {
            key: 'expiresAt',
            title: t('deployment.accessToken.Expiration'),
            dataIndex: 'expiresAt',
            render: (_text, row) =>
              row?.expiresAt
                ? dayjs(row.expiresAt).format('ll LT')
                : t('deployment.accessToken.NoExpiration'),
          },
        ]}
      />
      <BAIDeleteConfirmModal
        open={!!deletingToken}
        title={t('deployment.accessToken.Delete')}
        target={t('deployment.AccessToken')}
        items={
          deletingToken
            ? [{ key: deletingToken.fieldId, label: deletingToken.fieldId }]
            : []
        }
        confirmText={t('data.folders.DeleteForeverConfirmText')}
        requireConfirmInput
        inputProps={{ placeholder: t('data.folders.DeleteForeverConfirmText') }}
        okButtonProps={{ loading: isDeletingToken }}
        onOk={() => {
          if (!deletingToken) return;
          commitDelete({
            variables: { id: deletingToken.fieldId },
            onCompleted: (_res, errors) => {
              if (errors && errors.length > 0) {
                logger.error(errors[0]);
                message.error(errors[0]?.message ?? t('dialog.ErrorOccurred'));
                return;
              }
              message.success(t('deployment.accessToken.Deleted'));
              setDeletingToken(null);
              onAfterDelete();
            },
            onError: (err) => {
              logger.error(err);
              message.error(getErrorMessage(err, t('dialog.ErrorOccurred')));
            },
          });
        }}
        onCancel={() => setDeletingToken(null)}
      />
    </>
  );
};

export default DeploymentAccessTokensCard;
