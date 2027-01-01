/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/** The resource group the launcher opens with, through the page itself. */
import {
  type FakeResourceGroup,
  fakeResourceGroupResolvers,
} from '../../../__test__/fakeResourceGroups';
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import SessionLauncherPage from './SessionLauncherPage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import * as _ from 'lodash-es';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  Trans: ({ i18nKey }: { i18nKey: string }) => i18nKey,
}));

// The merged list of the header holds the project-only group.
vi.mock('../../hooks/useCurrentProject', () => ({
  useCurrentProjectValue: () => ({ id: 'project-id', name: 'project-name' }),
  useCurrentResourceGroup: () => ({ id: 'x', name: 'a-project-only' }),
  useCurrentResourceGroupState: () => ['a-project-only', vi.fn()],
  useResourceGroupsForCurrentProject: () => ({ nonSftpResourceGroups: [] }),
}));
vi.mock('../../hooks/useWebUIConfig', () => ({
  useEffectiveLoginConfig: () => ({
    hideAgents: true,
    allowCustomResourceAllocation: true,
  }),
}));
vi.mock('../../hooks/hooksUsingRelay', () => ({
  useCurrentResourcePolicyLazyLoadQuery: () => [
    {
      resourcePolicy: {
        maxContainersPerSession: 4,
        maxConcurrentSessions: 10,
      },
    },
    vi.fn(),
  ],
}));
vi.mock('../../hooks/backendai', async (importOriginal) => {
  const slots = {
    cpu: { human_readable_name: 'CPU', display_unit: 'Core' },
    mem: { human_readable_name: 'Memory', display_unit: 'GiB' },
  };
  return {
    ...(await importOriginal<typeof import('../../hooks/backendai')>()),
    useResourceSlots: () => [{ cpu: 'count', mem: 'bytes' }, vi.fn()],
    useResourceSlotsDetails: () => ({
      isLoading: false,
      resourceSlotsInRG: slots,
      mergedResourceSlots: slots,
      deviceMetaData: undefined,
      refresh: vi.fn(),
    }),
  };
});
vi.mock('../../hooks/useBAINotification', () => ({
  useSetBAINotification: () => ({ upsertNotification: vi.fn() }),
}));
vi.mock('../../hooks/useDefaultImagesWithFallback', () => ({
  useResolveImageReference: () => vi.fn(),
}));
vi.mock('../../hooks/useRecentSessionHistory', () => ({
  useRecentSessionHistory: () => [[], { push: vi.fn() }],
}));
vi.mock('../../hooks/useShowSessionCreationError', () => ({
  useShowSessionCreationError: () => vi.fn(),
}));
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useWebUINavigate: () => vi.fn(),
}));

// The parts of the page that say nothing about the resource group.
vi.mock('../../components/MainLayout/MainLayout', async () => {
  const { atom } = await import('jotai');
  return { mainContentDivRefState: atom({ current: null }) };
});
vi.mock('../../components/EnvVarFormList', () => ({
  default: () => null,
  sanitizeSensitiveEnv: (envvars: unknown) => envvars,
}));
vi.mock('../../components/ImageEnvironmentSelectFormItems', () => ({
  default: () => null,
}));
vi.mock('../../components/PortSelectFormItem', () => ({ default: () => null }));
vi.mock('../../components/ResourceNumbersOfSession', () => ({
  ResourceNumbersOfSession: () => null,
}));
vi.mock('../../components/SessionTemplateModal', () => ({
  default: () => null,
}));
vi.mock('./components/LaunchMultipleSessionsModal', () => ({
  default: () => null,
}));
vi.mock('./components/SessionLauncherAgentPrefillNotice', () => ({
  default: () => null,
}));
vi.mock('./components/SessionLauncherErrorTourProps', () => ({
  default: () => null,
}));
vi.mock('./components/SessionLauncherFormIncompatibleValueChecker', () => ({
  default: () => null,
}));
vi.mock('./components/SessionLauncherStorageStep', () => ({
  default: () => null,
}));
vi.mock('./components/SessionLauncherWebMCPTool', () => ({
  default: () => null,
}));
vi.mock('./components/SessionNameFormItem', () => ({ default: () => null }));

const FIRST: FakeResourceGroup[] = [
  { name: 'a-project-only', usable: false },
  { name: 'b-first', usable: true },
  { name: 'c-second', usable: true },
];
const WITH_DEFAULT: FakeResourceGroup[] = [
  ...FIRST,
  { name: 'z-default', isDefault: true, usable: true },
];

const openLauncher = (groups: FakeResourceGroup[], search = '') => {
  const environment = createMockEnvironment();
  _.times(40, () =>
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        ...fakeResourceGroupResolvers(groups),
        ResourcePresetAvailabilitiesPayload: () => ({ presets: [] }),
        EffectiveResourceLimits: () => ({
          assignable: [],
          breakdown: {
            user: { limits: [], used: [], assignable: [] },
            project: null,
            domain: { limits: [], used: [], assignable: [] },
            resourceGroup: null,
          },
        }),
      }),
    ),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <QueryClientProvider
        client={
          new QueryClient({ defaultOptions: { queries: { retry: false } } })
        }
      >
        <MemoryRouter initialEntries={[`/session/start${search}`]}>
          <NuqsTestingAdapter searchParams={search}>
            <Suspense fallback={null}>
              <SessionLauncherPage />
            </Suspense>
          </NuqsTestingAdapter>
        </MemoryRouter>
      </QueryClientProvider>
    </RelayEnvironmentProvider>,
  );
};

const expectSelected = async (name: string) => {
  await waitFor(
    () =>
      expect(
        screen.getByRole('combobox', {
          name: /session.ResourceGroup/,
          hidden: true,
        }),
      ).toHaveTextContent(name),
    { timeout: 10_000 },
  );
};

const urlWithGroup = (resourceGroup: string) =>
  `?formValues=${encodeURIComponent(JSON.stringify({ resourceGroup }))}`;

describe('SessionLauncherPage resource group', () => {
  it('opens with the default usable resource group', async () => {
    openLauncher(WITH_DEFAULT);
    await expectSelected('z-default');
  });

  it('opens with the first usable resource group by name without a default', async () => {
    openLauncher(FIRST);
    await expectSelected('b-first');
  });

  it('keeps a usable resource group of the URL', async () => {
    openLauncher(WITH_DEFAULT, urlWithGroup('c-second'));
    await expectSelected('c-second');
  });

  it('replaces an unusable resource group of the URL with the default one', async () => {
    openLauncher(WITH_DEFAULT, urlWithGroup('a-project-only'));
    await expectSelected('z-default');
  });
});
