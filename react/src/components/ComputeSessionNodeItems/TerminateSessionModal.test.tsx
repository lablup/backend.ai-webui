/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import type { TerminateSessionModalTestQuery } from '../../__generated__/TerminateSessionModalTestQuery.graphql';
import TerminateSessionModal from './TerminateSessionModal';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-i18next')>();
  return {
    ...actual,
    useTranslation: () => ({ t: (key: string) => key }),
  };
});

const messageError = vi.fn();

vi.mock('../../app-shim', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../app-shim')>();
  return {
    ...originalModule,
    App: {
      useApp: () => ({
        message: { error: messageError, success: vi.fn() },
        modal: {},
      }),
    },
  };
});

vi.mock('../../hooks/backendai', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../../hooks/backendai')>();
  return { ...originalModule, useCurrentUserRole: () => 'user' };
});

const TestRenderer: React.FC = () => {
  const data = useLazyLoadQuery<TerminateSessionModalTestQuery>(
    graphql`
      query TerminateSessionModalTestQuery @relay_test_operation {
        session(id: "00000000-0000-4000-8000-000000000001") {
          ...TerminateSessionModalFragment
        }
      }
    `,
    {},
  );
  return data.session ? (
    <TerminateSessionModal
      open
      sessionFrgmts={[data.session]}
      onRequestClose={vi.fn()}
    />
  ) : null;
};

const FAILURES = [
  {
    name: 'the reason the server gave',
    error: Object.assign(new Error('No data returned for operation `x`.'), {
      source: { errors: [{ message: 'refused by the server' }] },
    }),
    shown: 'refused by the server',
  },
  {
    name: 'a network error',
    error: new Error('Failed to fetch'),
    shown: 'Failed to fetch',
  },
];

describe('TerminateSessionModal failed request', () => {
  it.each(FAILURES)('lists $name', async ({ error, shown }) => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation),
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <TestRenderer />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    await user.click(
      await screen.findByRole('button', { name: 'session.Terminate' }),
    );
    // The click's transition render may still be pending. A sync `act` that
    // suspends on it drops the rest of its queue, and nothing renders again.
    await act(async () => {
      environment.mock.rejectMostRecentOperation(error);
    });

    expect(await screen.findByText(shown)).toBeInTheDocument();
  });
});
