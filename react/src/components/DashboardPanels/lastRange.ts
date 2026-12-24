/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { createContext, use, useEffect } from 'react';
import {
  type GraphQLTaggedNode,
  useLazyLoadQuery,
  useRelayEnvironment,
} from 'react-relay';
import {
  createOperationDescriptor,
  getRequest,
  type OperationType,
} from 'relay-runtime';

interface LastRange {
  /** The card shows the result of its last visit until the current one loads. */
  isLastRange: boolean;
  /** Whether the card showed this request's result on its last visit. */
  wasShown: (request: string) => boolean;
  markShown?: (request: string) => void;
}

export const LastRangeContext = createContext<LastRange | null>(null);

const UNTIL_CURRENT_RANGE = new Promise<never>(() => {});

/**
 * `useLazyLoadQuery` for a query whose variables hold the card's time range.
 * The last range is never requested: without a shown result still in the store,
 * the query suspends until the card moves to the current range.
 */
export const useRangeQuery = <TQuery extends OperationType>(
  query: GraphQLTaggedNode,
  variables: TQuery['variables'],
  {
    fetchKey,
    fetchPolicy = 'store-and-network',
  }: {
    fetchKey?: string;
    /** The policy for the current range; `store-only` sends nothing in either. */
    fetchPolicy?: 'store-and-network' | 'network-only' | 'store-only';
  },
): TQuery['response'] => {
  const environment = useRelayEnvironment();
  const lastRange = use(LastRangeContext);
  const operation = createOperationDescriptor(getRequest(query), variables);
  const request = operation.request.identifier;
  const readsLastRange =
    !!lastRange?.isLastRange && fetchPolicy !== 'store-only';
  if (
    readsLastRange &&
    !(
      lastRange.wasShown(request) &&
      environment.check(operation).status === 'available'
    )
  )
    use(UNTIL_CURRENT_RANGE);
  const data = useLazyLoadQuery<TQuery>(query, variables, {
    fetchKey,
    fetchPolicy: readsLastRange ? 'store-or-network' : fetchPolicy,
  });
  const markShown = lastRange?.markShown;
  // Runs only once the result is on screen: not while it loads, nor after it threw.
  useEffect(() => {
    markShown?.(request);
  }, [markShown, request]);
  return data;
};
