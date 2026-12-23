/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../../__test__/matchMedia.mock.js';
import '../../../../../__test__/resizeObserver.mock.js';
import type { ResourceGroupFairShareTableTestQuery } from '../../../../__generated__/ResourceGroupFairShareTableTestQuery.graphql';
import ResourceGroupFairShareTable from './ResourceGroupFairShareTable';
import ResourceGroupSchedulerTypeAlert from './ResourceGroupSchedulerTypeAlert';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en' },
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

// The slot list is read over REST.
vi.mock('../../../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../../hooks/backendai')>()),
  useResourceSlotsDetails: () => ({ mergedResourceSlots: {} }),
}));

const PROFILE_ID = '00000000-0000-0000-0000-0000000000a1';

const Host = () => {
  const data = useLazyLoadQuery<ResourceGroupFairShareTableTestQuery>(
    graphql`
      query ResourceGroupFairShareTableTestQuery($id: UUID!) {
        resourceGroup(id: $id) {
          ...ResourceGroupFairShareTableFragment
          ...ResourceGroupSchedulerTypeAlertFragment
        }
      }
    `,
    { id: '00000000-0000-0000-0000-000000000001' },
  );
  return data.resourceGroup ? (
    <>
      <ResourceGroupSchedulerTypeAlert
        resourceGroupFrgmt={data.resourceGroup}
      />
      <ResourceGroupFairShareTable
        resourceGroupNodeFragment={[data.resourceGroup]}
      />
    </>
  ) : null;
};

const LocationProbe = () => {
  const { pathname, search } = useLocation();
  return <div data-testid="location">{`${pathname}${search}`}</div>;
};

const renderTable = (hasProfile = true) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      ResourceGroup: () => ({
        name: 'rg-a',
        resourceInfo: { capacity: [], used: [] },
        ...(hasProfile ? {} : { schedulingProfile: null }),
      }),
      SchedulingProfile: () => ({
        entityId: PROFILE_ID,
        scheduler: 'fifo',
      }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <MemoryRouter>
        <Suspense fallback={null}>
          <Host />
        </Suspense>
        <LocationProbe />
      </MemoryRouter>
    </RelayEnvironmentProvider>,
  );
};

describe('Fair Share resource group step', () => {
  it('opens the Fair Share values of the profile from the settings action', async () => {
    const user = userEvent.setup();
    renderTable();

    await user.click(await screen.findByTestId('bai-name-action-settings'));
    expect(screen.getByTestId('location')).toHaveTextContent(
      `/admin/scheduler/profiles/${PROFILE_ID}?tab=fairShare`,
    );
    expect(screen.queryByRole('dialog')).toBe(null);
  });

  it('keeps the settings action off without a profile', async () => {
    const user = userEvent.setup();
    renderTable(false);

    const action = await screen.findByTestId('bai-name-action-settings');
    expect(action).toHaveAttribute('aria-disabled', 'true');
    await user.click(action);
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/);
  });

  it('links the unused-scheduler notice to the profile that sets it', async () => {
    const user = userEvent.setup();
    renderTable();

    await user.click(
      await screen.findByRole('link', {
        name: 'schedulingProfile.ViewProfile',
      }),
    );
    expect(screen.getByTestId('location')).toHaveTextContent(
      `/admin/scheduler/profiles/${PROFILE_ID}?tab=ordering`,
    );
  });
});
