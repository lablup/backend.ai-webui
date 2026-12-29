/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { FoldersPanelDomainQuery } from '../../../__generated__/FoldersPanelDomainQuery.graphql';
import type { FoldersPanelMineQuery } from '../../../__generated__/FoldersPanelMineQuery.graphql';
import type { FoldersPanelProjectQuery } from '../../../__generated__/FoldersPanelProjectQuery.graphql';
import { useVFolderInvitations } from '../../../hooks/useVFolderInvitations';
import type { CardScope } from '../cardScope';
import StatRow, { type StatRowItem } from '../charts/StatRow';
import { countText, readCounts } from '../countAliases';
import { readSecondary } from '../panelPermission';
import type { PanelComponentProps } from '../types';
import ScopedCard from './ScopedCard';
import { BAILink, useUpdateEffect } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { parseAsString, useQueryState } from 'nuqs';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

/** Ready folders against the limit, and the trash; a limit of 0 allows none, `null` is no limit. */
const useFolderStats = (
  ready: number | null,
  trash: number | null,
  limit: number | null | undefined,
): Array<StatRowItem> => {
  'use memo';
  const { t } = useTranslation();
  return [
    {
      key: 'ready',
      label: t('general.Folders'),
      value: countText(ready),
      description: _.isNil(limit)
        ? undefined
        : t('dashboard.card.FolderLimit', { max: limit }),
    },
    {
      key: 'trash',
      label: t('data.folders.TrashBin'),
      value: countText(trash),
    },
  ];
};

/** `myVFolders` is the viewer's own folders only; invitations are the page project's. */
const MineFolders: React.FC<{ projectId: string; fetchKey: string }> = ({
  projectId,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  // The app-wide FolderInvitationResponseModalOpener opens on `?invitation=true`, as the invitation notification does.
  const [, setInvitationParam] = useQueryState(
    'invitation',
    parseAsString.withOptions({ history: 'replace' }),
  );
  const [invitations, { updateInvitations }] = useVFolderInvitations({
    id: projectId,
  });
  useUpdateEffect(() => {
    updateInvitations();
  }, [fetchKey]);
  const data = useLazyLoadQuery<FoldersPanelMineQuery>(
    graphql`
      query FoldersPanelMineQuery {
        ready: myVFolders(filter: { state: { equals: READY } }, limit: 1)
          @catch(to: RESULT) {
          totalCount
        }
        trash: myVFolders(filter: { state: { equals: DELETED } }, limit: 1)
          @catch(to: RESULT) {
          totalCount
        }
        myUser @catch(to: RESULT) {
          storagePolicy {
            maxVfolderCount
          }
        }
      }
    `,
    {},
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const invitationCount = invitations.length;
  const counts = readCounts(data, ['ready', 'trash']);
  const folderStats = useFolderStats(
    counts.ready,
    counts.trash,
    readSecondary(data.myUser).value?.storagePolicy?.maxVfolderCount,
  );
  return (
    <StatRow
      items={[
        ...folderStats,
        {
          key: 'invited',
          label: t('data.Invited'),
          value: String(invitationCount),
          media:
            invitationCount > 0 ? (
              <BAILink
                style={{ textAlign: 'start' }}
                onClick={() => setInvitationParam('true')}
              >
                {t('dashboard.card.PendingCount', { count: invitationCount })}
              </BAILink>
            ) : undefined,
        },
      ]}
    />
  );
};

const ProjectFolders: React.FC<{ projectId: string; fetchKey: string }> = ({
  projectId,
  fetchKey,
}) => {
  'use memo';
  const variables = useDeferredValue({ projectId });
  const data = useLazyLoadQuery<FoldersPanelProjectQuery>(
    graphql`
      query FoldersPanelProjectQuery($projectId: UUID!) {
        ready: scopedVFolders(
          scope: { projectIds: [$projectId] }
          filter: { state: { equals: READY } }
          limit: 1
        ) @catch(to: RESULT) {
          totalCount
        }
        trash: scopedVFolders(
          scope: { projectIds: [$projectId] }
          filter: { state: { equals: DELETED } }
          limit: 1
        ) @catch(to: RESULT) {
          totalCount
        }
        project(id: $projectId) @catch(to: RESULT) {
          storagePolicy {
            maxVfolderCount
          }
        }
      }
    `,
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const counts = readCounts(data, ['ready', 'trash']);
  const items = useFolderStats(
    counts.ready,
    counts.trash,
    readSecondary(data.project).value?.storagePolicy?.maxVfolderCount,
  );
  return <StatRow items={items} />;
};

/** Folders of every project and user in the domain; the domain has no folder limit. */
const DomainFolders: React.FC<{ domainId: string; fetchKey: string }> = ({
  domainId,
  fetchKey,
}) => {
  'use memo';
  const variables = useDeferredValue({ domainId });
  const data = useLazyLoadQuery<FoldersPanelDomainQuery>(
    graphql`
      query FoldersPanelDomainQuery($domainId: UUID!) {
        ready: scopedVFolders(
          scope: { domainIds: [$domainId] }
          filter: { state: { equals: READY } }
          limit: 1
        ) @catch(to: RESULT) {
          totalCount
        }
        trash: scopedVFolders(
          scope: { domainIds: [$domainId] }
          filter: { state: { equals: DELETED } }
          limit: 1
        ) @catch(to: RESULT) {
          totalCount
        }
      }
    `,
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const counts = readCounts(data, ['ready', 'trash']);
  const items = useFolderStats(counts.ready, counts.trash, null);
  return <StatRow items={items} />;
};

const FolderCounts: React.FC<{ scope: CardScope; fetchKey: string }> = ({
  scope,
  fetchKey,
}) => {
  'use memo';
  switch (scope.kind) {
    case 'mine':
      return <MineFolders projectId={scope.projectId} fetchKey={fetchKey} />;
    case 'project':
      return <ProjectFolders projectId={scope.projectId} fetchKey={fetchKey} />;
    case 'domain':
      return <DomainFolders domainId={scope.domainId} fetchKey={fetchKey} />;
  }
};
/** Folders in the page's scope (trash apart) against the folder limit, and the trash. */
const FoldersPanel: React.FC<PanelComponentProps> = ({ scope, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <ScopedCard
      scope={scope}
      fetchKey={fetchKey}
      heading={{
        mine: { title: t('data.MyFolders') },
        project: {
          title: t('dashboard.card.ProjectFolders'),
          tooltip: t('dashboard.card.ProjectFoldersTooltip'),
        },
        domain: {
          title: t('general.Folders'),
          tooltip: t('dashboard.card.DomainFoldersTooltip'),
        },
      }}
    >
      {(cardScope, key) => <FolderCounts scope={cardScope} fetchKey={key} />}
    </ScopedCard>
  );
};

export default FoldersPanel;
