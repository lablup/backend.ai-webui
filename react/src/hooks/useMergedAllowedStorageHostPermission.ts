/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '.';
import { useMergedAllowedStorageHostPermission_AllowedVFolderHostsQuery } from '../__generated__/useMergedAllowedStorageHostPermission_AllowedVFolderHostsQuery.graphql';
import { useMergedAllowedStorageHostPermission_KeypairQuery } from '../__generated__/useMergedAllowedStorageHostPermission_KeypairQuery.graphql';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useIsRefreshFailed, useRefreshedLazyLoadQuery } from 'backend.ai-ui';
import { graphql } from 'react-relay';

// Placeholder UUID sent for the (validated, non-null) `$projectId` variable
// when the project-scope lookup is skipped. The `group` field is `@skip`ped in
// that case, so the value never reaches a resolver.
const NIL_UUID = '00000000-0000-0000-0000-000000000000';

const keypairQuery = graphql`
  query useMergedAllowedStorageHostPermission_KeypairQuery(
    $accessKey: String!
  ) {
    myKeypairs(filter: { accessKey: { equals: $accessKey } }, limit: 1)
      @required(action: THROW) {
      edges {
        node {
          id
          resourcePolicy
        }
      }
    }
  }
`;

const allowedHostsQuery = graphql`
  query useMergedAllowedStorageHostPermission_AllowedVFolderHostsQuery(
    $domainName: String
    $projectId: UUID!
    $resourcePolicyName: String
    $skipProjectScope: Boolean!
  ) {
    domain(name: $domainName) {
      allowed_vfolder_hosts
    }
    group(id: $projectId, domain_name: $domainName)
      @skip(if: $skipProjectScope) {
      allowed_vfolder_hosts
    }
    keypair_resource_policy(name: $resourcePolicyName) {
      allowed_vfolder_hosts
    }
  }
`;

export const useMergedAllowedStorageHostPermission = (
  domain: string,
  /**
   * Project to merge group-level `allowed_vfolder_hosts` from. `null` (e.g.
   * a user-owned folder opened from a super-admin page, where no ambient
   * project context exists — FR-3413) skips the group-scope lookup and merges
   * only the domain- and keypair-resource-policy-level permissions.
   */
  projectId: string | null,
  userAccessKey: string,
) => {
  const baiClient = useSuspendedBackendaiClient();
  const { myKeypairs } =
    useRefreshedLazyLoadQuery<useMergedAllowedStorageHostPermission_KeypairQuery>(
      keypairQuery,
      {
        accessKey: userAccessKey,
      },
    );
  const keypair = myKeypairs.edges[0]?.node;
  if (!keypair) {
    throw new Error(`No keypair holds the access key ${userAccessKey}.`);
  }
  const allowedHostsVariables = {
    domainName: domain,
    projectId: projectId ?? NIL_UUID,
    resourcePolicyName: keypair.resourcePolicy,
    skipProjectScope: projectId === null,
  };
  const mergedAllowedVFolderHosts =
    useRefreshedLazyLoadQuery<useMergedAllowedStorageHostPermission_AllowedVFolderHostsQuery>(
      allowedHostsQuery,
      allowedHostsVariables,
    );
  const isKeypairRefreshFailed =
    useIsRefreshFailed<useMergedAllowedStorageHostPermission_KeypairQuery>(
      keypairQuery,
      { accessKey: userAccessKey },
    );
  const isAllowedHostsRefreshFailed =
    useIsRefreshFailed<useMergedAllowedStorageHostPermission_AllowedVFolderHostsQuery>(
      allowedHostsQuery,
      allowedHostsVariables,
    );
  const isRefreshFailed = isKeypairRefreshFailed || isAllowedHostsRefreshFailed;

  const allowedPermissionForDomainsByVolume = JSON.parse(
    mergedAllowedVFolderHosts?.domain?.allowed_vfolder_hosts || '{}',
  );
  const allowedPermissionForGroupsByVolume = JSON.parse(
    mergedAllowedVFolderHosts?.group?.allowed_vfolder_hosts || '{}',
  );
  const allowedPermissionForResourcePolicyByVolume = JSON.parse(
    mergedAllowedVFolderHosts?.keypair_resource_policy?.allowed_vfolder_hosts ||
      '{}',
  );

  const _mergeDedupe = (arr: any[]) => [
    ...new Set([].concat(...arr.filter(Boolean))),
  ];

  const { data: vhostInfo } = useSuspenseQuery({
    queryKey: ['vhostInfo'],
    queryFn: async () => {
      return await baiClient.vfolder.list_hosts();
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 0,
  });
  const unitedAllowedPermissionByVolume: Record<
    string,
    Array<string>
  > = Object.assign(
    {},
    ...vhostInfo.allowed.map((volume: string) => {
      return {
        [volume]: _mergeDedupe([
          allowedPermissionForDomainsByVolume[volume],
          allowedPermissionForGroupsByVolume[volume],
          allowedPermissionForResourcePolicyByVolume[volume],
        ]),
      };
    }),
  );

  return {
    StorageHostPermissionByDomain: allowedPermissionForDomainsByVolume,
    StorageHostPermissionByGroup: allowedPermissionForGroupsByVolume,
    StorageHostPermissionByResourcePolicy:
      allowedPermissionForResourcePolicyByVolume,
    // An old answer must not allow anything: none is allowed until a refresh succeeds.
    unitedAllowedPermissionByVolume: isRefreshFailed
      ? {}
      : unitedAllowedPermissionByVolume,
  };
};
