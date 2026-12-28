/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { BackgroundRefreshContext } from './BackgroundRefreshEnvironment';
import { use, useSyncExternalStore } from 'react';
import {
  createOperationDescriptor,
  getRequest,
  type GraphQLTaggedNode,
  type OperationType,
  type VariablesOf,
} from 'relay-runtime';

const subscribeToNothing = () => () => {};

/** Null outside `BackgroundRefreshProvider`, for example in a test's mock environment. */
export const useBackgroundRefreshEnvironment = () =>
  use(BackgroundRefreshContext);

export const useHasFailedRefresh = () => {
  const environment = useBackgroundRefreshEnvironment();
  return useSyncExternalStore(
    environment?.subscribeToFailures ?? subscribeToNothing,
    environment?.hasFailedRefresh ?? (() => false),
  );
};

/**
 * Whether the result a component shows for this query is an old one whose
 * refresh failed. For a value that must not be shown old: a permission, a
 * remaining amount or a limit.
 */
export const useIsRefreshFailed = <TQuery extends OperationType>(
  query: GraphQLTaggedNode,
  variables: VariablesOf<TQuery>,
): boolean => {
  const environment = useBackgroundRefreshEnvironment();
  const { identifier } = createOperationDescriptor(
    getRequest(query),
    variables,
  ).request;
  return useSyncExternalStore(
    environment?.subscribeToFailures ?? subscribeToNothing,
    () => environment?.isRefreshFailed(identifier) ?? false,
  );
};
