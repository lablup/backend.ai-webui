/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { useVHostInfoQuery } from '../__generated__/useVHostInfoQuery.graphql';
import { useSuspenseTanQuery } from './reactQueryAlias';
import { graphql, useRelayEnvironment } from 'react-relay';
import { fetchQuery } from 'relay-runtime';

interface VHostVolumeInfo {
  backend: string;
  capabilities: string[];
  usage?: {
    percentage: number;
  };
  sftp_scaling_groups: string[];
}

export interface VHostInfo {
  allowed: string[];
  default: string;
  volume_info: {
    [key: string]: VHostVolumeInfo;
  };
}

/**
 * The storage volumes the caller can reach, shaped like the old
 * `vfolder.list_hosts()` answer. Suspends while loading.
 *
 * TODO(needs-backend): `StorageVolume` has no capability list, usage or SFTP
 * resource group field (`usageExposure` only names the fields it may expose),
 * so `capabilities` is empty and `usage` is missing. Quota screens read the
 * volume as quota-less.
 */
export const useVHostInfo = () => {
  'use memo';
  const environment = useRelayEnvironment();

  const { data: vhostInfo } = useSuspenseTanQuery<VHostInfo>({
    queryKey: ['vhostInfo'],
    queryFn: async () => {
      const response = await fetchQuery<useVHostInfoQuery>(
        environment,
        graphql`
          query useVHostInfoQuery {
            myStorageVolumePermissions {
              storageVolumeId
              name
            }
          }
        `,
        {},
        { fetchPolicy: 'network-only' },
      ).toPromise();
      const names = (response?.myStorageVolumePermissions ?? []).map(
        (volume) => volume.name,
      );
      return {
        allowed: names,
        default: names[0] ?? '',
        volume_info: Object.fromEntries(
          names.map((name) => [
            name,
            { backend: '', capabilities: [], sftp_scaling_groups: [] },
          ]),
        ),
      };
    },
    staleTime: 1000 * 60 * 5,
  });

  return { vhostInfo };
};
