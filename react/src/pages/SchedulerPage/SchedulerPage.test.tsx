/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import SchedulerPage from './SchedulerPage';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
  Trans: () => null,
}));
vi.mock('./components/FairShareItems/FairShareStepToolbar', () => ({
  default: () => null,
}));

const emptyConnection = { count: 0, edges: [] };

const setup = () => {
  const environment = createMockEnvironment();
  const open = () =>
    render(
      <RelayEnvironmentProvider environment={environment}>
        <MemoryRouter>
          <NuqsTestingAdapter searchParams="?resourceGroup=gpu">
            <Suspense fallback="loading">
              <SchedulerPage />
            </Suspense>
          </NuqsTestingAdapter>
        </MemoryRouter>
      </RelayEnvironmentProvider>,
    );
  const answer = (root: object) =>
    act(async () => {
      environment.mock.getAllOperations().forEach((operation) => {
        environment.mock.resolve(
          operation,
          MockPayloadGenerator.generate(operation, {
            Query: () => ({ resourceGroups: emptyConnection, ...root }),
          }),
        );
      });
    });
  return { open, answer };
};

describe('SchedulerPage error screen', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reports invalid parameters when the fair shares could not be read either', async () => {
    const { open, answer } = setup();
    open();
    await answer({ allowedDomains: null, domainFairShares: null });
    expect(screen.getByText('fairShare.InvalidParameterTitle')).toBeVisible();
  });
});
