/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { backendaiClientPromise } from '.';
import { RelayEnvironment } from '../RelayEnvironment';
import { useVFolderInvitationsAcceptMutation } from '../__generated__/useVFolderInvitationsAcceptMutation.graphql';
import { useVFolderInvitationsMemberProjectsQuery } from '../__generated__/useVFolderInvitationsMemberProjectsQuery.graphql';
import { useVFolderInvitationsProjectAnswerersQuery } from '../__generated__/useVFolderInvitationsProjectAnswerersQuery.graphql';
import { useVFolderInvitationsProjectSharesQuery } from '../__generated__/useVFolderInvitationsProjectSharesQuery.graphql';
import { useVFolderInvitationsQuery } from '../__generated__/useVFolderInvitationsQuery.graphql';
import { useVFolderInvitationsRejectMutation } from '../__generated__/useVFolderInvitationsRejectMutation.graphql';
import type { ProjectContext } from '../types/projectContext';
import { mutationOptions, useCurrentUserRole } from './backendai';
import { useTanMutation } from './reactQueryAlias';
import { useIsPersonalProject } from './useAccessibleProjects';
import { useMutationWithPromise } from 'backend.ai-ui';
import { atom, useAtom, useSetAtom } from 'jotai';
import { atomFamily } from 'jotai-family';
import { atomWithDefault } from 'jotai/utils';
import * as _ from 'lodash-es';
import { fetchQuery, graphql } from 'react-relay';

/** What a share gives access to: a folder or an app (`ingress`). */
export type InvitationTargetType = 'vfolder' | 'ingress';

const PROJECT_ENTITY_TYPE = 'project';
// The v2 share search takes at most 100 recipient projects.
const MAX_RECIPIENT_PROJECTS = 100;

/** Counts the app invitations accepted, for a list of accepted apps to read again. */
export const acceptedAppShareCountAtom = atom(0);

/** A pending folder or app share offered to the current user or to the project the page is on. */
export interface InvitationItem {
  /** The share's `entityId`: what accept and reject take. */
  id: string;
  targetId: string;
  /** The folder's or app's name, when the share or the caller can read it. */
  targetName: string | null;
  /** The sharer's e-mail, when the caller may read that user. */
  sharerEmail: string | null;
  /** The entity share's permission cap. */
  permissions: ReadonlyArray<string>;
  createdAt: string;
  /** Set only where several projects' invitations are listed together. */
  recipientProjectName?: string;
}

export interface RecipientShare {
  entityId: string;
  status: string;
  permissions: ReadonlyArray<string>;
  targetEntityType: string;
  targetEntityId: string;
  /** Readable without the READ of the target. */
  targetName?: string | null;
  createdAt: string;
  recipientEntityType?: string | null;
  recipientEntityId?: string | null;
  sharer?: { email: string } | null;
  targetEntity?:
    { __typename: 'VFolder'; name: string } | { __typename: string } | null;
}

const isEntityType = (value: string | null | undefined, type: string) =>
  value?.toLowerCase() === type;

/**
 * The pending shares of `targetType` among `shares`, newest first. With `projectNames`
 * a share addressed to a project is named by it, falling back to its id.
 */
export const toInvitationItems = (
  shares: ReadonlyArray<RecipientShare>,
  projectNames?: Readonly<Record<string, string>>,
  targetType: InvitationTargetType = 'vfolder',
): InvitationItem[] =>
  _.orderBy(
    _.map(
      _.uniqBy(
        _.filter(
          shares,
          (share) =>
            share.status === 'PENDING' &&
            isEntityType(share.targetEntityType, targetType),
        ),
        'entityId',
      ),
      (share): InvitationItem => ({
        id: share.entityId,
        targetId: share.targetEntityId,
        targetName:
          share.targetName ??
          (share.targetEntity?.__typename === 'VFolder' &&
          'name' in share.targetEntity
            ? share.targetEntity.name
            : null),
        sharerEmail: share.sharer?.email ?? null,
        permissions: share.permissions,
        createdAt: share.createdAt,
        ...(projectNames &&
          isEntityType(share.recipientEntityType, PROJECT_ENTITY_TYPE) && {
            recipientProjectName:
              projectNames[share.recipientEntityId ?? ''] ??
              share.recipientEntityId ??
              undefined,
          }),
      }),
    ),
    'createdAt',
    'desc',
  );

