/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import ResourceGroupDefaultSessionOptionsPanel from './ResourceGroupDefaultSessionOptionsPanel';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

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

describe('ResourceGroupDefaultSessionOptionsPanel', () => {
  it('shows the shared memory in its stored size', async () => {
    const environment = createMockEnvironment();
    environment.mock.queueOperationResolver((operation) =>
      MockPayloadGenerator.generate(operation, {
        ResourceGroup: () => ({ schedulingProfile: null }),
        SessionProfileKernel: () => ({
          sharedMemory: 100000000,
          resources: [{ slotName: 'mem', quantity: '1077000000' }],
          startupCommand: null,
          bootstrapScript: null,
          batchTimeoutSeconds: null,
          image: null,
        }),
      }),
    );
    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback={null}>
          <ResourceGroupDefaultSessionOptionsPanel
            resourceGroupId="00000000-0000-0000-0000-000000000001"
            fetchKey="0"
          />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    expect(await screen.findByText(/SHM:/)).toHaveTextContent(
      '(SHM: 97656.25KiB)',
    );
  });
});
