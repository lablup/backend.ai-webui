/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import ResetQueriesOnClientChange from './ResetQueriesOnClientChange';
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import { BAIConfigProvider } from 'backend.ai-ui';
import { Suspense } from 'react';
import { expect, it, vi } from 'vitest';

const relay = vi.hoisted(() => ({ listeners: new Set<() => void>() }));
vi.mock('../RelayEnvironment', () => ({
  subscribeRelayEnvironment: (listener: () => void) => {
    relay.listeners.add(listener);
    return () => relay.listeners.delete(listener);
  },
}));

const answers: Array<(email: string) => void> = [];
const AccountEmail = () => {
  const { data } = useQuery({
    queryKey: ['account-email'],
    queryFn: () => new Promise<string>((resolve) => answers.push(resolve)),
    staleTime: Infinity,
  });
  return <p>{`email: ${data ?? 'loading'}`}</p>;
};
const signInAsAnotherAccount = () =>
  act(async () => relay.listeners.forEach((listener) => listener()));

it('takes the REST results of the previous account off the screen', async () => {
  // Nested as in DefaultProviders: BAIConfigProvider brings its own client.
  await act(async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <Suspense>
          <BAIConfigProvider>
            <ResetQueriesOnClientChange />
            <AccountEmail />
          </BAIConfigProvider>
        </Suspense>
      </QueryClientProvider>,
    );
  });
  await screen.findByText('email: loading');
  await act(async () => answers[0]('a@example.com'));
  await screen.findByText('email: a@example.com');

  await signInAsAnotherAccount();
  await screen.findByText('email: loading');
  await act(async () => answers[1]('b@example.com'));
  await screen.findByText('email: b@example.com');

  // The same while a request of the previous account is still in flight.
  await signInAsAnotherAccount();
  await screen.findByText('email: loading');
  await signInAsAnotherAccount();
  await waitFor(() => expect(answers).toHaveLength(4));
  await act(async () => {
    answers[2]('late-b@example.com');
    answers[3]('c@example.com');
  });
  await screen.findByText('email: c@example.com');
});