// `sharer` and `targetEntity` are null when the caller may not read them;
// `targetName` is readable with the share.
const invitationsQuery = graphql`
  query useVFolderInvitationsQuery($targetType: String!) {
    myEntityShares(
      sides: [RECIPIENT]
      filter: {
        status: { equals: PENDING }
        targetEntityType: { equals: $targetType }
      }
      orderBy: [{ createdAt: DESC }]
      limit: 100
    ) {
      items {
        entityId
        status
        permissions
        targetEntityType
        targetEntityId
        targetName
        createdAt
        sharer {
          email
        }
        targetEntity {
          __typename
          ... on VFolder {
            name
          }
        }
      }
    }
  }
`;

// Answering a project's share takes `UPDATE` on `entity_share` in that project;
// `myEntityShares` never lists project shares.
const projectAnswerersQuery = graphql`
  query useVFolderInvitationsProjectAnswerersQuery(
    $items: [HeldPermissionQueryInput!]!
  ) {
    myHeldPermissions(input: { items: $items }) {
      items {
        scopeId
        permissions
      }
    }
  }
`;

const projectSharesQuery = graphql`
  query useVFolderInvitationsProjectSharesQuery(
    $projectIds: [UUID!]!
    $targetType: String!
  ) {
    scopedEntityShares(
      scope: { recipientProjectIds: $projectIds }
      filter: {
        status: { equals: PENDING }
        targetEntityType: { equals: $targetType }
      }
      orderBy: [{ createdAt: DESC }]
      limit: 100
    ) {
      items {
        entityId
        status
        permissions
        targetEntityType
        targetEntityId
        targetName
        createdAt
        recipientEntityType
        recipientEntityId
        sharer {
          email
        }
        targetEntity {
          __typename
          ... on VFolder {
            name
          }
        }
      }
    }
  }
`;

const memberProjectsQuery = graphql`
  query useVFolderInvitationsMemberProjectsQuery {
    myProjects(limit: 100) {
      items {
        entityId
        name
      }
    }
  }
`;

/** The pending shares addressed to `projectIds`, those the caller may answer for only. */
const loadProjectShares = async (
  targetType: InvitationTargetType,
  projectIds: ReadonlyArray<string>,
): Promise<ReadonlyArray<RecipientShare>> => {
  if (_.isEmpty(projectIds)) return [];
  const permissions =
    await fetchQuery<useVFolderInvitationsProjectAnswerersQuery>(
      RelayEnvironment,
      projectAnswerersQuery,
      {
        items: _.map(projectIds, (scopeId) => ({
          scopeType: PROJECT_ENTITY_TYPE,
          scopeId,
          entityType: 'entity_share',
        })),
      },
      { fetchPolicy: 'network-only' },
    ).toPromise();
  const answerableIds = _.map(
    _.filter(permissions?.myHeldPermissions?.items, (item) =>
      _.includes(item.permissions, 'UPDATE'),
    ),
    'scopeId',
  );
  if (_.isEmpty(answerableIds)) return [];
  const data = await fetchQuery<useVFolderInvitationsProjectSharesQuery>(
    RelayEnvironment,
    projectSharesQuery,
    { projectIds: answerableIds, targetType },
    { fetchPolicy: 'network-only' },
  ).toPromise();
  return data?.scopedEntityShares?.items ?? [];
};

const loadOwnShares = async (
  targetType: InvitationTargetType,
): Promise<ReadonlyArray<RecipientShare>> => {
  const data = await fetchQuery<useVFolderInvitationsQuery>(
    RelayEnvironment,
    invitationsQuery,
    { targetType },
    { fetchPolicy: 'network-only' },
  ).toPromise();
  return data?.myEntityShares?.items ?? [];
};

/** The caller's own invitations and those of every project they are a member of and answer for. */
const loadAllInvitations = async (
  targetType: InvitationTargetType,
): Promise<InvitationItem[]> => {
  const [own, members] = await Promise.all([
    loadOwnShares(targetType),
    fetchQuery<useVFolderInvitationsMemberProjectsQuery>(
      RelayEnvironment,
      memberProjectsQuery,
      {},
      { fetchPolicy: 'network-only' },
    ).toPromise(),
  ]);
  const projects = members?.myProjects?.items ?? [];
  // A project's folder shares are an addition: failing to read them keeps the caller's own.
  const projectShares = await loadProjectShares(
    targetType,
    _.map(projects, 'entityId').slice(0, MAX_RECIPIENT_PROJECTS),
  ).catch((error) => {
    if (targetType === 'vfolder') return [];
    throw error;
  });
  return toInvitationItems(
    [...own, ...projectShares],
    _.fromPairs(_.map(projects, (project) => [project.entityId, project.name])),
    targetType,
  );
};

/** Whose invitations a page shows: the caller's own, one project's, all of them, or none. */
type InvitationScope = 'personal' | `project:${string}` | 'all' | 'none';

