/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { AppAddressShareListCancelMutation } from '../../../__generated__/AppAddressShareListCancelMutation.graphql';
import type { AppAddressShareListQuery } from '../../../__generated__/AppAddressShareListQuery.graphql';
import type { AppAddressShareListRevokeMutation } from '../../../__generated__/AppAddressShareListRevokeMutation.graphql';
import { App } from '../../../app-shim';
import { getErrorCode } from '../../../helper/forbiddenError';
import { useAccessibleProjects } from '../../../hooks/useAccessibleProjects';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import {
  BAIAlert,
  BAIBadge,
  BAIButton,
  BAIFlex,
  BAIPopconfirm,
  BAITable,
  ENTITY_SHARE_PERMISSION_BITS,
  INITIAL_FETCH_KEY,
  isPermissionDeniedCode,
  normalizeEntitySharePermissionBits,
  useEntitySharePermissionLabels,
  useErrorMessageResolver,
  useMutationWithPromise,
} from 'backend.ai-ui';
import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

interface AppAddressShareListProps {
  ingressId: string;
  fetchKey: string;
  onChanged: () => void;
}

const AppAddressShareList: React.FC<AppAddressShareListProps> = ({
  ingressId,
  fetchKey,
  onChanged,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { bitLabel } = useEntitySharePermissionLabels();
  const { accessibleProjects } = useAccessibleProjects();
  const deferredFetchKey = useDeferredValue(fetchKey);

  const { scopedEntityShares: result } =
    useLazyLoadQuery<AppAddressShareListQuery>(
      graphql`
        query AppAddressShareListQuery($ingressId: UUID!) {
          scopedEntityShares(
            scope: {
              targets: [{ entityType: "ingress", entityId: $ingressId }]
            }
            filter: { status: { in: [PENDING, ACCEPTED] } }
            orderBy: [{ createdAt: DESC }]
            limit: 100
          ) @catch {
            totalCount
            items {
              id
              entityId
              recipientEntityType
              recipientEntityId
              recipientEmail
              status
              permissions
              recipientEntity @catch(to: NULL) {
                __typename
                ... on User {
                  email
                }
                ... on Project {
                  name
                }
              }
            }
          }
        }
      `,
      { ingressId },
      {
        fetchKey: deferredFetchKey,
        fetchPolicy:
          deferredFetchKey === INITIAL_FETCH_KEY
            ? 'store-and-network'
            : 'network-only',
      },
    );

  const cancelShare = useMutationWithPromise<AppAddressShareListCancelMutation>(
    graphql`
      mutation AppAddressShareListCancelMutation($id: UUID!) {
        cancelEntityShare(id: $id) {
          id
          status
        }
      }
    `,
  );
  const revokeShare = useMutationWithPromise<AppAddressShareListRevokeMutation>(
    graphql`
      mutation AppAddressShareListRevokeMutation($id: UUID!) {
        revokeEntityShare(id: $id) {
          id
          status
        }
      }
    `,
  );

  if (!result.ok) {
    if (
      !result.errors.every((error) =>
        isPermissionDeniedCode(getErrorCode(error) ?? ''),
      )
    ) {
      throw new Error(
        result.errors.map((error) => getErrorCode(error)).join(', ') ||
          'AppAddressShareListQuery failed.',
      );
    }
    return (
      <BAIAlert
        type="warning"
        showIcon
        title={t('appAddress.ShareListDenied')}
      />
    );
  }
  const items = result.value?.items ?? [];
  const totalCount = result.value?.totalCount ?? 0;

  const rows = items.map((share) => {
    const isProject = share.recipientEntityType === 'project';
    const entity = share.recipientEntity;
    return {
      id: share.entityId,
      isProject,
      isAccepted: share.status === 'ACCEPTED',
      // The recipient may be unreadable to this caller.
      name:
        (entity?.__typename === 'User' ? entity.email : null) ??
        (entity?.__typename === 'Project' ? entity.name : null) ??
        share.recipientEmail ??
        accessibleProjects.find(({ id }) => id === share.recipientEntityId)
          ?.name ??
        share.recipientEntityId ??
        t('data.invitation.UnknownUser'),
      // An empty list is every permission.
      permissions: share.permissions.length
        ? normalizeEntitySharePermissionBits(share.permissions)
        : ENTITY_SHARE_PERMISSION_BITS,
    };
  });

  return (
    <BAIFlex direction="column" align="stretch" gap="xs">
      {totalCount > items.length ? (
        <BAIAlert
          type="info"
          showIcon
          title={t('appAddress.ShareListTruncated', {
            shown: items.length,
            total: totalCount,
          })}
        />
      ) : null}
      <BAITable<(typeof rows)[number]>
        rowKey="id"
        scroll={{ x: 'max-content' }}
        pagination={false}
        loading={deferredFetchKey !== fetchKey}
        dataSource={rows}
        columns={[
          {
            key: 'recipient',
            title: t('data.folders.Recipient'),
            render: (__, row) => (
              <BAIFlex gap="xs" wrap="wrap">
                <Text
                  display="block"
                  style={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}
                >
                  {row.name}
                </Text>
                {row.isProject ? <Token label={t('general.Project')} /> : null}
              </BAIFlex>
            ),
          },
          {
            key: 'permissions',
            title: t('data.folders.SharePermission'),
            render: (__, row) => row.permissions.map(bitLabel).join(', '),
          },
          {
            key: 'status',
            title: t('general.Status'),
            render: (__, row) =>
              row.isAccepted ? (
                <BAIBadge
                  color="success"
                  text={t('data.invitation.Accepted')}
                />
              ) : (
                <BAIBadge color="warning" text={t('data.invitation.Pending')} />
              ),
          },
          {
            key: 'action',
            title: '',
            render: (__, row) => (
              <BAIPopconfirm
                title={
                  row.isAccepted
                    ? t('appAddress.RevokeShareConfirm', { name: row.name })
                    : t('data.folders.CancelInvitationConfirm', {
                        email: row.name,
                      })
                }
                okText={t('button.Confirm')}
                cancelText={t('button.Cancel')}
                isDanger
                // A refusal often means the row changed: the list is read
                // again either way.
                onConfirm={async () => {
                  try {
                    await (row.isAccepted ? revokeShare : cancelShare)({
                      id: row.id,
                    });
                    message.success(
                      row.isAccepted
                        ? t('appAddress.ShareRevoked')
                        : t('data.invitation.InvitationCanceled'),
                    );
                  } catch (error) {
                    message.error(getErrorMessage(error));
                  }
                  onChanged();
                }}
              >
                <BAIButton size="small">
                  {row.isAccepted
                    ? t('appAddress.Revoke')
                    : t('data.folders.CancelInvitation')}
                </BAIButton>
              </BAIPopconfirm>
            ),
          },
        ]}
      />
    </BAIFlex>
  );
};

export default AppAddressShareList;
