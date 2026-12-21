/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useCurrentDomain } from '.';
import { useAccessibleProjectsDomainQuery } from '../__generated__/useAccessibleProjectsDomainQuery.graphql';
import { useAccessibleProjectsQuery } from '../__generated__/useAccessibleProjectsQuery.graphql';
import { isPermissionDenied } from '../components/DashboardPanels/panelPermission';
import { useCurrentUserRole } from './backendai';
import { useIsDomainAdmin } from './useIsDomainAdmin';
import { useEffectiveLoginConfig } from './useWebUIConfig';
import { useBAILogger } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useEffect, useEffectEvent } from 'react';
import { graphql, useLazyLoadQuery } from 'react-relay';
import type { FetchPolicy } from 'relay-runtime';

interface AccessibleProjectNode {
  entityId: string;
  name: string;
  type: string;
  resourcePolicy?: { name: string } | null;
}

interface UseAccessibleProjectsOptions {
  /**
   * Name of the domain to list projects for. Defaults to the current domain
   * (`useCurrentDomainValue`). Pass the same value the header passes to
   * `ProjectSelect` so both read the same Relay store records.
   */
  domain?: string;
  /**
   * Relay fetch policy. Defaults to `'store-or-network'` so validation
   * consumers reuse the store; `ProjectSelect` passes `'network-only'` to
   * keep its refresh-on-mount behavior.
   */
  fetchPolicy?: FetchPolicy;
}

/**
 * The single source of truth for "which projects can the current user
 * enter" (FR-3388). This is exactly the data the header's `ProjectSelect`
 * renders: active projects of the domain (GENERAL + MODEL_STORE, unless an
 * admin's config blocklist hides the model store) intersected with the
 * user's project membership. The user's own personal project, which the
 * domain list never contains, is returned separately as `personalProject`.
 *
 * URL project validation (`useUrlProjectValidity`) and the header's
 * unselected-state check consume this hook instead of the login-time
 * `baiClient.groups` list, which holds only the starting project (never the
 * model store) and therefore disagreed with the selector.
 *
 * RBAC role assignments are deliberately NOT consulted (decision on
 * FR-3388): whatever the selector offers is considered enterable.
 */
