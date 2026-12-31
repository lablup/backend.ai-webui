/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../../__test__/matchMedia.mock.js';
import '../../../../../__test__/resizeObserver.mock.js';
import DomainFairShareStep from './DomainFairShareStep';
import ProjectFairShareStep from './ProjectFairShareStep';
import '@testing-library/jest-dom';
import { act, render, screen, within } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { type ReactElement, Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('./FairShareStepToolbar', () => ({ default: () => null }));

type Allowed = { items: Array<string> } | null;
interface Access {
  domains: Allowed;
  projects?: Allowed;
}

const connection = (nodes: Array<object>) => ({
  count: nodes.length,
  edges: nodes.map((node) => ({ node })),
});
const row = (name: string) => ({
  id: `fair-share-${name}`,
  resourceGroupName: 'gpu',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  calculationSnapshot: {
    fairShareFactor: 1,
    averageDailyDecayedUsage: { entries: [] },
  },
});

const domainStep = <DomainFairShareStep resourceGroupName="gpu" />;
const projectStep = (
  <ProjectFairShareStep resourceGroupName="gpu" domainName="default" />
);

const setup = () => {
  const environment = createMockEnvironment();
  const requested: Array<string> = [];

  const show = async (step: ReactElement, access: Access) => {
    const view = render(
      <RelayEnvironmentProvider environment={environment}>
        <MemoryRouter>
          <NuqsTestingAdapter>
            <Suspense fallback="loading">{step}</Suspense>
          </NuqsTestingAdapter>
        </MemoryRouter>
      </RelayEnvironmentProvider>,
    );
    await act(async () => {
      environment.mock.getAllOperations().forEach((operation) => {
        requested.push(operation.request.node.params.name);
        environment.mock.resolve(
          operation,
          MockPayloadGenerator.generate(operation, {
            Query: () => ({
              resourceGroups: connection([]),
              allowedDomains: access.domains,
              allowedProjects: access.projects,
              domainFairShares: connection(
                ['alpha', 'beta'].map((name) => ({
                  ...row(name),
                  domainName: name,
                  domain: { basicInfo: { name } },
                })),
              ),
              projectFairShares: connection(
                ['alpha', 'beta'].map((name) => ({
                  ...row(name),
                  projectId: `id-${name}`,
                  domainName: 'default',
                  project: { basicInfo: { name } },
                })),
              ),
            }),
          }),
        );
      });
    });
    return view;
  };
  return { show, requested };
};

const hasWarning = (name: string) => {
  const tableRow = screen.getByText(name).closest('tr');
  if (!tableRow) throw new Error(`no row for ${name}`);
  return (
    within(tableRow).queryAllByText(
      (_content, element) =>
        !!element?.classList.contains('uic-name-action-cell__icon') &&
        !!element.querySelector('svg'),
    ).length > 0
  );
};

describe('resource group access warning of the fair share tables', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('marks the domains that are not allowed, with one request', async () => {
    const { show, requested } = setup();
    await show(domainStep, { domains: { items: ['alpha'] } });
    expect(hasWarning('alpha')).toBe(false);
    expect(hasWarning('beta')).toBe(true);
    expect(requested).toEqual(['DomainFairShareStepQuery']);
  });

  it('marks the projects that are not allowed, with one request', async () => {
    const { show, requested } = setup();
    await show(projectStep, {
      domains: { items: ['other'] },
      projects: { items: ['id-alpha'] },
    });
    expect(hasWarning('alpha')).toBe(false);
    expect(hasWarning('beta')).toBe(true);
    expect(requested).toEqual(['ProjectFairShareStepQuery']);
  });

  it('marks no project when its domain is allowed', async () => {
    const { show } = setup();
    await show(projectStep, {
      domains: { items: ['default'] },
      projects: { items: [] },
    });
    expect(hasWarning('alpha')).toBe(false);
    expect(hasWarning('beta')).toBe(false);
  });

  it.each([
    ['domains of the domain step', domainStep, { domains: null }],
    [
      'domains of the project step',
      projectStep,
      { domains: null, projects: { items: [] } },
    ],
    [
      'projects of the project step',
      projectStep,
      { domains: { items: [] }, projects: null },
    ],
  ])(
    'shows the error of the boundary when the allowed %s could not be read',
    async (_name, step, access) => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      const { show } = setup();
      await show(
        <ErrorBoundary fallback="load failed">{step}</ErrorBoundary>,
        access,
      );
      expect(screen.getByText('load failed')).toBeInTheDocument();
      expect(screen.queryByText('alpha')).not.toBeInTheDocument();
    },
  );

  it('follows a changed access when the table is opened again', async () => {
    const { show } = setup();
    const access = { domains: { items: [] } };
    const view = await show(projectStep, {
      ...access,
      projects: { items: ['id-alpha'] },
    });
    expect(hasWarning('beta')).toBe(true);
    view.unmount();
    await show(projectStep, {
      ...access,
      projects: { items: ['id-alpha', 'id-beta'] },
    });
    expect(hasWarning('beta')).toBe(false);
  });
});
