/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import ModelStoreListPageV2 from './ModelStoreListPageV2';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { type ReactNode, Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import type { GraphQLSingularResponse } from 'relay-runtime';
import { createMockEnvironment } from 'relay-test-utils';

const USER_ID = 'dfa9da54-4b28-432f-be29-c0d680c7a412';

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useSuspendedBackendaiClient: () => ({ user_uuid: USER_ID }),
}));

// Reads an atom as the real hook does: jotai renders its reader once more after
// the mount, which the test of the second visit needs.
vi.mock('../../hooks/useCurrentProject', async (importOriginal) => {
  const { atom, useAtomValue } = await import('jotai');
  const statusAtom = atom({ isMissing: false });
  return {
    ...(await importOriginal<typeof import('../../hooks/useCurrentProject')>()),
    useResourceGroupStatusForCurrentProject: () => useAtomValue(statusAtom),
  };
});

vi.mock('../../components/ModelCardDrawer', () => ({ default: () => null }));

const modelCard = {
  __typename: 'ModelCardV2',
  id: btoa('ModelCardV2:8a9f4c0e-4a52-4b52-8a52-0f1f4d6d1a11'),
  entityId: '8a9f4c0e-4a52-4b52-8a52-0f1f4d6d1a11',
  name: 'gemma',
  metadata: { title: 'Gemma', task: null, author: null },
  createdAt: null,
  updatedAt: null,
  availablePresets: { count: 1 },
};

const projectWith = (modelCards: unknown) => ({
  scopedProjectsV2: {
    edges: [
      {
        node: {
          id: btoa('ProjectV2:8e32dd28-d319-4e3b-8851-ea37837699a5'),
          modelCards,
        },
      },
    ],
  },
});

const renderPage = (searchParams = '') => {
  const environment = createMockEnvironment();
  const appWith = (page: ReactNode) => (
    <NuqsTestingAdapter searchParams={searchParams}>
      <MemoryRouter>
        <RelayEnvironmentProvider environment={environment}>
          <Suspense fallback="loading">{page}</Suspense>
        </RelayEnvironmentProvider>
      </MemoryRouter>
    </NuqsTestingAdapter>
  );
  const { rerender } = render(appWith(<ModelStoreListPageV2 />));
  const leave = () => rerender(appWith(null));
  const reopen = () => rerender(appWith(<ModelStoreListPageV2 />));
  const answer = (payload: unknown) =>
    act(async () => {
      environment.mock.resolveMostRecentOperation(
        payload as GraphQLSingularResponse,
      );
    });
  return { environment, answer, leave, reopen };
};

describe('ModelStoreListPageV2', () => {
  it('shows the public cards of the caller’s model store after one request', async () => {
    const { environment, answer } = renderPage(
      '?filter={"name":{"iContains":"gem"}}',
    );

    const operations = environment.mock.getAllOperations();
    expect(operations).toHaveLength(1);
    expect(operations[0].request.variables).toEqual({
      userId: USER_ID,
      filter: {
        AND: [
          { accessLevel: { equals: 'public' } },
          { name: { iContains: 'gem' } },
        ],
      },
      orderBy: [{ field: 'CREATED_AT', direction: 'DESC' }],
      limit: 10,
      offset: 0,
    });

    await answer({
      data: projectWith({ count: 1, edges: [{ node: modelCard }] }),
    });

    expect(document.body).toHaveTextContent('Gemma');
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });

  it('says that the project is missing when the caller has no model store', async () => {
    const { answer } = renderPage();
    await answer({ data: { scopedProjectsV2: { edges: [] } } });

    expect(screen.getByText('modelStore.ProjectNotFound')).toBeVisible();
  });

  it('shows the last cards and requests them again when it is opened again', async () => {
    const { environment, answer, leave, reopen } = renderPage();
    await answer({
      data: projectWith({ count: 1, edges: [{ node: modelCard }] }),
    });

    leave();
    reopen();

    expect(document.body).toHaveTextContent('Gemma');
    expect(environment.mock.getAllOperations()).toHaveLength(1);
  });

  it('says that the project is missing when its lookup fails', async () => {
    const { answer } = renderPage();
    await answer({
      data: { scopedProjectsV2: null },
      errors: [{ message: 'lookup failed', path: ['scopedProjectsV2'] }],
    });

    expect(screen.getByText('modelStore.ProjectNotFound')).toBeVisible();
  });

  it('does not report a missing project when only the cards fail', async () => {
    const { answer } = renderPage();
    await answer({
      data: projectWith(null),
      errors: [
        {
          message: 'cards failed',
          path: ['scopedProjectsV2', 'edges', 0, 'node', 'modelCards'],
        },
      ],
    });

    // By role: the empty state also announces its title in a live region.
    expect(
      screen.getByRole('heading', { name: 'modelStore.NoModelsFound' }),
    ).toBeVisible();
    expect(
      screen.queryByText('modelStore.ProjectNotFound'),
    ).not.toBeInTheDocument();
  });
});
