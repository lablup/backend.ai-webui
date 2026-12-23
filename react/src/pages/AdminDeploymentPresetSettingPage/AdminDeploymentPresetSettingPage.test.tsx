/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import AdminDeploymentPresetSettingPage from './AdminDeploymentPresetSettingPage';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

const VARIANT_ID = '9f6ef04f-2f8a-4ca8-a1b3-95911f407f92';
const UNKNOWN_ID = '00000000-0000-0000-0000-000000000000';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../app-shim', () => ({
  App: { useApp: () => ({ message: {} }) },
}));
vi.mock('../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks')>()),
  useWebUINavigate: () => vi.fn(),
}));
vi.mock('./components/AdminDeploymentPresetSettingPageContent', () => ({
  default: ({
    defaultRuntimeVariantId,
  }: {
    defaultRuntimeVariantId?: string;
  }) => <div>selected: {defaultRuntimeVariantId ?? 'none'}</div>,
}));

const renderPage = (searchParams: string) => {
  const environment = createMockEnvironment();
  const requestedIds: Array<string> = [];
  for (let i = 0; i < 10; i++) {
    environment.mock.queueOperationResolver((operation) => {
      const id = operation.request.variables.filter?.entityId?.equals;
      if (id) requestedIds.push(id);
      return MockPayloadGenerator.generate(operation, {
        Query: () => ({
          adminRuntimeVariants: {
            items: id === VARIANT_ID ? [{ entityId: VARIANT_ID }] : [],
          },
        }),
      });
    });
  }
  render(
    <RelayEnvironmentProvider environment={environment}>
      <NuqsTestingAdapter searchParams={searchParams}>
        <MemoryRouter>
          <Suspense fallback={null}>
            <AdminDeploymentPresetSettingPage />
          </Suspense>
        </MemoryRouter>
      </NuqsTestingAdapter>
    </RelayEnvironmentProvider>,
  );
  return requestedIds;
};

describe('AdminDeploymentPresetSettingPage ?runtimeVariantId=', () => {
  it('selects the runtime variant of the id', async () => {
    renderPage(`?runtimeVariantId=${VARIANT_ID}`);

    expect(
      await screen.findByText(`selected: ${VARIANT_ID}`),
    ).toBeInTheDocument();
  });

  it('ignores an id of no variant', async () => {
    const requestedIds = renderPage(`?runtimeVariantId=${UNKNOWN_ID}`);

    expect(await screen.findByText('selected: none')).toBeInTheDocument();
    expect(requestedIds).toEqual([UNKNOWN_ID]);
  });

  it('ignores a value that is not an id without asking the server', async () => {
    const requestedIds = renderPage('?runtimeVariantId=vllm');

    expect(await screen.findByText('selected: none')).toBeInTheDocument();
    expect(requestedIds).toEqual([]);
  });
});
