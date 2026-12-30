import useConnectedBAIClient from '../components/provider/BAIClientProvider/hooks/useConnectedBAIClient';
import { useSuspenseTanQuery } from '../helper/reactQueryAlias';
import { useDateISOState } from './useUpdatableState';
import { useMemo } from 'react';
import { useRelayEnvironment } from 'react-relay';
import {
  commitMutation,
  GraphQLTaggedNode,
  MutationParameters,
} from 'relay-runtime';

type UseMemoizedJsonParseOptions<T> = {
  fallbackValue: T;
};

/**
 * A custom React hook that memoizes the result of parsing a JSON string.
 *
 * @template T The expected type of the parsed JSON object.
 * @param jsonString - The JSON string to parse. If `undefined` or `null`, the `fallbackValue` is returned.
 * @param options - Optional configuration object.
 * @param options.fallbackValue - The value to return if parsing fails or if `jsonString` is not a string.
 * @returns The parsed JSON object of type `T`, or the `fallbackValue` if parsing fails.
 *
 * @example
 * const data = useMemoizedJSONParse<MyType>(jsonString, { fallbackValue: defaultValue });
 */
export function useMemoizedJSONParse<T = any>(
  jsonString: string | undefined | null,
  options?: UseMemoizedJsonParseOptions<T>,
): T {
  const { fallbackValue } = options || {};

  // eslint-disable-next-line bai/no-manual-memoization -- infer mode skips a hook that calls no hook; callers need one object per string
  return useMemo(() => {
    if (typeof jsonString !== 'string') return fallbackValue as T;
    try {
      return JSON.parse(jsonString);
    } catch {
      return fallbackValue as T;
    }
  }, [jsonString, fallbackValue]);
}

export { useDateISOState, useUpdatableState } from './useUpdatableState';

export const INITIAL_FETCH_KEY = 'first';
export const useFetchKey = () => {
  return [...useDateISOState(INITIAL_FETCH_KEY), INITIAL_FETCH_KEY] as const;
};

export const useAllowedHostNames = () => {
  const baiClient = useConnectedBAIClient();
  const { data } = useSuspenseTanQuery({
    queryKey: ['useAllowedHOstNames'],
    queryFn: () => baiClient.vfolder.list_all_hosts(),
  });
  return data?.allowed;
};

export type ResourceSlotDetail = {
  slot_name: string;
  description: string;
  human_readable_name: string;
  display_unit: string;
  number_format: {
    binary: boolean;
    round_length: number;
  };
  display_icon: string;
};

export function useMutationWithPromise<T extends MutationParameters>(
  mutation: GraphQLTaggedNode,
) {
  const environment = useRelayEnvironment();
  return (variables: T['variables']) => {
    return new Promise<T['response']>((resolve, reject) => {
      commitMutation<T>(environment, {
        mutation,
        variables,
        onCompleted: (response, errors) => {
          if (errors) {
            // A `data` + `errors` response: surface the GraphQL messages as an
            // Error so `getErrorMessage` / `error.message` readers see them, and
            // keep them apart on `source`, as Relay's own error does.
            reject(
              Object.assign(
                new Error(errors.map((e) => e.message).join('\n')),
                { source: { errors } },
              ),
            );
          } else {
            resolve(response);
          }
        },
        onError: (error) => {
          reject(error);
        },
      });
    });
  };
}
export {
  baiSignedRequestWithPromise,
  useBAISignedRequestWithPromise,
} from './useBAISignedRequestWithPromise';

