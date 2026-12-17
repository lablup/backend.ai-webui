/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { UsersPanelDomainQuery } from '../../../__generated__/UsersPanelDomainQuery.graphql';
import type { UsersPanelProjectQuery } from '../../../__generated__/UsersPanelProjectQuery.graphql';
import type { CardScope } from '../cardScope';
import StatRow, { type StatRowItem } from '../charts/StatRow';
import { countText, readCounts } from '../countAliases';
import type { PanelComponentProps } from '../types';
import ScopedCard from './ScopedCard';
import React, { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

const useAccountStats = (
  active: number | null,
  inactive: number | null,
): Array<StatRowItem> => {
  'use memo';
  const { t } = useTranslation();
  return [
    {
      key: 'active',
      label: t('general.Active'),
      value: countText(active),
    },
    {
      key: 'inactive',
      label: t('general.Inactive'),
      value: countText(inactive),
    },
  ];
};

const ProjectUsers: React.FC<{ projectId: string; fetchKey: string }> = ({
  projectId,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const variables = useDeferredValue({ projectId });
  const data = useLazyLoadQuery<UsersPanelProjectQuery>(
    graphql`
      query UsersPanelProjectQuery($projectId: UUID!) {
        active: scopedUsers(
          orderBy: [{ email: ASC }]
          scope: { projectIds: [$projectId] }
          filter: { isActive: true }
          limit: 1
        ) @catch(to: RESULT) {
          totalCount
        }
        inactive: scopedUsers(
          orderBy: [{ email: ASC }]
          scope: { projectIds: [$projectId] }
          filter: { isActive: false }
          limit: 1
        ) @catch(to: RESULT) {
          totalCount
        }
        adminRoles: scopedRoles(
          scope: { projectIds: [$projectId] }
          filter: {
            state: { equals: READY }
            permissions: { some: { entityType: { iEquals: "scope_admin" } } }
          }
          limit: 5
        ) @catch(to: RESULT) {
          items {
            entityId
            name
            users(limit: 1) {
              totalCount
            }
          }
        }
      }
    `,
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const counts = readCounts(data, ['active', 'inactive']);
  const accountStats = useAccountStats(counts.active, counts.inactive);
  const roles = data.adminRoles.ok ? (data.adminRoles.value?.items ?? []) : [];
  // One stat per admin role; the manager counts its members, nothing is summed here.
  return (
    <StatRow
      items={[
        ...accountStats,
        ...roles.map((role) => ({
          key: role.entityId,
          label:
            roles.length > 1
              ? `${t('dashboard.card.Admins')} \u00b7 ${role.name}`
              : t('dashboard.card.Admins'),
          value: String(role.users.totalCount),
        })),
      ]}
    />
  );
};

/** Domain admins are the accounts with the `ADMIN` role in the domain. */
const DomainUsers: React.FC<{ domainId: string; fetchKey: string }> = ({
  domainId,
  fetchKey,
}) => {
  'use memo';
  const { t } = useTranslation();
  const variables = useDeferredValue({ domainId });
  const data = useLazyLoadQuery<UsersPanelDomainQuery>(
    graphql`
      query UsersPanelDomainQuery($domainId: UUID!) {
        active: scopedUsers(
          orderBy: [{ email: ASC }]
          scope: { domainIds: [$domainId] }
          filter: { isActive: true }
          limit: 1
        ) @catch(to: RESULT) {
          totalCount
        }
        inactive: scopedUsers(
          orderBy: [{ email: ASC }]
          scope: { domainIds: [$domainId] }
          filter: { isActive: false }
          limit: 1
        ) @catch(to: RESULT) {
          totalCount
        }
        admins: scopedUsers(
          orderBy: [{ email: ASC }]
          scope: { domainIds: [$domainId] }
          filter: { isActive: true, role: { equals: ADMIN } }
          limit: 1
        ) @catch(to: RESULT) {
          totalCount
        }
      }
    `,
    variables,
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  const counts = readCounts(data, ['active', 'inactive', 'admins']);
  const accountStats = useAccountStats(counts.active, counts.inactive);
  return (
    <StatRow
      items={[
        ...accountStats,
        {
          key: 'admins',
          label: t('dashboard.card.Admins'),
          value: countText(counts.admins),
        },
      ]}
    />
  );
};

const UserCounts: React.FC<{ scope: CardScope; fetchKey: string }> = ({
  scope,
  fetchKey,
}) => {
  'use memo';
  switch (scope.kind) {
    case 'mine':
      return null;
    case 'project':
      return <ProjectUsers projectId={scope.projectId} fetchKey={fetchKey} />;
    case 'domain':
      return <DomainUsers domainId={scope.domainId} fetchKey={fetchKey} />;
  }
};

/** Accounts in the page's scope by status, and its admins. */
const UsersPanel: React.FC<PanelComponentProps> = ({ scope, fetchKey }) => {
  'use memo';
  const { t } = useTranslation();
  return (
    <ScopedCard
      scope={scope}
      fetchKey={fetchKey}
      heading={{
        project: {
          title: t('dashboard.card.ProjectUsers'),
          tooltip: t('dashboard.card.ProjectUsersTooltip'),
        },
        domain: {
          title: t('webui.menu.Users'),
          tooltip: t('dashboard.card.DomainUsersTooltip'),
        },
      }}
    >
      {(cardScope, key) => <UserCounts scope={cardScope} fetchKey={key} />}
    </ScopedCard>
  );
};

export default UsersPanel;
