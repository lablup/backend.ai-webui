/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  isAccessDenied,
  RefreshRegionContext,
} from '../relay/BackgroundRefreshEnvironment';
import { useBackgroundRefreshEnvironment } from '../relay/useFailedRefresh';
import useBAILogger from './useBAILogger';
import { use, useEffect, useEffectEvent, useRef } from 'react';
import { fetchQuery, useLazyLoadQuery, useRelayEnvironment } from 'react-relay';
import {
  createOperationDescriptor,
  getRequest,
  type GraphQLTaggedNode,
  type IEnvironment,
  type OperationType,
  type VariablesOf,
} from 'relay-runtime';

/** A mount commits this soon after the response it suspended for. */
const MOUNT_FETCH_MS = 10_000;

/**
 * Per query, the time of the result last shown. A newer result was requested by
 * the mount itself, so it needs no second request.
 */
const shownFetchTimes = new WeakMap<IEnvironment, Map<string, number>>();

export interface UseRefreshedLazyLoadQueryOptions {
  /** Requests a new result whenever it changes. */
  fetchKey?: string | number;
  /** Requests nothing: a required variable has no value yet. */
  isSkipped?: boolean;
}

/**
 * Shows the kept result at once and requests a new one, as `store-and-network`
 * does. A failed request leaves the kept result on the screen, and the refresh
 * failure notice says so. A denied one only logs, where `store-and-network` shows an error.
 */
const useRefreshedLazyLoadQuery = <TQuery extends OperationType>(
  query: GraphQLTaggedNode,
  variables: VariablesOf<TQuery>,
  { fetchKey, isSkipped = false }: UseRefreshedLazyLoadQueryOptions = {},
): TQuery['response'] => {
  const { logger } = useBAILogger();
  const environment = useRelayEnvironment();
  const refreshEnvironment = useBackgroundRefreshEnvironment();
  const region = use(RefreshRegionContext);
  const data = useLazyLoadQuery<TQuery>(query, variables, {
    fetchPolicy: isSkipped ? 'store-only' : 'store-or-network',
  });

  const getOperation = useEffectEvent(() =>
    createOperationDescriptor(getRequest(query), variables),
  );
  const reportRefreshFailed = useEffectEvent((error: unknown) => {
    logger.warn('The kept result stays: its refresh failed', error);
    if (isAccessDenied(error)) return;
    refreshEnvironment?.reportFailedRefresh(getOperation(), region);
  });
  const variablesKey = JSON.stringify(variables);
  // StrictMode runs the effect twice; the second run finds the mount's request here.
  const mountRequest = useRef<string>(null);
  useEffect(() => {
    if (isSkipped) {
      mountRequest.current = null;
      return;
    }
    const operation = getOperation();
    const { identifier, node } = operation.request;
    const shown = shownFetchTimes.get(environment) ?? new Map();
    shownFetchTimes.set(environment, shown);
    const fetchTimeOf = () => {
      const kept = environment.check(operation);
      return kept.status === 'available' ? kept.fetchTime : null;
    };

    const fetchTime = fetchTimeOf();
    const request = JSON.stringify([identifier, fetchKey, fetchTime]);
    const isRequestedByMount =
      request === mountRequest.current ||
      (fetchTime != null &&
        fetchTime !== shown.get(identifier) &&
        Date.now() - fetchTime < MOUNT_FETCH_MS);
    mountRequest.current = isRequestedByMount ? request : null;
    const subscription = isRequestedByMount
      ? null
      : fetchQuery<TQuery>(environment, node, operation.request.variables, {
          fetchPolicy: 'network-only',
        }).subscribe({ error: reportRefreshFailed });

    return () => {
      subscription?.unsubscribe();
      const lastFetchTime = fetchTimeOf();
      if (lastFetchTime != null) shown.set(identifier, lastFetchTime);
    };
  }, [environment, variablesKey, fetchKey, isSkipped]);

  return data;
};

export default useRefreshedLazyLoadQuery;
