import { useSuspenseTanQuery } from '../helper/reactQueryAlias';
import useConnectedBAIClient from './useConnectedBAIClient';
import * as _ from 'lodash-es';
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
  'use memo';
  const { fallbackValue } = options || {};

  return useMemo(() => {
    if (typeof jsonString !== 'string') return fallbackValue;

    try {
      return JSON.parse(jsonString);
    } catch {
      return fallbackValue;
    }
  }, [jsonString, fallbackValue]);
}

export { useDateISOState, useUpdatableState } from './useUpdatableState';

export { useFetchKey, INITIAL_FETCH_KEY } from './useFetchKey';

export const useAllowedHostNames = () => {
  'use memo';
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
            // Error so `getErrorMessage` / `error.message` readers see them.
            reject(new Error(errors.map((e) => e.message).join('\n')));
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
export { default as useReloadEntityLabels } from './useReloadEntityLabels';
export { useInterval, useIntervalValue } from './useIntervalValue';
export {
  useStatusPolling,
  NODES_PER_REQUEST,
  STABLE_POLL_INTERVAL_MS,
  TRANSITION_POLL_INTERVAL_MS,
} from './useStatusPolling';
export type {
  NodesPollQuery,
  UseStatusPollingOptions,
} from './useStatusPolling';
export {
  default as useBAILogger,
  ContextualLogger,
  LogLevel,
} from './useBAILogger';
export type { LoggerPlugin, LogContext, BAILogger } from './useBAILogger';
export { useEventNotStable } from './useEventNotStable';
export {
  useLazyOffsetPageQuery,
  useLazyPaginatedQuery,
} from './usePaginatedQuery';
export {
  default as useBAIInteractiveLogin,
  BAI_INTERACTIVE_LOGIN_DEFAULT_TIMEOUT_MS,
  buildInteractiveLoginUrl,
  classifyBodyReadError,
  classifyFetchError,
  classifyLoginCheckResponse,
  normalizeWebserverUrl,
  probeLoginCheck,
  resolveCallbackUrl,
} from './useBAIInteractiveLogin';
export type {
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
export { useDebouncedDeferredValue } from './useDebouncedDeferredValue';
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
export {
  BAIClientContext,
  BAIAnonymousClientContext,
} from './baiClientContext';
export type { BAIClient, VFolderFile } from './baiClientTypes';
export { default as useConnectedBAIClient } from './useConnectedBAIClient';
export { default as useAnonymousBAIClient } from './useAnonymousBAIClient';
