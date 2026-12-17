/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionListMineQuery } from '../../../__generated__/SessionListMineQuery.graphql';
import type {
  ScopedSessionFilter,
  SessionListScopedQuery,
  SessionListScopedQuery$data,
  SessionOrderBy,
} from '../../../__generated__/SessionListScopedQuery.graphql';
import type { CardScope } from '../cardScope';
import { readPrimary } from '../panelPermission';
import React from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';

export type SessionRow = NonNullable<
  CaughtPage<SessionListScopedQuery$data['sessions']>
>['items'][number];

type CaughtPage<R> = R extends { ok: true; value: infer V } ? V : never;

export interface SessionPage {
  count: number;
  rows: ReadonlyArray<SessionRow>;
}

interface SessionQueryArgs {
  filter: ScopedSessionFilter;
  orderBy: ReadonlyArray<SessionOrderBy>;
  limit: number;
  offset: number;
  fetchKey: string;
}

export interface SessionListProps extends SessionQueryArgs {
  scope: CardScope;
  children: (page: SessionPage) => React.ReactNode;
}

type Page = {
  readonly totalCount: number;
  readonly items: ReadonlyArray<SessionRow>;
} | null;

const toPage = (page: Page | undefined): SessionPage => ({
  count: page?.totalCount ?? 0,
  rows: page?.items ?? [],
});

const MineSessions: React.FC<
  SessionQueryArgs & {
    projectId: string;
    children: (page: SessionPage) => React.ReactNode;
  }
> = ({ projectId, filter, orderBy, limit, offset, fetchKey, children }) => {
  'use memo';
  const data = useLazyLoadQuery<SessionListMineQuery>(
    graphql`
      query SessionListMineQuery(
        $filter: ScopedSessionFilter!
        $orderBy: [SessionOrderBy!]!
        $limit: Int!
        $offset: Int!
      ) {
        sessions: mySessions(
          filter: $filter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) @catch(to: RESULT) {
          totalCount
          items {
            entityId
            createdAt
            ...BAISessionNodesV2Fragment
          }
        }
      }
    `,
    {
      filter: { ...filter, projectId: { equals: projectId } },
      orderBy: [...orderBy],
      limit,
      offset,
    },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  return children(toPage(readPrimary(data.sessions)));
};

const ScopedSessions: React.FC<
  SessionQueryArgs & {
    scope: Exclude<CardScope, { kind: 'mine' }>;
    children: (page: SessionPage) => React.ReactNode;
  }
> = ({ scope, filter, orderBy, limit, offset, fetchKey, children }) => {
  'use memo';
  const data = useLazyLoadQuery<SessionListScopedQuery>(
    graphql`
      query SessionListScopedQuery(
        $scope: SessionScope!
        $filter: ScopedSessionFilter!
        $orderBy: [SessionOrderBy!]!
        $limit: Int!
        $offset: Int!
      ) {
        sessions: scopedSessions(
          scope: $scope
          filter: $filter
          orderBy: $orderBy
          limit: $limit
          offset: $offset
        ) @catch(to: RESULT) {
          totalCount
          items {
            entityId
            createdAt
            ...BAISessionNodesV2Fragment
          }
        }
      }
    `,
    {
      scope:
        scope.kind === 'project'
          ? { projectIds: [scope.projectId] }
          : { domainIds: [scope.domainId] },
      filter,
      orderBy: [...orderBy],
      limit,
      offset,
    },
    { fetchPolicy: 'store-and-network', fetchKey },
  );
  return children(toPage(readPrimary(data.sessions)));
};

/** One page of sessions in the card's scope, for the session list cards. */
const SessionList: React.FC<SessionListProps> = ({ scope, ...props }) => {
  'use memo';
  return scope.kind === 'mine' ? (
    <MineSessions projectId={scope.projectId} {...props} />
  ) : (
    <ScopedSessions scope={scope} {...props} />
  );
};

export default SessionList;

export type { ScopedSessionFilter };

/** Columns a session list adds when its rows span projects: which project and resource group. */
export const crossProjectColumns = (scope: CardScope): Array<string> =>
  scope.kind === 'domain' ? ['project', 'resourceGroup'] : [];

/** Narrows a session filter to the card's resource group setting (UUIDs); no setting reads every group. */
export const inResourceGroups = (
  filter: ScopedSessionFilter,
  resourceGroups: ReadonlyArray<string> | undefined,
): ScopedSessionFilter =>
  resourceGroups?.length
    ? { ...filter, resourceGroupId: { in: [...resourceGroups] } }
    : filter;
