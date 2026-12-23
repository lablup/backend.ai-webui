/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { QuotaScopeTableQuery } from '../../../__generated__/QuotaScopeTableQuery.graphql';
import { App } from '../../../app-shim';
import { bytesToGB } from '../../../helper/index';
import QuotaSettingModal from './QuotaSettingModal';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import {
  BAINameActionCell,
  BAITable,
  BAIText,
  BAIUnmountAfterClose,
  formatNumber,
} from 'backend.ai-ui';
import { SquarePenIcon } from 'lucide-react';
import React, { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

export type QuotaScopeType = 'user' | 'project';

interface Props {
  scopeType: QuotaScopeType;
  /** `entityId` of the picked user or project. Nothing is requested while it is undefined. */
  scopeId?: string;
}

const QuotaScopeTable: React.FC<Props> = ({ scopeType, scopeId }) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();

  // Defer the scope id so switching scopes keeps the previous row visible
  // until the new data arrives, instead of falling through to the Suspense
  // fallback for one render.
  const queryVariables = {
    userId: scopeId ?? '',
    projectId: scopeId ?? '',
    skipUser: !scopeId || scopeType !== 'user',
    skipProject: !scopeId || scopeType !== 'project',
  };
  const deferredQueryVariables = useDeferredValue(queryVariables);
  const skipAll =
    deferredQueryVariables.skipUser && deferredQueryVariables.skipProject;

  const { user, project } = useLazyLoadQuery<QuotaScopeTableQuery>(
    graphql`
      query QuotaScopeTableQuery(
        $userId: UUID!
        $projectId: UUID!
        $skipUser: Boolean!
        $skipProject: Boolean!
      ) {
        user(id: $userId) @skip(if: $skipUser) {
          id
          entityId
          email
          storagePolicy {
            entityId
            name
            maxQuotaScopeSize
            maxVfolderCount
          }
        }
        project(id: $projectId) @skip(if: $skipProject) {
          id
          entityId
          name
          storagePolicy {
            entityId
            name
            maxQuotaScopeSize
            maxVfolderCount
          }
        }
      }
    `,
    deferredQueryVariables,
    {
      // `@skip` alone still issues the request; pair with `store-only` to
      // suppress the network call entirely when no scope is picked.
      fetchPolicy: skipAll ? 'store-only' : 'store-and-network',
    },
  );

  const [isQuotaSettingModalOpen, setIsQuotaSettingModalOpen] = useState(false);

  const scope = scopeType === 'project' ? project : user;
  const row = scope
    ? {
        id: scope.id,
        entityId: scope.entityId,
        name: project && scopeType === 'project' ? project.name : user?.email,
        storagePolicy: scope.storagePolicy,
      }
    : null;

  return (
    <>
      <BAITable
        rowKey="id"
        pagination={false}
        loading={queryVariables !== deferredQueryVariables}
        columns={[
          {
            title: t('storageHost.quotaSettings.QuotaScope'),
            key: 'name',
            render: (_value: unknown, record) => (
              <BAINameActionCell
                title={
                  <BAIText ellipsis={{ tooltip: true }} style={{ minWidth: 0 }}>
                    {record.name}
                  </BAIText>
                }
                showActions="always"
                actions={[
                  {
                    key: 'edit',
                    title: t('button.Edit'),
                    icon: <SquarePenIcon />,
                    onClick: () => setIsQuotaSettingModalOpen(true),
                    // Disable edit button while loading new data
                    disabled: queryVariables !== deferredQueryVariables,
                  },
                ]}
              />
            ),
          },
          {
            title: t('storageHost.StoragePolicy'),
            key: 'storagePolicy',
            render: (_value: unknown, record) =>
              record.storagePolicy?.name ?? '-',
          },
          {
            title: t('storageHost.MaxQuotaScopeSize') + ' (GB)',
            key: 'maxQuotaScopeSize',
            render: (_value: unknown, record) =>
              formatNumber(
                bytesToGB(record.storagePolicy?.maxQuotaScopeSize ?? 0) || '-',
              ),
          },
          {
            title: t('storageHost.MaxFolderCount'),
            key: 'maxVfolderCount',
            render: (_value: unknown, record) =>
              record.storagePolicy?.maxVfolderCount ?? '-',
          },
          // TODO(needs-backend): usage per quota scope, until the storage proxy
          // usage API exists the table shows the policy limits only.
        ]}
        dataSource={row ? [row] : []}
        locale={{
          emptyText: (
            // antd `Empty` -> `EmptyState` (MAPPING §4): `description` becomes
            // the required string `title`.
            <EmptyState
              style={{ width: '100%' }}
              title={t('storageHost.quotaSettings.SelectFirst')}
            />
          ),
        }}
      />
      <BAIUnmountAfterClose>
        <QuotaSettingModal
          open={isQuotaSettingModalOpen}
          scopeType={scopeType}
          scopeEntityId={row?.entityId}
          scopeName={row?.name ?? undefined}
          currentPolicyId={row?.storagePolicy?.entityId}
          onRequestClose={() => setIsQuotaSettingModalOpen(false)}
          onUpdated={() =>
            message.success(
              t('storageHost.quotaSettings.QuotaScopeSuccessfullyUpdated'),
            )
          }
        />
      </BAIUnmountAfterClose>
    </>
  );
};

export default QuotaScopeTable;
