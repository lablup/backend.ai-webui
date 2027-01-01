/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import type { SessionActionButtonsTestQuery } from '../../__generated__/SessionActionButtonsTestQuery.graphql';
import SessionActionButtons from './SessionActionButtons';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserInfo: () => [{ uuid: 'me' }, vi.fn()],
}));
vi.mock('../../hooks/useAppTemplate', () => ({
  useSuspendedAppTemplateConfig: () => ({ hideAppsOnBatchSession: false }),
}));
vi.mock('../../hooks/useBackendAIAppLauncher', () => ({
  useBackendAIAppLauncher: () => ({
    launchAppWithNotification: vi.fn(),
    isLaunching: () => false,
  }),
}));
vi.mock('./ContainerLogModalLazy', () => ({ default: () => null }));
vi.mock('./TerminateSessionModal', () => ({ default: () => null }));

const Buttons = () => {
  const data = useLazyLoadQuery<SessionActionButtonsTestQuery>(
    graphql`
      query SessionActionButtonsTestQuery @relay_test_operation {
        session(id: "session") {
          ...SessionActionButtonsFragment
        }
      }
    `,
    {},
  );
  return <SessionActionButtons sessionFrgmt={data.session ?? null} />;
};

const renderButtons = (
  state: string,
  desiredState: string,
  sessionType = 'INTERACTIVE',
) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Session: () => ({ state, desiredState, sessionType }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Buttons />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  return screen.findByRole('button', { name: 'session.TerminateSession' });
};

describe('SessionActionButtons terminate', () => {
  it('is enabled on a running session', async () => {
    expect(await renderButtons('RUNNING', 'RUNNING')).toBeEnabled();
  });

  it.each([
    ['RUNNING', 'INTERACTIVE'],
    ['TERMINATING', 'INTERACTIVE'],
    ['RUNNING', 'SYSTEM'],
  ])(
    'is enabled on a %s %s session once termination is requested',
    async (state, sessionType) => {
      // Astryx disables with aria-disabled, which `toBeEnabled` does not read.
      expect(
        await renderButtons(state, 'TERMINATED', sessionType),
      ).not.toHaveAttribute('aria-disabled', 'true');
    },
  );

  it.each(['TERMINATED', 'CANCELLED'])(
    'is disabled on a %s session',
    async (state) => {
      expect(await renderButtons(state, 'TERMINATED')).toHaveAttribute(
        'aria-disabled',
        'true',
      );
    },
  );

  it('is enabled on a pending system session', async () => {
    expect(await renderButtons('PENDING', 'RUNNING', 'SYSTEM')).toBeEnabled();
  });
});
