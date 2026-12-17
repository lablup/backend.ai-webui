/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useCurrentDomain } from '.';
import { useAccessibleProjectsDomainQuery } from '../__generated__/useAccessibleProjectsDomainQuery.graphql';
import { useAccessibleProjectsQuery } from '../__generated__/useAccessibleProjectsQuery.graphql';
import { useCurrentUserRole } from './backendai';
import { useEffectiveLoginConfig } from './useWebUIConfig';
import * as _ from 'lodash-es';
import { graphql, useLazyLoadQuery } from 'react-relay';
import type { FetchPolicy } from 'relay-runtime';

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
  const loginConfig = useEffectiveLoginConfig();
  const { name: currentDomainName, id: currentDomainId } = useCurrentDomain();
  const userRole = useCurrentUserRole();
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
  const domainId =
    (isCurrentDomain
      ? currentDomainId
      : adminDomains?.ok
        ? adminDomains.value.items[0]?.entityId
        : undefined) ?? currentDomainId;
  // A domain admin lists the projects of the own domain through its UUID.
  const isDomainAdmin = userRole === 'admin' && isCurrentDomain && !!domainId;
  // `myProjects` is the membership. A superadmin lists every project of the
  // domain through `adminProjects`, a domain admin through `scopedProjects`;
  // any other user reads the membership. A root field that fails (a missing
  // permission) leaves its list empty instead of failing the whole app.
  // The page size is the maximum of a v2 page query (100).
  const { myProjects, adminProjects, scopedProjects } =
    useLazyLoadQuery<useAccessibleProjectsQuery>(
      graphql`
        query useAccessibleProjectsQuery(
          $isSuperAdmin: Boolean!
          $isDomainAdmin: Boolean!
          $domainId: UUID!
        ) {
          myProjects(
            filter: { domainId: { equals: $domainId } }
            orderBy: [{ name: ASC }]
            limit: 100
          ) @catch(to: RESULT) {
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
          adminProjects(
            filter: {
              domainId: { equals: $domainId }
              type: { in: [GENERAL, MODEL_STORE] }
            }
            orderBy: [{ name: ASC }]
            limit: 100
          ) @include(if: $isSuperAdmin) @catch(to: RESULT) {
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
          scopedProjects(
            scope: { domainIds: [$domainId] }
            filter: { type: { in: [GENERAL, MODEL_STORE] } }
            orderBy: [{ name: ASC }]
            limit: 100
          ) @include(if: $isDomainAdmin) @catch(to: RESULT) {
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
      { isSuperAdmin, isDomainAdmin, domainId },
      {
        fetchPolicy: options?.fetchPolicy ?? 'store-or-network',
      },
    );

  const hiddenTypes: ReadonlyArray<string> =
    (userRole === 'admin' || userRole === 'superadmin') &&
    _.includes(blockList, 'model-store')
      ? ['PERSONAL', 'MODEL_STORE']
      : ['PERSONAL'];
  const toAccessibleProject = (project: {
    entityId: string;
    name: string;
    type: string;
    resourcePolicy?: { name: string } | null;
  }) => ({
    id: project.entityId,
    name: project.name,
    type: project.type,
    is_active: true,
    resource_policy: project.resourcePolicy?.name ?? null,
  });

  // Read from the membership list rather than adding PERSONAL to a type
  // filter, which would list other users' personal projects to an admin.
  const memberProjects = _.map(
    myProjects?.ok ? myProjects.value.items : [],
    toAccessibleProject,
  );
  const accessibleProjects = _.reject(memberProjects, (project) =>
    _.includes(hiddenTypes, project.type),
  );
  const domainProjects =
    (adminProjects?.ok ? adminProjects.value : undefined) ??
    (scopedProjects?.ok ? scopedProjects.value : undefined);
  const groups = domainProjects
    ? _.reject(_.map(domainProjects.items, toAccessibleProject), (project) =>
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

  return { groups, accessibleProjects, personalProject };
};

/** Whether `projectId` is the current user's own personal project. */
export const useIsPersonalProject = (projectId?: string | null) => {
  'use memo';
  const { personalProject } = useAccessibleProjects();
  return !!projectId && personalProject?.id === projectId;
};
