/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import type { TerminateSessionModalForceTestQuery } from '../../__generated__/TerminateSessionModalForceTestQuery.graphql';
import type { TerminateSessionModalTestQuery } from '../../__generated__/TerminateSessionModalTestQuery.graphql';
import TerminateSessionModal from './TerminateSessionModal';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as _ from 'lodash-es';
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

const ForceRenderer: React.FC<{ open: boolean }> = ({ open }) => {
  const data = useLazyLoadQuery<TerminateSessionModalForceTestQuery>(
    graphql`
      query TerminateSessionModalForceTestQuery @relay_test_operation {
        first: session(id: "00000000-0000-4000-8000-000000000001") {
          ...TerminateSessionModalFragment
        }
        second: session(id: "00000000-0000-4000-8000-000000000002") {
          ...TerminateSessionModalFragment
        }
      }
    `,
    {},
  );
  return (
    <TerminateSessionModal
      open={open}
      sessionFrgmts={_.compact([data.first, data.second])}
      onRequestClose={vi.fn()}
    />
  );
};

type Status = { state: string; desiredState: string };
const RUNNING = { state: 'RUNNING', desiredState: 'RUNNING' };
const REQUESTED = { state: 'RUNNING', desiredState: 'TERMINATED' };
const TERMINATING = { state: 'TERMINATING', desiredState: 'TERMINATED' };

const renderForce = async (
  first: Status,
  second: Status,
  initiallyOpen = true,
) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Session: (context) =>
        context.alias === 'first'
          ? { id: 'first', ...first }
          : { id: 'second', ...second },
    }),
  );
  const ui = (open: boolean) => (
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <ForceRenderer open={open} />
      </Suspense>
    </RelayEnvironmentProvider>
  );
  const view = render(ui(initiallyOpen));
  await act(async () => {});
  const requestTermination = (id: string) =>
    act(() => {
      environment.commitUpdate((store) => {
        store.get(id)?.setValue('TERMINATED', 'desiredState');
      });
    });
  return {
    environment,
    requestTermination,
    open: () => view.rerender(ui(true)),
  };
};

const forceCheckbox = () =>
  screen.findByRole('checkbox', { name: 'button.ForceTerminate' });

const sentInput = (environment: ReturnType<typeof createMockEnvironment>) =>
  environment.mock.getMostRecentOperation().request.variables.input;

describe('TerminateSessionModal force', () => {
  it('is fixed on when every session has its termination requested', async () => {
    const { environment } = await renderForce(REQUESTED, TERMINATING);

    const checkbox = await forceCheckbox();
    expect(checkbox).toBeChecked();
    await userEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    await userEvent.click(
      screen.getByRole('button', { name: 'button.ForceTerminate' }),
    );

    expect(sentInput(environment)).toMatchObject({ force: true });
  });

  it('is off by default when a session is still running', async () => {
    const { environment } = await renderForce(REQUESTED, RUNNING);

    const checkbox = await forceCheckbox();
    expect(checkbox).not.toBeChecked();
    expect(checkbox).not.toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(
      screen.getByRole('button', { name: 'session.Terminate' }),
    );

    expect(sentInput(environment)).toMatchObject({ force: false });
  });

  it('stays off when the sessions change while it is open', async () => {
    const { environment, requestTermination } = await renderForce(
      RUNNING,
      REQUESTED,
    );
    await forceCheckbox();

    requestTermination('first');

    expect(await forceCheckbox()).not.toBeChecked();
    await userEvent.click(
      screen.getByRole('button', { name: 'session.Terminate' }),
    );
    expect(sentInput(environment)).toMatchObject({ force: false });
  });

  it('reads the sessions as they are when it opens', async () => {
    const { requestTermination, open } = await renderForce(
      RUNNING,
      REQUESTED,
      false,
    );

    requestTermination('first');
    open();

    expect(await forceCheckbox()).toBeChecked();
  });
});