const readInvitations = async (
  targetType: InvitationTargetType,
  scope: InvitationScope,
): Promise<InvitationItem[]> => {
  if (scope === 'none') return [];
  if (scope === 'all') return loadAllInvitations(targetType);
  if (scope === 'personal') {
    return toInvitationItems(
      await loadOwnShares(targetType),
      undefined,
      targetType,
    );
  }
  // A project whose folder shares cannot be read shows none rather than failing the page.
  const shares = loadProjectShares(targetType, [
    scope.slice('project:'.length),
  ]);
  return toInvitationItems(
    await (targetType === 'vfolder' ? shares.catch(() => []) : shares),
    undefined,
    targetType,
  );
};

/** `null` when app invitations could not be read: their page stays, and the modal says so. */
const loadInvitations = (
  targetType: InvitationTargetType,
  scope: InvitationScope,
): Promise<InvitationItem[] | null> => {
  const invitations = readInvitations(targetType, scope);
  return targetType === 'ingress' ? invitations.catch(() => null) : invitations;
};

const vFolderInvitationsAtomFamily = atomFamily(
  ({
    targetType,
    scope,
  }: {
    targetType: InvitationTargetType;
    scope: InvitationScope;
  }) =>
    atomWithDefault<InvitationItem[] | null | Promise<InvitationItem[] | null>>(
      async () => {
        // The Relay environment signs requests with the client, so wait for its login.
        await backendaiClientPromise;
        return loadInvitations(targetType, scope);
      },
    ),
  _.isEqual,
);

/**
 * The pending folder or app invitations of the page's project: the caller's own on
 * their personal project (an accepted share lands there), that project's on
 * any other. Without a project a superadmin gets them all, each project share
 * named by its project; anyone else none.
 */
export const useVFolderInvitations = (
  project: Pick<ProjectContext, 'id'> | null,
  targetType: InvitationTargetType = 'vfolder',
) => {
  'use memo';
  const isPersonalProject = useIsPersonalProject(project?.id);
  const isSuperAdmin = useCurrentUserRole() === 'superadmin';
  const scope: InvitationScope = !project
    ? isSuperAdmin
      ? 'all'
      : 'none'
    : isPersonalProject
      ? 'personal'
      : `project:${project.id}`;
  const [vFolderInvitations, setInvitations] = useAtom(
    vFolderInvitationsAtomFamily({ targetType, scope }),
  );

  const countAcceptedAppShare = useSetAtom(acceptedAppShareCountAtom);

  const updateInvitations = async () => {
    const invitations = await loadInvitations(targetType, scope);
    // A failed read keeps what an earlier one answered.
    if (invitations) setInvitations(invitations);
  };

  const acceptShare =
    useMutationWithPromise<useVFolderInvitationsAcceptMutation>(graphql`
      mutation useVFolderInvitationsAcceptMutation($id: UUID!) {
        acceptEntityShare(id: $id) {
          id
          status
        }
      }
    `);
  const rejectShare =
    useMutationWithPromise<useVFolderInvitationsRejectMutation>(graphql`
      mutation useVFolderInvitationsRejectMutation($id: UUID!) {
        rejectEntityShare(id: $id) {
          id
          status
        }
      }
    `);

  const mutationToAcceptInvitation = useTanMutation({
    mutationFn: (values: { inv_id: string }) => {
      return acceptShare({ id: values.inv_id });
    },
    onSuccess: () => {
      if (targetType === 'ingress') countAcceptedAppShare((count) => count + 1);
      updateInvitations();
    },
  });

  const mutationToRejectInvitation = useTanMutation({
    mutationFn: (values: { inv_id: string }) => {
      return rejectShare({ id: values.inv_id });
    },
    onSuccess: () => {
      updateInvitations();
    },
  });

  return [
    vFolderInvitations ?? [],
    {
      /** No read of the app invitations has succeeded. */
      isReadFailed: vFolderInvitations === null,
      updateInvitations,
      acceptInvitation: (inv_id: string, options?: mutationOptions<string>) => {
        return mutationToAcceptInvitation.mutateAsync(
          { inv_id },
          {
            onSuccess: () => {
              options?.onSuccess?.(inv_id);
            },
            onError: (error: any) => {
              options?.onError?.(error);
            },
          },
        );
      },
      isPendingAcceptInvitation: mutationToAcceptInvitation.isPending,
      rejectInvitation: (inv_id: string, options?: mutationOptions<string>) => {
        return mutationToRejectInvitation.mutateAsync(
          { inv_id },
          {
            onSuccess: () => {
              options?.onSuccess?.(inv_id);
            },
            onError: (error: any) => {
              options?.onError?.(error);
            },
          },
        );
      },
      isPendingRejectInvitation: mutationToRejectInvitation.isPending,
    },
  ] as const;
};