export { default as useErrorMessageResolver } from './useErrorMessageResolver';
export { default as useViewer } from './useViewer';
export type { ErrorResponse } from './useErrorMessageResolver';
export type { ESMClientErrorResponse } from './useErrorMessageResolver';
export { default as useGetAvailableFolderName } from './useGetAvailableFolderName';
export {
  default as useLabelableEntityTypes,
  useIsLabelableEntityType,
} from './useLabelableEntityTypes';
export type { BAILabelableEntityType } from './useLabelableEntityTypes';
export { useInterval, useIntervalValue } from './useIntervalValue';
export {
  default as useBAILogger,
  ContextualLogger,
  LogLevel,
} from './useBAILogger';
export type { LoggerPlugin, LogContext, BAILogger } from './useBAILogger';
export { useEventNotStable } from './useEventNotStable';
export { useLazyPaginatedQuery } from './usePaginatedQuery';
export { default as useRefreshedLazyLoadQuery } from './useRefreshedLazyLoadQuery';
export type { UseRefreshedLazyLoadQueryOptions } from './useRefreshedLazyLoadQuery';
export {
  default as useBAIInteractiveLogin,
  BAI_INTERACTIVE_LOGIN_DEFAULT_TIMEOUT_MS,
  buildInteractiveLoginUrl,
  classifyBodyReadError,
  classifyFetchError,
  classifyLoginCheckResponse,
  getDocumentSite,
  normalizeWebserverUrl,
  probeLoginCheck,
  resolveCallbackUrl,
  resolveRegistrableDomain,
} from './useBAIInteractiveLogin';
export type {
  BAICallbackSite,
  BAIInteractiveLoginFailure,
  BAIInteractiveLoginFailureReason,
  BAIInteractiveLoginProbeResult,
  BuildInteractiveLoginUrlOptions,
  ProbeLoginCheckOptions,
  UseBAIInteractiveLoginOptions,
  UseBAIInteractiveLoginResult,
} from './useBAIInteractiveLogin';

// ── ahooks replacements ────────────────────────────────────────────────────
// BUI-native ports of the `ahooks` hooks this repo used, so the dependency
// could be dropped. Each module documents which ahooks hook it mirrors and
// which parts of the option surface were kept. See ADR 0019.
export { default as useControllableValue } from './useControllableValue';
export type {
  UseControllableValueOptions,
  ControllableProps,
  StandardControllableProps,
} from './useControllableValue';
export { default as useDebounce } from './useDebounce';
export { default as useDebounceFn } from './useDebounceFn';
export type { DebounceOptions } from './useDebounceFn';
export { default as useEventListener } from './useEventListener';
export type {
  UseEventListenerOptions,
  UseEventListenerTarget,
} from './useEventListener';
export { default as useHover } from './useHover';
export type { UseHoverOptions } from './useHover';
export { default as useNetwork } from './useNetwork';
export type { NetworkState } from './useNetwork';
export { default as usePrevious } from './usePrevious';
export type { ShouldUpdateFunc } from './usePrevious';
export {
  createUseStorageState,
  useLocalStorageState,
  useSessionStorageState,
  SYNC_STORAGE_EVENT_NAME,
} from './useStorageState';
export type {
  SetStorageState,
  UseStorageStateOptions,
} from './useStorageState';
export { default as useThrottleFn } from './useThrottleFn';
export type { ThrottleOptions } from './useThrottleFn';
export { default as useToggle } from './useToggle';
export type { UseToggleActions } from './useToggle';
export { default as useUpdateEffect } from './useUpdateEffect';
export { default as useSessionTypeLabel } from './useSessionTypeLabel';
// `useBAIi18n` is intentionally NOT re-exported from the package's public
// surface — it is an internal implementation detail of how BUI components
// bind to BUI's own i18next instance (see ../hooks/useBAIi18n.ts and the
// ESLint rule in eslint.config.js that forbids `useTranslation` imports
// from 'react-i18next' inside packages/backend.ai-ui/src/**). Consumers
// of the package use their own host i18n; they have no use for BUI's
// instance binding.
export {
  useProjectResourceGroups,
  StorageHostFetchError,
} from './useProjectResourceGroups';
export type { ScalingGroupItem } from './useProjectResourceGroups';
export {
  mountableVFolderFilter,
  notAutoMountedVFolderFilter,
  mountableVFolderScope,
  notDeletedVFolderFilter,
  useSuspendedAutoMountedVFolders,
} from './useMountableVFolders';
export type {
  AutoMountedFolder,
  AutoMountedVFoldersLoadError,
  VFolderFilter,
  VFolderMountScope,
  VFolderScope,
} from './useMountableVFolders';

export * from './useBAIBreakpoint';
