/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '.';
import { RelayEnvironment } from '../RelayEnvironment';
import type { backendaiCurrentUserInfoQuery } from '../__generated__/backendaiCurrentUserInfoQuery.graphql';
import type { useCurrentProjectResourceGroupsQuery } from '../__generated__/useCurrentProjectResourceGroupsQuery.graphql';
import type { useIsDomainAdminQuery } from '../__generated__/useIsDomainAdminQuery.graphql';
import { PROJECT_AGNOSTIC_PATHNAME_REGEX } from '../helper/projectAgnosticRoutes';
import {
  currentUserInfoQuery,
  useCurrentUserInfo,
  useRecentProjectGroup,
} from './backendai';
import { holdsDomainAdmin, isDomainAdminQuery } from './useIsDomainAdmin';
import { useBAILogger } from 'backend.ai-ui';
import { atom, useAtom, useAtomValue, useSetAtom } from 'jotai';
import { atomWithDefault } from 'jotai/utils';
import * as _ from 'lodash-es';
import { useCallback, useEffect, useEffectEvent, useRef } from 'react';
import { fetchQuery, graphql } from 'react-relay';

interface CurrentProject {
  name: string | undefined | null;
  id: string | undefined | null;
}

export interface CurrentResourceGroup {
  id: string;
  name: string;
}

const emptyCurrentProject: CurrentProject = {
  name: undefined,
  id: undefined,
};

// Handle async cases differently for suspense vs non-suspense scenarios
const currentProjectAtom = atomWithDefault((): CurrentProject => {
  const client = globalThis?.backendaiclient;

  if (!client) {
    // Server value not confirmed yet - return undefined for "not yet confirmed"
    return emptyCurrentProject;
  }

  // For suspense handling:
  // - If we confirmed value doesn't exist, return null
  // - If value exists, return that value (which might be undefined)
  const name = client.current_group;
  const id =
    typeof client.current_group_id === 'function'
      ? client.current_group_id()
      : client.current_group_id;

  return {
    name: name ?? null,
    id: id ?? null,
  };
});

export const useCurrentProjectValue = () => {
  useSuspendedBackendaiClient();
  // `useBAILogger` returns the logger singleton (no context/provider), so it is
  // safe in this hook, which also runs in tests and outside a router.
  const { logger } = useBAILogger();
  // Dev-mode straggler warning (FR-3414, ADR-0001): the project-agnostic
  // surface has no ambient project context, so an ambient read under it is
  // either a not-yet-converted leaf component (a bug in waiting — it silently
  // keys off the hidden header selection) or one of the few sanctioned
  // globally-mounted readers. Warn once per mount so regressions surface
  // immediately. `import.meta.env.DEV` is statically false in production
  // builds, so the body is dead-code eliminated there.
  // The matcher is DERIVED from `PROJECT_AGNOSTIC_MENU_KEYS`
  // (`helper/projectAgnosticRoutes.ts`) so it cannot drift from the hook that
  // hides the header selector; it stays pathname-based (no router hooks) so
  // this hook remains usable outside a router context.
  // `logger` is only *called* here, it is not something the effect
  // re-synchronizes on, so it belongs in `useEffectEvent` rather than the
  // dependency array (see `.claude/rules/use-effect-event.md`).
  const warnAmbientRead = useEffectEvent(() => {
    if (
      import.meta.env.DEV &&
      typeof window !== 'undefined' &&
      PROJECT_AGNOSTIC_PATHNAME_REGEX.test(window.location.pathname)
    ) {
      logger.warn(
        `[ADR-0001] Ambient current-project read (useCurrentProjectValue) under the project-agnostic route "${window.location.pathname}". ` +
          'Converted leaf components must receive the project via their required `project` prop instead of reading ambient state — ' +
          'see docs/adr/0001-explicit-project-prop-contract.md (FR-3414). ' +
          'Ignore only if this mount is a sanctioned globally-mounted reader.',
      );
    }
  });
  // StrictMode re-runs mount effects in dev, which would double every warning.
  const hasWarnedRef = useRef(false);
  useEffect(() => {
    if (hasWarnedRef.current) return;
    hasWarnedRef.current = true;
    warnAmbientRead();
  }, []);
  return useAtomValue(currentProjectAtom);
};

const selectedResourceGroupIdAtom = atom<string | null>(null);

