/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../../__test__/matchMedia.mock.js';
import '../../../../../__test__/resizeObserver.mock.js';
import SchedulerPage from '../../SchedulerPage';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../../hooks')>()),
  useSuspendedBackendaiClient: () => ({}),
}));

vi.mock('../SchedulingProfileList', () => ({
  default: () => <div>profile-list</div>,
}));
vi.mock('./ResourceGroupFairShareStep', () => ({
  default: (props: { onClickResourceGroup: (id: string) => void }) => (
    <button
      onClick={() =>
        props.onClickResourceGroup('11111111-1111-4111-8111-111111111111')
      }
    >
      pick-resource-group
    </button>
  ),
}));
vi.mock('./DomainFairShareStep', () => ({
  default: (props: { onClickDomain: (id: string) => void }) => (
    <button
      onClick={() =>
        props.onClickDomain('22222222-2222-4222-8222-222222222222')
      }
    >
      pick-domain
    </button>
  ),
}));
vi.mock('./ProjectFairShareStep', () => ({
  default: (props: { onClickProject: (id: string) => void }) => (
    <button
      onClick={() =>
        props.onClickProject('33333333-3333-4333-8333-333333333333')
      }
    >
      pick-project
    </button>
  ),
}));
vi.mock('./UserFairShareStep', () => ({
  default: () => <div>user-step</div>,
}));

const LocationProbe = () => {
  const { search } = useLocation();
  return <div data-testid="location">{search}</div>;
};

const renderPage = () => {
  const environment = createMockEnvironment();
  const resolveQueries = () => {
    environment.mock.queueOperationResolver((operation) => {
      resolveQueries();
      return MockPayloadGenerator.generate(operation);
    });
  };
  resolveQueries();
  // nuqs writes on top of the address bar, so the router has to own it.
  window.history.replaceState(null, '', '/admin/scheduler?order=name');
  render(
    <RelayEnvironmentProvider environment={environment}>
      <BrowserRouter>
        {/* As `App` does: the router sees what nuqs writes. */}
        <NuqsAdapter defaultOptions={{ shallow: false }}>
          <Suspense fallback="loading">
            <SchedulerPage />
          </Suspense>
          <LocationProbe />
        </NuqsAdapter>
      </BrowserRouter>
    </RelayEnvironmentProvider>,
  );
};

const PICKS = ['pick-resource-group', 'pick-domain', 'pick-project'];

describe('FairShareList back button', () => {
  it.each([
    ['domain', 1],
    ['project', 2],
    ['user', 3],
  ])(
    'goes one step back from the %s step inside the Fair Share tab',
    async (_step, depth) => {
      const user = userEvent.setup();
      renderPage();

      await user.click(
        await screen.findByRole('button', {
          name: /fairShare.FairShareSetting/,
        }),
      );
      for (const pick of PICKS.slice(0, depth)) {
        await user.click(await screen.findByRole('button', { name: pick }));
      }
      await user.click(
        await screen.findByRole('button', { name: /general.button.Back/ }),
      );

      expect(
        await screen.findByRole('button', { name: PICKS[depth - 1] }),
      ).toBeInTheDocument();
      expect(screen.getByTestId('location')).toHaveTextContent(
        'tab=fair-share',
      );

      // The page keeps the list state of the other tab.
      await user.click(
        screen.getByRole('button', {
          name: /schedulingProfile.SchedulingProfiles/,
        }),
      );
      await waitFor(() =>
        expect(screen.getByTestId('location')).toHaveTextContent('order=name'),
      );
    },
  );
});
