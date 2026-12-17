/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '.';
import type { backendaiCurrentUserInfoQuery } from '../__generated__/backendaiCurrentUserInfoQuery.graphql';
import type { backendaiResourceSlotTypesQuery } from '../__generated__/backendaiResourceSlotTypesQuery.graphql';
import { maskUserIdentity } from '../helper';
import { roleFromV2, type UserRole } from '../helper/userRole';
import { useSuspenseTanQuery, useTanQuery } from './reactQueryAlias';
import { useBAISettingUserState, UserSettings } from './useBAISetting';
import { useEffectiveLoginConfig } from './useWebUIConfig';
import {
  ImageMetaData,
  ResourceSlotDetail,
  type ResourceSlotName,
  useUpdatableState,
  useViewer,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { graphql, useLazyLoadQuery, useRelayEnvironment } from 'react-relay';
import { fetchQuery } from 'relay-runtime';

export {
  baseResourceSlotNames,
  knownAcceleratorResourceSlotNames,
} from 'backend.ai-ui';
export type {
  BaseResourceSlotName,
  KnownAcceleratorResourceSlotName,
  ResourceSlotName,
} from 'backend.ai-ui';
export interface QuotaScope {
  id: string;
  quota_scope_id: string;
  storage_host_name: string;
  details: {
    hard_limit_bytes: number | null;
    usage_bytes: number | null;
    usage_count: number | null;
  };
}

const PUBLIC_RESOURCE_SLOT_TYPES_PAGE_SIZE = 100;

/**
 * The enabled resource slot types any signed-in user can read
 * (`publicResourceSlotTypes`). The v2 page holds at most 100 rows.
 */
const useResourceSlotTypesFetcher = () => {
  const environment = useRelayEnvironment();
  return async () => {
    // A caller the public scope refuses sees no slot type instead of a crash.
    const response = await fetchQuery<backendaiResourceSlotTypesQuery>(
      environment,
      graphql`
        query backendaiResourceSlotTypesQuery($limit: Int!) {
          publicResourceSlotTypes(
            filter: { enabled: true }
            orderBy: [{ rank: ASC }]
            limit: $limit
          ) {
            items {
              slotName
              slotType
              description
              displayName
              displayUnit
              displayIcon
              numberFormatBinary
              numberFormatRoundLength
            }
          }
        }
      `,
      { limit: PUBLIC_RESOURCE_SLOT_TYPES_PAGE_SIZE },
      { fetchPolicy: 'network-only' },
    )
      .toPromise()
      .catch(() => null);
    return response?.publicResourceSlotTypes.items ?? [];
  };
};

export const useResourceSlots = () => {
  const [key, checkUpdate] = useUpdatableState('first');
  const fetchSlotTypes = useResourceSlotTypesFetcher();
  const { data: resourceSlots } = useSuspenseTanQuery<{
    [key in ResourceSlotName]?: string;
  }>({
    queryKey: ['useResourceSlots', key],
    queryFn: async () =>
      Object.fromEntries(
        (await fetchSlotTypes()).map((slot) => [
          slot.slotName,
          slot.slotType.toLowerCase(),
        ]),
      ),
    staleTime: 0,
  });
  return [
    resourceSlots,
    {
      refresh: () => checkUpdate(),
    },
  ] as const;
};

export const useDeviceMetaData = (key = 'first') => {
  return useTanQuery<{ [key: string]: ResourceSlotDetail | undefined }>({
    queryKey: ['backendai-metadata-device', key],
    queryFn: () => {
      return fetch('resources/device_metadata.json')
        .then((response) => response.json())
        .then((result) => result?.deviceInfo);
    },
    staleTime: 1000 * 60 * 60 * 24,
  });
};

export const useImageMetaData = () => {
  return useTanQuery<ImageMetaData>({
    // Share the cache entry with the legacy `useBackendAIImageMetaData`
    // (react/src/hooks/index.tsx) so `image_metadata.json` is fetched only
    // once while both hooks coexist. Keep queryKey/retry in sync with it.
    queryKey: ['backendai-metadata-for-suspense'],
    queryFn: () => {
      return fetch('resources/image_metadata.json').then((response) =>
        response.json(),
      );
    },
    retry: false,
    staleTime: 1000 * 60 * 60 * 24,
  });
};

/**
 * Fetches resource slot details from the server API and merges them with
 * static device metadata. When `resourceGroupName` is provided, the API
 * call is scoped to that specific resource group (for per-group accelerator availability).
 *
 * This is the webui-side hook that performs actual API calls. BUI components
 * read the merged results from context (populated by BAIResourceSlotsProvider).
 */
// TODO(needs-backend): `publicResourceSlotTypes` has no resource group scope, so
// `resourceGroupName` only keys the cache and every group shows all enabled slots.
export const useResourceSlotsDetails = (resourceGroupName?: string) => {
  'use memo';
  const [key, checkUpdate] = useUpdatableState('first');
  const fetchSlotTypes = useResourceSlotTypesFetcher();
  const { data: deviceMetaData } = useDeviceMetaData();
  const { data: resourceSlotsInRG, isLoading } = useTanQuery<{
    [key: string]: ResourceSlotDetail | undefined;
  }>({
    queryKey: ['useResourceSlots', resourceGroupName, key],
    queryFn: async () =>
      Object.fromEntries(
        (await fetchSlotTypes()).map((slot) => [
          slot.slotName,
          {
            slot_name: slot.slotName,
            description: slot.description,
            human_readable_name: slot.displayName,
            display_unit: slot.displayUnit,
            number_format: {
              binary: slot.numberFormatBinary,
              round_length: slot.numberFormatRoundLength,
            },
            display_icon: slot.displayIcon,
          },
        ]),
      ),
    staleTime: 3000,
  });

  return {
    resourceSlotsInRG,
    deviceMetaData,
    mergedResourceSlots: _.merge({}, deviceMetaData, resourceSlotsInRG),
    refresh: checkUpdate,
    isLoading,
  };
};

export type mutationOptions<T> = {
  onSuccess?: (value: T) => void;
  onError?: (error: any) => void;
};

export const currentUserInfoQuery = graphql`
  query backendaiCurrentUserInfoQuery {
    myUser {
      id
      entityId
      email
      fullName
      domainId
      role
    }
  }
`;

export const useCurrentUserInfo = () => {
  'use memo';
  const loginConfig = useEffectiveLoginConfig();
  const { myUser } = useLazyLoadQuery<backendaiCurrentUserInfoQuery>(
    currentUserInfoQuery,
    {},
    { fetchPolicy: 'store-or-network' },
  );
  const fullName = myUser.fullName ?? '';
  const name = _.trim(fullName).length > 0 ? fullName : myUser.email;

  return [
    {
      full_name: fullName,
      email: myUser.email,
      uuid: myUser.entityId,
      domainId: myUser.domainId,
      username: loginConfig.maskUserInfo ? maskUserIdentity(name) : name,
    },
  ] as const;
};

export const useCurrentUserRole = () => {
  const { userRole } = useViewer();
  return (userRole ? roleFromV2[userRole] : null) as UserRole;
};

export const useTOTPSupported = () => {
  const baiClient = useSuspendedBackendaiClient();
  const { data: isManagerSupportingTOTP, isLoading } = useTanQuery<boolean>({
    queryKey: ['isManagerSupportingTOTP'],
    queryFn: () => {
      return baiClient.isManagerSupportingTOTP();
    },
    staleTime: 1000,
  });

  return { isTOTPSupported: isManagerSupportingTOTP, isLoading };
};

/**
 * Suspending counterpart of `useTOTPSupported`, for callers that must not
 * render — or issue a query — while the capability is still `undefined`
 * (e.g. a page that builds `isNotSupportTotp` into preloaded query variables
 * once). Shares the same TanQuery key, so it resolves from the cache the app
 * shell has usually already filled.
 */
export const useSuspendedTOTPSupported = () => {
  'use memo';
  const baiClient = useSuspendedBackendaiClient();
  const { data: isTOTPSupported } = useSuspenseTanQuery<boolean>({
    queryKey: ['isManagerSupportingTOTP'],
    queryFn: () => {
      return baiClient.isManagerSupportingTOTP();
    },
    staleTime: 1000,
  });

  return isTOTPSupported;
};

export interface InvitationItem {
  id: string;
  vfolder_id: string;
  vfolder_name: string;
  invitee_user_email: string;
  inviter_user_email: string;
  mount_permission: string;
  created_at: string;
  modified_at: string | null;
  status: string;
  perm: string;
}

/**
 * Hook to manage recent project group setting
 * Replaces the functionality of _writeRecentProjectGroup from backend-ai-common-utils
 */
export const useRecentProjectGroup = () => {
  'use memo';

  const baiClient = useSuspendedBackendaiClient();

  // Generate the endpointId from the current client configuration
  const endpointId =
    baiClient._config._endpointHost?.replace(/\./g, '_') || 'default';
  const settingKey = `projectGroup.${endpointId}` satisfies keyof UserSettings;

  const [recentProjectGroup, setRecentProjectGroup] =
    useBAISettingUserState(settingKey);

  const writeRecentProjectGroup = (projectName?: string) => {
    const valueToSet = projectName || baiClient.current_group || '';
    setRecentProjectGroup(valueToSet);
  };

  const readRecentProjectGroup = () => {
    return recentProjectGroup || '';
  };

  return {
    writeRecentProjectGroup,
    readRecentProjectGroup,
    recentProjectGroup: recentProjectGroup || '',
  };
};
