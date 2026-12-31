/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useDefaultIngressGatewayGroupsQuery } from '../__generated__/useDefaultIngressGatewayGroupsQuery.graphql';
import type { DefaultIngressGatewayGroups } from '../helper/portAccess';
import { useBAILogger } from 'backend.ai-ui';
import { useEffect, useState } from 'react';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

/**
 * For each purpose, the default group the project may use, else the first by
 * name. It reads without suspending: a failed read is shown beside the ports.
 */
export const useDefaultIngressGatewayGroups = (
  projectId: string | undefined,
): DefaultIngressGatewayGroups => {
  'use memo';
  const relayEnvironment = useRelayEnvironment();
  const { logger } = useBAILogger();
  const [groups, setGroups] = useState<DefaultIngressGatewayGroups>({
    status: 'loading',
  });

  useEffect(() => {
    if (!projectId) return;
    const subscription = fetchQuery<useDefaultIngressGatewayGroupsQuery>(
      relayEnvironment,
      graphql`
        query useDefaultIngressGatewayGroupsQuery($projectId: UUID!) {
          project(id: $projectId) {
            defaultAuthenticated: usableIngressGatewayGroups(
              filter: { purpose: { equals: AUTHENTICATED }, isDefault: true }
              limit: 1
            ) {
              items {
                ...useDefaultIngressGatewayGroups_group @relay(mask: false)
              }
            }
            authenticated: usableIngressGatewayGroups(
              filter: { purpose: { equals: AUTHENTICATED } }
              orderBy: [{ name: ASC }]
              limit: 1
            ) {
              items {
                ...useDefaultIngressGatewayGroups_group @relay(mask: false)
              }
            }
            defaultPublic: usableIngressGatewayGroups(
              filter: { purpose: { equals: PUBLIC }, isDefault: true }
              limit: 1
            ) {
              items {
                ...useDefaultIngressGatewayGroups_group @relay(mask: false)
              }
            }
            public: usableIngressGatewayGroups(
              filter: { purpose: { equals: PUBLIC } }
              orderBy: [{ name: ASC }]
              limit: 1
            ) {
              items {
                ...useDefaultIngressGatewayGroups_group @relay(mask: false)
              }
            }
          }
        }
      `,
      { projectId },
      { fetchPolicy: 'network-only' },
    ).subscribe({
      next: ({ project }) =>
        setGroups(
          project
            ? {
                status: 'loaded',
                AUTHENTICATED:
                  project.defaultAuthenticated?.items[0] ??
                  project.authenticated?.items[0],
                defaultAuthenticated: project.defaultAuthenticated?.items[0],
                PUBLIC:
                  project.defaultPublic?.items[0] ?? project.public?.items[0],
              }
            : { status: 'unreadable' },
        ),
      error: (error: Error) => {
        logger.error('Failed to read the ingress gateway groups', error);
        setGroups({ status: 'unreadable' });
      },
    });
    return () => subscription.unsubscribe();
  }, [projectId, relayEnvironment, logger]);

  return groups;
};

graphql`
  fragment useDefaultIngressGatewayGroups_group on IngressGatewayGroup {
    id
    entityId
    name
    purpose
    network
    wildcardDomain
    httpsPorts
  }
`;
