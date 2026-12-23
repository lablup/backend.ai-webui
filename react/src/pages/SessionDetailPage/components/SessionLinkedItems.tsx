/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionLinkedItemsQuery } from '../../../__generated__/SessionLinkedItemsQuery.graphql';
import FolderLink from '../../../components/FolderLink';
import { useIsSuperAdmin } from '../../../hooks/useIsDomainAdmin';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { BAIFlex, BAILink, BAITable, BAIText } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const SessionLinkedItems: React.FC<{
  sessionId: string;
  fetchKey: string;
  /** The session list of the current console. */
  listPath: string;
}> = ({ sessionId, fetchKey, listPath }) => {
  'use memo';
  const { t } = useTranslation();
  const isSuperAdmin = useIsSuperAdmin();
  const { session } = useLazyLoadQuery<SessionLinkedItemsQuery>(
    graphql`
      query SessionLinkedItemsQuery($id: UUID!) {
        session(id: $id) @required(action: THROW) {
          mainKernelGroup {
            vfolderMounts(limit: 100) {
              totalCount
              items {
                fieldId
                mountDestination
                mountPermission
                vfolder {
                  entityId
                  name
                }
              }
            }
          }
          replica {
            deploymentId
            revision {
              deployment {
                name
              }
            }
          }
          dependencies {
            entityId
            name
          }
          dependencyIds
        }
      }
    `,
    { id: sessionId },
    // A refresh keeps the rows on screen and the page's transition unblocked.
    { fetchKey, fetchPolicy: 'store-and-network' },
  );

  const mounts = session.mainKernelGroup?.vfolderMounts.items ?? [];
  const mountCount = session.mainKernelGroup?.vfolderMounts.totalCount ?? 0;
  const { replica, dependencies, dependencyIds } = session;

  if (!mounts.length && !replica && !dependencyIds.length) {
    return <EmptyState title={t('session.NoLinkedItems')} isCompact />;
  }

  return (
    <BAIFlex direction="column" align="stretch" gap="lg">
      {mounts.length > 0 && (
        <BAIFlex direction="column" align="stretch" gap="xs">
          <BAIText strong>{t('session.launcher.MountedFolders')}</BAIText>
          <BAITable
            rowKey="fieldId"
            scroll={{ x: 'max-content' }}
            pagination={false}
            dataSource={[...mounts]}
            columns={[
              {
                key: 'name',
                title: t('data.folders.Name'),
                // The folder is `null` when the viewer may not read it.
                render: (_value, mount) =>
                  mount.vfolder ? (
                    <FolderLink
                      folderId={mount.vfolder.entityId}
                      folderName={mount.vfolder.name}
                      showIcon
                    />
                  ) : (
                    '-'
                  ),
              },
              {
                key: 'mountDestination',
                title: t('autoMount.MountDestination'),
                dataIndex: 'mountDestination',
              },
              {
                key: 'mountPermission',
                title: t('data.folders.MountPermission'),
                render: (_value, mount) =>
                  mount.mountPermission === 'READ_WRITE'
                    ? t('data.ReadWrite')
                    : mount.mountPermission === 'READ_ONLY'
                      ? t('data.ReadOnly')
                      : '-',
              },
            ]}
          />
          {mountCount > mounts.length && (
            <BAIText type="secondary">
              {t('session.LinkedFoldersTruncated', {
                shown: mounts.length,
                total: mountCount,
              })}
            </BAIText>
          )}
        </BAIFlex>
      )}
      {replica && (
        <BAIFlex direction="column" align="start" gap="xs">
          <BAIText strong>{t('deployment.Deployment')}</BAIText>
          {/* The admin console opens a deployment to superadmins only. */}
          {listPath.startsWith('/admin/') && !isSuperAdmin ? (
            <BAIText>
              {replica.revision?.deployment?.name ?? replica.deploymentId}
            </BAIText>
          ) : (
            <BAILink
              type="hover"
              to={`${listPath.replace(/session$/, 'deployments')}/${replica.deploymentId}`}
            >
              {replica.revision?.deployment?.name ?? replica.deploymentId}
            </BAILink>
          )}
        </BAIFlex>
      )}
      {dependencyIds.length > 0 && (
        <BAIFlex direction="column" align="start" gap="xs">
          <BAIText strong>{t('session.DependsOn')}</BAIText>
          {_.map(dependencies, (dependency) => (
            <BAILink
              key={dependency.entityId}
              type="hover"
              to={`${listPath}/${dependency.entityId}`}
            >
              {dependency.name}
            </BAILink>
          ))}
          {/* `dependencies` leaves out the sessions the viewer may not read. */}
          {_.map(
            _.difference(dependencyIds, _.map(dependencies, 'entityId')),
            (id) => (
              <BAIText key={id} code copyable>
                {id}
              </BAIText>
            ),
          )}
        </BAIFlex>
      )}
    </BAIFlex>
  );
};

export default SessionLinkedItems;
