/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { createContext, use, useEffect, useState } from 'react';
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
  /** Moves the card to the current range without waiting for the other cards. */
  moveOn?: () => void;
}

export const LastRangeContext = createContext<LastRange | null>(null);

const UNTIL_CURRENT_RANGE = new Promise<never>(() => {});

/**
 * `useLazyLoadQuery` for a query whose variables hold the card's time range.
 * The last range is never requested: without a shown result still in the store,
 * the query suspends and moves its card to the current range right away.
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
  const isLastResultReadable = () =>
    readsLastRange &&
    lastRange.wasShown(request) &&
    environment.check(operation).status === 'available';
  // Decided once: a store update must not take a result off the screen.
  const [opened] = useState(() => ({
    request,
    isReadable: isLastResultReadable(),
  }));
  if (
    readsLastRange &&
    !(opened.request === request ? opened.isReadable : isLastResultReadable())
  ) {
    lastRange.moveOn?.();
    use(UNTIL_CURRENT_RANGE);
  }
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
