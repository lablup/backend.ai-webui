/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useBAILogger } from 'backend.ai-ui';
import { useEffect, useEffectEvent } from 'react';
import { fetchQuery, useLazyLoadQuery, useRelayEnvironment } from 'react-relay';
import {
  createOperationDescriptor,
  getRequest,
  type GraphQLTaggedNode,
  type OperationType,
  type VariablesOf,
} from 'relay-runtime';

/** A result this new was requested for the page that is opening. */
const FRESH_MS = 10_000;

/**
 * Shows the last result at once and requests a new one. With `store-and-network`
 * a failed request would replace the result on screen with an error.
 */
export function useRefreshedLazyLoadQuery<TQuery extends OperationType>(
  query: GraphQLTaggedNode,
  variables: VariablesOf<TQuery>,
  { isSkipped = false }: { isSkipped?: boolean } = {},
): TQuery['response'] {
  'use memo';
  const { logger } = useBAILogger();
  const environment = useRelayEnvironment();
  const result = useLazyLoadQuery<TQuery>(query, variables, {
    fetchPolicy: isSkipped ? 'store-only' : 'store-or-network',
  });

  const refresh = useEffectEvent(() => {
    const stored = environment.check(
      createOperationDescriptor(getRequest(query), variables),
    );
    const fetchedAt = stored.status === 'available' ? stored.fetchTime : null;
    if (fetchedAt && Date.now() - fetchedAt < FRESH_MS) return undefined;
    return fetchQuery<TQuery>(environment, query, variables, {
      fetchPolicy: 'network-only',
    }).subscribe({
      error: (error: unknown) => {
        logger.warn('The last result stays: it could not be refreshed', error);
      },
    });
  });
  const variablesKey = JSON.stringify(variables);
  useEffect(() => {
    if (isSkipped) return;
    const subscription = refresh();
    return () => subscription?.unsubscribe();
  }, [environment, variablesKey, isSkipped]);

  return result;
}
