/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import AdminUserLoginSessionList from './AdminUserLoginSessionList';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const message = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));

vi.mock('../../../app-shim', () => ({
  App: { useApp: () => ({ message, modal: {} }) },
}));

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  BAINameActionCell: ({
    actions = [],
  }: {
    actions?: Array<{
      key: string;
      title: string;
      onClick?: () => void;
      popConfirm?: { onConfirm: () => void };
    }>;
  }) =>
    actions.map((action) => (
      <button
        key={action.key}
        onClick={action.popConfirm?.onConfirm ?? action.onClick}
      >
        {action.title}
      </button>
    )),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => <span>{i18nKey}</span>,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

const RELAY_ERROR = Object.assign(
  new Error('No data returned for operation `%s`, got error(s): %s'),
  { source: { errors: [{ message: 'server reason' }] } },
);

const FAILURES: Array<[string, Error, string]> = [
  ['the reason the server gave', RELAY_ERROR, 'server reason'],
  ['the network error', new Error('Failed to fetch'), 'Failed to fetch'],
];

describe('AdminUserLoginSessionList', () => {
  it.each([
    ['ACTIVE', 'loginSession.StatusActive', 'success'],
    ['REVOKED', 'loginSession.StatusRevoked', 'error'],
    ['INVALIDATED', 'loginSession.StatusInvalidated', 'neutral'],
  ])('draws %s as a %s Badge (%s)', async (status, label, variant) => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        LoginSession: () => ({ status }),
        DateTime: () => '2026-01-01T00:00:00Z',
      }),
    );

    render(
      <NuqsTestingAdapter>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback={null}>
            <AdminUserLoginSessionList />
          </Suspense>
        </RelayEnvironmentProvider>
      </NuqsTestingAdapter>,
    );

    const chip = (await screen.findByText(label)).closest('.astryx-badge');
    expect(chip).toHaveAttribute('data-variant', variant);
  });

  it.each(FAILURES)(
    'shows %s when a revoke fails',
    async (_label, failure, shown) => {
      const environment = createMockEnvironment();
      environment.mock.queueOperationResolver((operation) => {
        environment.mock.queueOperationResolver(() => failure);
        return MockPayloadGenerator.generate(operation, {
          LoginSession: () => ({ status: 'ACTIVE' }),
          DateTime: () => '2026-01-01T00:00:00Z',
        });
      });

      render(
        <NuqsTestingAdapter>
          <RelayEnvironmentProvider environment={environment}>
            <Suspense fallback={null}>
              <AdminUserLoginSessionList />
            </Suspense>
          </RelayEnvironmentProvider>
        </NuqsTestingAdapter>,
      );

      await userEvent.click(
        (
          await screen.findAllByRole('button', {
            name: 'loginSession.RevokeSession',
          })
        )[0],
      );

      await waitFor(() => expect(message.error).toHaveBeenCalledWith(shown));
    },
  );
});