export const useAccessibleProjects = (
  options?: UseAccessibleProjectsOptions,
) => {
  'use memo';
  const { logger } = useBAILogger();
  const loginConfig = useEffectiveLoginConfig();
  const { name: currentDomainName, id: currentDomainId } = useCurrentDomain();
  const userRole = useCurrentUserRole();
  const isDomainAdminRole = useIsDomainAdmin();
  const blockList = loginConfig.blockList ?? null;

  const domainName = options?.domain ?? currentDomainName;
  const isSuperAdmin = userRole === 'superadmin';
  const isCurrentDomain = domainName === currentDomainName;
  // Only a superadmin lists the projects of another domain, and the filter
  // takes the domain id, so the name is resolved to the id first.
  const needsDomainLookup = isSuperAdmin && !isCurrentDomain;
  const { adminDomains } = useLazyLoadQuery<useAccessibleProjectsDomainQuery>(
    graphql`
      query useAccessibleProjectsDomainQuery(
        $domainName: String!
        $lookup: Boolean!
      ) {
        adminDomains(
          filter: { name: { equals: $domainName } }
          orderBy: [{ createdAt: ASC }]
          limit: 1
        ) @include(if: $lookup) @catch(to: RESULT) {
          items {
            entityId
          }
        }
      }
    `,
    { domainName, lookup: needsDomainLookup },
    { fetchPolicy: needsDomainLookup ? 'store-or-network' : 'store-only' },
  );
  const lookedUpDomainId =
    needsDomainLookup && adminDomains?.ok
      ? adminDomains.value.items[0]?.entityId
      : undefined;
  const domainId = needsDomainLookup ? lookedUpDomainId : currentDomainId;
  // A lookup that fails or finds nothing lists no project, not the projects
  // of the current domain.
  const hasDomain = !!domainId;
  const domainLookupError = needsDomainLookup && !hasDomain;
  // A domain admin lists the projects of the own domain through its UUID.
  const isDomainAdmin = isDomainAdminRole && isCurrentDomain && hasDomain;
  const listsAdminProjects = isSuperAdmin && hasDomain;
  // `myProjects` is the membership. A superadmin lists every project of the
  // domain through `adminProjects`, a domain admin through `scopedProjects`;
  // any other user reads the membership. A v2 page holds at most 100 rows, so
  // each list reads 5 aliased pages. A root field that fails leaves its list
  // empty (the failure is logged) instead of failing the whole app.
  const data = useLazyLoadQuery<useAccessibleProjectsQuery>(
    graphql`
      query useAccessibleProjectsQuery(
        $hasDomain: Boolean!
        $isSuperAdmin: Boolean!
        $isDomainAdmin: Boolean!
        $domainId: UUID!
      ) {
        my0: myProjects(
          filter: { domainId: { equals: $domainId } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 0
        ) @include(if: $hasDomain) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
        my1: myProjects(
          filter: { domainId: { equals: $domainId } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 100
        ) @include(if: $hasDomain) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
        my2: myProjects(
          filter: { domainId: { equals: $domainId } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 200
        ) @include(if: $hasDomain) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
        my3: myProjects(
          filter: { domainId: { equals: $domainId } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 300
        ) @include(if: $hasDomain) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
        my4: myProjects(
          filter: { domainId: { equals: $domainId } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 400
        ) @include(if: $hasDomain) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
        admin0: adminProjects(
          filter: {
            domainId: { equals: $domainId }
            type: { in: [GENERAL, MODEL_STORE] }
          }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 0
        ) @include(if: $isSuperAdmin) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
        admin1: adminProjects(
          filter: {
            domainId: { equals: $domainId }
            type: { in: [GENERAL, MODEL_STORE] }
          }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 100
        ) @include(if: $isSuperAdmin) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
        admin2: adminProjects(
          filter: {
            domainId: { equals: $domainId }
            type: { in: [GENERAL, MODEL_STORE] }
          }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 200
        ) @include(if: $isSuperAdmin) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
        admin3: adminProjects(
          filter: {
            domainId: { equals: $domainId }
            type: { in: [GENERAL, MODEL_STORE] }
          }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 300
        ) @include(if: $isSuperAdmin) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
        admin4: adminProjects(
          filter: {
            domainId: { equals: $domainId }
            type: { in: [GENERAL, MODEL_STORE] }
          }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 400
        ) @include(if: $isSuperAdmin) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
        scoped0: scopedProjects(
          scope: { domainIds: [$domainId] }
          filter: { type: { in: [GENERAL, MODEL_STORE] } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 0
        ) @include(if: $isDomainAdmin) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
        scoped1: scopedProjects(
          scope: { domainIds: [$domainId] }
          filter: { type: { in: [GENERAL, MODEL_STORE] } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 100
        ) @include(if: $isDomainAdmin) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
        scoped2: scopedProjects(
          scope: { domainIds: [$domainId] }
          filter: { type: { in: [GENERAL, MODEL_STORE] } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 200
        ) @include(if: $isDomainAdmin) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
        scoped3: scopedProjects(
          scope: { domainIds: [$domainId] }
          filter: { type: { in: [GENERAL, MODEL_STORE] } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 300
        ) @include(if: $isDomainAdmin) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
        scoped4: scopedProjects(
          scope: { domainIds: [$domainId] }
          filter: { type: { in: [GENERAL, MODEL_STORE] } }
          orderBy: [{ name: ASC }]
          limit: 100
          offset: 400
        ) @include(if: $isDomainAdmin) @catch(to: RESULT) {
          totalCount
          items {
            id
            entityId
            name
            type
            resourcePolicy {
              name
            }
          }
        }
      }
    `,
    {
      hasDomain,
      isSuperAdmin: listsAdminProjects,
      isDomainAdmin,
      domainId: domainId ?? currentDomainId,
    },
    {
      fetchPolicy: options?.fetchPolicy ?? 'store-or-network',
    },
  );

  const problems: Array<{
    level: 'warn' | 'error';
    message: string;
    detail: unknown;
  }> = [];
  const readProjects = (
    name: string,
    caughtPages: ReadonlyArray<
      | {
          ok: true;
          value: {
            totalCount: number;
            items: ReadonlyArray<AccessibleProjectNode>;
          };
        }
      | { ok: false; errors: ReadonlyArray<unknown> }
      | null
      | undefined
    >,
  ): ReadonlyArray<AccessibleProjectNode> | undefined => {
    const first = caughtPages[0];
    // A field that was skipped or failed on its first page has no list, so the
    // caller falls back to the next source.
    if (!first?.ok) {
      if (first) {
        problems.push({
          // A refusal is expected for some roles; any other error is a failure.
          level: isPermissionDenied(first.errors) ? 'warn' : 'error',
          message: `${name} was not read`,
          detail: first.errors,
        });
      }
      return undefined;
    }
    caughtPages.forEach((page, index) => {
      if (page && !page.ok) {
        problems.push({
          level: isPermissionDenied(page.errors) ? 'warn' : 'error',
          message: `${name} page ${index} was not read`,
          detail: page.errors,
        });
      }
    });
    const items = caughtPages.flatMap((page) =>
      page?.ok ? page.value.items : [],
    );
    if (first.value.totalCount > items.length) {
      problems.push({
        level: 'warn',
        message: `${name} lists ${items.length} of ${first.value.totalCount} projects`,
        detail: null,
      });
    }
    return items;
  };
  const myItems = readProjects('myProjects', [
    data.my0,
    data.my1,
    data.my2,
    data.my3,
    data.my4,
  ]);
  const adminItems = readProjects('adminProjects', [
    data.admin0,
    data.admin1,
    data.admin2,
    data.admin3,
    data.admin4,
  ]);
  const scopedItems = readProjects('scopedProjects', [
    data.scoped0,
    data.scoped1,
    data.scoped2,
    data.scoped3,
    data.scoped4,
  ]);
  if (domainLookupError) {
    problems.push({
      level: 'error',
      message: `the domain "${domainName}" was not found`,
      detail: adminDomains,
    });
  }
  // Logged once per change, not on every render.
  const problemKey = problems.map((problem) => problem.message).join('\n');
  const reportProblems = useEffectEvent(() => {
    problems.forEach((problem) => {
      if (problem.level === 'warn') {
        logger.warn(problem.message, problem.detail);
      } else {
        logger.error(problem.message, problem.detail);
      }
    });
  });
  useEffect(() => {
    reportProblems();
  }, [problemKey]);

  const hiddenTypes: ReadonlyArray<string> =
    (isDomainAdminRole || isSuperAdmin) && _.includes(blockList, 'model-store')
      ? ['PERSONAL', 'MODEL_STORE']
      : ['PERSONAL'];
  const toAccessibleProject = (project: AccessibleProjectNode) => ({
    id: project.entityId,
    name: project.name,
    type: project.type,
    is_active: true,
    resource_policy: project.resourcePolicy?.name ?? null,
  });

  // Read from the membership list rather than adding PERSONAL to a type
  // filter, which would list other users' personal projects to an admin.
  const memberProjects = _.map(myItems ?? [], toAccessibleProject);
  const accessibleProjects = _.reject(memberProjects, (project) =>
    _.includes(hiddenTypes, project.type),
  );
  // A failed `adminProjects` falls back to `scopedProjects`, then to the membership.
  const domainProjects = adminItems ?? scopedItems;
  const groups = domainProjects
    ? _.reject(_.map(domainProjects, toAccessibleProject), (project) =>
        _.includes(hiddenTypes, project.type),
      )
    : accessibleProjects;

  const personalProjectNode = _.find(
    memberProjects,
    (project) => project.type === 'PERSONAL',
  );
  const personalProject = personalProjectNode
    ? { id: personalProjectNode.id, name: personalProjectNode.name }
    : undefined;

  return {
    groups: domainLookupError ? [] : groups,
    accessibleProjects: domainLookupError ? [] : accessibleProjects,
    personalProject,
    /** True when the domain asked for was not found. */
    domainLookupError,
  };
};

/** Whether `projectId` is the current user's own personal project. */
export const useIsPersonalProject = (projectId?: string | null) => {
  'use memo';
  const { personalProject } = useAccessibleProjects();
  return !!projectId && personalProject?.id === projectId;
};
