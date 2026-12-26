/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { subscribeRelayEnvironment } from '../RelayEnvironment';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

/**
 * Drops the REST results of the previous client with its Relay store (ADR 0063).
 * Render it inside `BAIConfigProvider`, whose query client the app's pages use.
 */
const ResetQueriesOnClientChange: React.FC = () => {
  const queryClient = useQueryClient();

  useEffect(
    () =>
      // Not clear(): mounted components would keep showing the removed result.
      subscribeRelayEnvironment(() => void queryClient.resetQueries()),
    [queryClient],
  );

  return null;
};

export default ResetQueriesOnClientChange;