export const useCurrentResourceGroup = (): CurrentResourceGroup | null => {
  useSuspendedBackendaiClient();
  const { nonSftpResourceGroups } = useResourceGroupsForCurrentProject();
  const [selectedId, setSelectedId] = useAtom(selectedResourceGroupIdAtom);

  const groups = nonSftpResourceGroups ?? [];
  const next =
    _.find(groups, (item) => item.id === selectedId) ?? groups[0] ?? null;

  useEffect(() => {
    if (next && next.id !== selectedId) {
      setSelectedId(next.id);
    }
    // do not need to consider the change of selectedId
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [next?.id, setSelectedId]);

  return next;
};

export const useCurrentResourceGroupValue = () =>
  useCurrentResourceGroup()?.name ?? null;

// Takes the resource group name the existing call sites pass.
export const useSetCurrentResourceGroup = () => {
  const setSelectedId = useSetAtom(selectedResourceGroupIdAtom);
  const { nonSftpResourceGroups } = useResourceGroupsForCurrentProject();
  return useCallback(
    (name: string | null | undefined) => {
      setSelectedId(
        _.find(nonSftpResourceGroups, (item) => item.name === name)?.id ?? null,
      );
    },
    [setSelectedId, nonSftpResourceGroups],
  );
};

export const useCurrentResourceGroupState = () => {
  return [
    useCurrentResourceGroupValue(),
    useSetCurrentResourceGroup(),
  ] as const;
};

export interface CurrentScope {
  domainId: string;
  projectId: string | null;
  resourceGroupId: string | null;
  userId: string;
  domain: { domainIds: string[] };
  project: { projectIds: string[] } | null;
  resourceGroup: { resourceGroupIds: string[] } | null;
  user: { userIds: string[] };
}

/** The `scope` inputs of the v2 scoped searches for the current domain, project, resource group and user. */
export const useCurrentScope = (): CurrentScope => {
  const [{ uuid: userId, domainId }] = useCurrentUserInfo();
  const { id: projectId } = useCurrentProjectValue();
  const resourceGroup = useCurrentResourceGroup();
  const resourceGroupId = resourceGroup?.id ?? null;
  return {
    domainId,
    projectId: projectId ?? null,
    resourceGroupId,
    userId,
    domain: { domainIds: [domainId] },
    project: projectId ? { projectIds: [projectId] } : null,
    resourceGroup: resourceGroupId
      ? { resourceGroupIds: [resourceGroupId] }
      : null,
    user: { userIds: [userId] },
  };
};

interface ResourceGroupsForCurrentProject {
  nonSftpResourceGroups: CurrentResourceGroup[] | undefined;
  // v2 has no SFTP resource group, so this stays empty.
  sftpResourceGroups: string[] | undefined;
}

const emptyResourceGroupsResult: ResourceGroupsForCurrentProject = {
  nonSftpResourceGroups: undefined,
  sftpResourceGroups: undefined,
};

const resourceGroupsForCurrentProjectAtom = atom(
  async (get): Promise<ResourceGroupsForCurrentProject> => {
    // NOTE: cannot use hook inside atom
    const currentProject = get(currentProjectAtom);
    if (!currentProject.id || !globalThis?.backendaiclient) {
      return emptyResourceGroupsResult;
    }

    const viewer = await fetchQuery<backendaiCurrentUserInfoQuery>(
      RelayEnvironment,
      currentUserInfoQuery,
      {},
      { fetchPolicy: 'store-or-network' },
    )
      .toPromise()
      .catch(() => undefined);
    if (!viewer) {
      return emptyResourceGroupsResult;
    }
    const { entityId: userId, domainId, role } = viewer.myUser;
    // A superadmin, or a user holding `scope_admin` on the own domain. A failed
    // permission query reads as not an admin.
    const isDomainAdmin =
      role !== 'SUPERADMIN' &&
      (await fetchQuery<useIsDomainAdminQuery>(
        RelayEnvironment,
        isDomainAdminQuery,
        { domainId },
        { fetchPolicy: 'store-or-network' },
      )
        .toPromise()
        .then((result) => holdsDomainAdmin(result?.domainAdminPermissions))
        .catch(() => false));
    const isAdmin = role === 'SUPERADMIN' || isDomainAdmin;

    // The groups reached through the domain, the project or the user, as the
    // legacy list merged them; a non-admin sees only the public ones.
    const data = await fetchQuery<useCurrentProjectResourceGroupsQuery>(
      RelayEnvironment,
      graphql`
        query useCurrentProjectResourceGroupsQuery(
          $scope: ResourceGroupScope!
          $filter: ScopedResourceGroupFilter!
        ) {
          scopedResourceGroups(
            scope: $scope
            filter: $filter
            orderBy: [{ name: ASC }]
            limit: 100
          ) {
            items {
              id
              entityId
              name
            }
          }
        }
      `,
      {
        scope: {
          domainIds: [domainId],
          projectIds: [currentProject.id],
          userIds: [userId],
        },
        filter: isAdmin
          ? { isActive: true }
          : { isActive: true, isPublic: true },
      },
      { fetchPolicy: 'network-only' },
    )
      .toPromise()
      .catch(() => undefined);

    return {
      nonSftpResourceGroups: data?.scopedResourceGroups.items.map((item) => ({
        id: item.entityId,
        name: item.name,
      })),
      sftpResourceGroups: [],
    };
  },
);

export const useResourceGroupsForCurrentProject = () => {
  return useAtomValue(resourceGroupsForCurrentProjectAtom);
};

export const useAllowedStorageHostsForCurrentProject = () => {};

export const useSetCurrentProject = () => {
  const set = useSetAtom(currentProjectAtom);
  const baiClient = useSuspendedBackendaiClient();
  const { writeRecentProjectGroup } = useRecentProjectGroup();

  // The returned callback syncs the selected project to the external Backend.AI
  // client singleton (an imperative API, not React state); the mutation is
  // intentional and only runs from an event handler.
  // eslint-disable-next-line react-hooks/immutability
  return useCallback(
    ({
      projectName,
      projectId,
    }: {
      projectName: string;
      projectId: string;
    }) => {
      set({
        name: projectName,
        id: projectId,
      });

      // To sync with baiClient
      // eslint-disable-next-line react-hooks/immutability
      baiClient.current_group = projectName;

      // Write recent project group using the new hook
      writeRecentProjectGroup(projectName);
    },
    [set, baiClient, writeRecentProjectGroup],
  );
};
