/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import SchedulingProfileDetailPage from './SchedulingProfileDetailPage';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const breakpoint = vi.hoisted(() => ({ md: true }));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useBAIBreakpoint: () => breakpoint,
}));

const PROFILE_ID = '11111111-1111-4111-8111-111111111111';

const LocationProbe = () => {
  const { search } = useLocation();
  return <div data-testid="search">{search}</div>;
};

const renderPage = ({
  search = '',
  profileId = PROFILE_ID,
  isMissing = false,
}: { search?: string; profileId?: string; isMissing?: boolean } = {}) => {
  const environment = createMockEnvironment();
  const operations: Array<{ name: string; variables: object }> = [];
  const resolve = () => {
    environment.mock.queueOperationResolver((operation) => {
      const { name } = operation.request.node.params;
      operations.push({ name, variables: operation.request.variables });
      resolve();
      if (isMissing) {
        return {
          data: { schedulingProfile: null },
          errors: [
            {
              message: 'no such scheduling profile',
              path: ['schedulingProfile'],
              extensions: { code: 'scheduling-profile_read_not-found' },
            },
          ],
        } as never;
      }
      return MockPayloadGenerator.generate(operation, {
        SchedulingProfile: () => ({
          name: 'gpu-share',
          scheduler: 'fair-share',
          schedulerSettings: { num_retries_to_skip: 3 },
          pendingTimeoutSeconds: 0,
          handlerOptions: {},
          defaultTier: 10,
          defaultPriority: 20,
          defaultIsPreemptible: true,
          defaultAgentSelectionPolicy: 'PREFERRED',
          cudaShareUnitMemory: 2147483648,
        }),
        ResourceGroupPage: () => ({
          items: [
            {
              id: 'rg-1',
              name: 'gpu-a100',
              isActive: true,
              allowedSessionTypes: ['BATCH'],
            },
          ],
          totalCount: 12,
        }),
      });
    });
  };
  resolve();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <MemoryRouter initialEntries={[`/profiles/${profileId}${search}`]}>
        <NuqsAdapter>
          <Suspense fallback="loading">
            <Routes>
              <Route
                path="/profiles/:profileId"
                element={
                  <>
                    <SchedulingProfileDetailPage />
                    <LocationProbe />
                  </>
                }
              />
            </Routes>
          </Suspense>
        </NuqsAdapter>
      </MemoryRouter>
    </RelayEnvironmentProvider>,
  );
  return { operations };
};

const value = (key: string) => screen.queryByTestId(`scheduling-value-${key}`);

describe('SchedulingProfileDetailPage', () => {
  beforeEach(() => {
    breakpoint.md = true;
  });

  it('shows the values of one category and keeps the picked category in the URL', async () => {
    const user = userEvent.setup();
    renderPage({ search: '?tab=unknown' });

    expect(await screen.findByText('gpu-share')).toBeInTheDocument();
    expect(value('scheduler')).toHaveTextContent('FAIR-SHARE');
    expect(value('retryCount')).toHaveTextContent('3');
    expect(value('pendingTimeout')).toHaveTextContent(
      'schedulingProfile.NoLimit',
    );
    expect(value('defaultTier')).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: 'schedulingProfile.SessionDefaults',
      }),
    );
    expect(screen.getByTestId('search')).toHaveTextContent('?tab=session');
    expect(value('scheduler')).not.toBeInTheDocument();
    // The server reads the tier and the agent policy, and not the priority.
    expect(value('defaultTier')).not.toHaveTextContent(
      'schedulingProfile.NotAppliedYet',
    );
    expect(value('defaultAgentPolicy')).not.toHaveTextContent(
      'schedulingProfile.NotAppliedYet',
    );
    expect(value('defaultPriority')).toHaveTextContent(
      'schedulingProfile.NotAppliedYet',
    );

    await user.click(
      screen.getByRole('button', {
        name: 'schedulingProfile.OrderingAndRetry',
      }),
    );
    expect(screen.getByTestId('search')).toHaveTextContent('?tab=ordering');
  });

  it('tells that the Fair Share values do not order the sessions yet', async () => {
    renderPage({ search: '?tab=fairShare' });
    expect(
      await screen.findByText('schedulingProfile.FairShareOrderingNotice'),
    ).toBeInTheDocument();
  });

  it('pages through the resource groups that use the profile', async () => {
    const user = userEvent.setup();
    const { operations } = renderPage({ search: '?tab=resourceGroups' });

    expect(await screen.findByText('gpu-a100')).toBeInTheDocument();
    expect(screen.getByText('session.Batch')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(operations.at(-1)).toMatchObject({
      name: 'SchedulingProfileResourceGroupsQuery',
      variables: { id: PROFILE_ID, limit: 10, offset: 10 },
    });
  });

  it('drills down from the category list on a narrow screen', async () => {
    breakpoint.md = false;
    const user = userEvent.setup();
    renderPage();

    await screen.findByText('gpu-share');
    expect(value('scheduler')).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: 'schedulingProfile.OrderingAndRetry',
      }),
    );
    expect(value('scheduler')).toBeInTheDocument();
    expect(screen.getByTestId('search')).toHaveTextContent('?tab=ordering');

    await user.click(screen.getByRole('button', { name: 'webui.menu.GoBack' }));
    expect(value('scheduler')).not.toBeInTheDocument();
  });

  it('tells that the profile of the address does not exist', async () => {
    renderPage({ isMissing: true });
    expect(
      await screen.findByText('schedulingProfile.NotFound'),
    ).toBeInTheDocument();
  });

  it('asks no server for an address that is not a UUID', () => {
    const { operations } = renderPage({ profileId: 'default' });
    expect(screen.getByText('schedulingProfile.NotFound')).toBeInTheDocument();
    expect(operations).toHaveLength(0);
  });
});
