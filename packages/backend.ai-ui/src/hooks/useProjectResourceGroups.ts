import useConnectedBAIClient from '../components/provider/BAIClientProvider/hooks/useConnectedBAIClient';
import { useSuspenseTanQuery } from '../helper/reactQueryAlias';
import { useBAISignedRequestWithPromise } from './useBAISignedRequestWithPromise';
import * as _ from 'lodash-es';

export interface ScalingGroupItem {
  name: string;
}

/**
 * Thrown when the vfolder host info fetch (`/folders/_/hosts`) inside
 * `useProjectResourceGroups` fails. Tagging the failure lets callers wrap
 * the hook with a dedicated error boundary that can distinguish this
 * specific case from unrelated render errors and surface a targeted
 * message (and discriminate it from the parallel scaling-groups fetch
 * failure, which is re-thrown as-is so an outer boundary handles it).
 */
export class StorageHostFetchError extends Error {
  readonly originalError: unknown;
  constructor(originalError: unknown) {
    super(
      originalError instanceof Error
        ? originalError.message
        : 'Failed to fetch storage host information.',
    );
    this.name = 'StorageHostFetchError';
    this.originalError = originalError;
  }
}

interface VolumeInfo {
  backend: string;
  capabilities: string[];
  usage: {
    percentage: number;
  };
  sftp_scaling_groups?: string[];
}

interface ScalingGroupsResponse {
  scaling_groups: ScalingGroupItem[];
}

interface StorageHostsResponse {
  allowed: string[];
  default: string;
  volume_info: {
    [key: string]: VolumeInfo;
  };
}

type ProjectResourceGroupsQueryResult =
  [ScalingGroupsResponse, StorageHostsResponse] | null;

interface UseProjectResourceGroupsOptions {
  /**
   * Optional additional filter applied after SFTP scaling groups are excluded.
   * Receives the resource group (scaling group) name and should return `true`
   * to keep it in the result.
   */
  filter?: (resourceGroupName: string) => boolean;
  /**
   * Keep the SFTP-designated resource groups in the result. They are reserved
   * for SSH/SFTP system sessions, so every other surface leaves this off
   * (FR-3996).
   */
  includeSFTPResourceGroups?: boolean;
  /**
   * Id of `projectName`, sent instead of the name when the manager takes it,
   * so a superadmin can list the groups of a project of another domain.
   */
  projectId?: string | null;
}

/**
 * The option list rule, kept pure so it can be exercised without a client:
 * drop the resource groups any volume has designated for SFTP, then apply the
 * caller's own filter. `includeSFTPResourceGroups` keeps the SFTP ones, for
 * the SSH/SFTP system-session surfaces they are reserved for (FR-3996).
 */
export const selectProjectResourceGroups = (
  scalingGroups: ScalingGroupItem[],
  volumeInfo: StorageHostsResponse['volume_info'] | undefined,
  options?: UseProjectResourceGroupsOptions,
): ScalingGroupItem[] => {
  const sftpResourceGroups = _.flatMap(
    volumeInfo,
    (item) => item?.sftp_scaling_groups ?? [],
  );

  return _.filter(scalingGroups, (item: ScalingGroupItem) => {
    if (
      !options?.includeSFTPResourceGroups &&
      _.includes(sftpResourceGroups, item.name)
    ) {
      return false;
    }
    if (options?.filter) {
      return options.filter(item.name);
    }
    return true;
  });
};

/**
 * Fetches the resource groups accessible to the given project for the current
 * user, excluding SFTP-only scaling groups unless
 * `includeSFTPResourceGroups` is set. Shared by
 * `BAIProjectResourceGroupSelect` and any caller that needs to reason about
 * the available resource groups (e.g. to decide whether to show a selector or
 * auto-deploy). Both call sites use the same React Query key so a single
 * network request is made per `projectName`.
 *
 * If `projectName` is empty/falsy, the hook short-circuits and returns an
 * empty list without issuing any network request — callers that haven't yet
 * resolved the current project can pass `''` safely.
 */
export const useProjectResourceGroups = (
  projectName: string,
  options?: UseProjectResourceGroupsOptions,
) => {
  'use memo';
  const baiRequestWithPromise = useBAISignedRequestWithPromise();
  const baiClient = useConnectedBAIClient();
  // The manager refuses a request that names the project both ways.
  const projectId =
    options?.projectId && baiClient.supportsProjectIdParam?.()
      ? options.projectId
      : undefined;

  const { data } = useSuspenseTanQuery<ProjectResourceGroupsQueryResult>({
    queryKey: ['ResourceGroupSelectQuery', projectName, projectId],
    queryFn: async () => {
      // Short-circuit when there is no project context yet — avoids hitting
      // `/scaling-groups?group=` and `/folders/_/hosts` with an unscoped query.
      if (!projectName) {
        return null;
      }
      const search = new URLSearchParams();
      if (projectId) {
        search.set('project_id', projectId);
      } else {
        search.set('group', projectName);
      }
      // Run both fetches concurrently but discriminate failures: a host-info
      // failure is tagged with `StorageHostFetchError` so a dedicated boundary
      // can surface it, while a scaling-groups failure is re-thrown as-is and
      // bubbles up to the generic error boundary. Host-info failure takes
      // precedence when both fail because SFTP filtering depends on it and
      // the result is otherwise unusable.
      const [scalingGroupsResult, hostsResult] = await Promise.allSettled([
        baiRequestWithPromise({
          method: 'GET',
          url: `/scaling-groups?${search.toString()}`,
        }) as Promise<ScalingGroupsResponse>,
        baiRequestWithPromise({
          method: 'GET',
          url: `/folders/_/hosts`,
        }) as Promise<StorageHostsResponse>,
      ]);
      if (hostsResult.status === 'rejected') {
        throw new StorageHostFetchError(hostsResult.reason);
      }
      if (scalingGroupsResult.status === 'rejected') {
        throw scalingGroupsResult.reason;
      }
      return [scalingGroupsResult.value, hostsResult.value];
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  const resourceGroups = selectProjectResourceGroups(
    data?.[0]?.scaling_groups ?? [],
    data?.[1]?.volume_info,
    options,
  );

  return { resourceGroups };
};
