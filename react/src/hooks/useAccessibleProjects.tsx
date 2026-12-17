/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useCurrentDomain } from '.';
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
  // A domain admin lists the projects of the own domain through its UUID; the
  // `domain` option is a name, and only the current domain has a known UUID.
  const isDomainAdmin =
    userRole === 'admin' &&
    domainName === currentDomainName &&
    !!currentDomainId;
  // `myProjects` is the membership. A superadmin lists every project of the
  // domain through `adminProjects`, a domain admin through `scopedProjects`;
  // any other user reads the membership.
  const { myProjects, adminProjects, scopedProjects } =
    useLazyLoadQuery<useAccessibleProjectsQuery>(
      graphql`
        query useAccessibleProjectsQuery(
          $domainName: String!
          $isSuperAdmin: Boolean!
          $isDomainAdmin: Boolean!
          $domainId: UUID!
        ) {
          myProjects(
            filter: { domain: { some: { name: { equals: $domainName } } } }
            limit: 1000
          ) {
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
              domain: { some: { name: { equals: $domainName } } }
              type: { in: [GENERAL, MODEL_STORE] }
            }
            limit: 1000
          ) @include(if: $isSuperAdmin) {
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
            limit: 1000
          ) @include(if: $isDomainAdmin) {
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
      { domainName, isSuperAdmin, isDomainAdmin, domainId: currentDomainId },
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
  const memberProjects = _.map(myProjects?.items, toAccessibleProject);
  const accessibleProjects = _.reject(memberProjects, (project) =>
    _.includes(hiddenTypes, project.type),
  );
  const domainProjects = adminProjects ?? scopedProjects;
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
