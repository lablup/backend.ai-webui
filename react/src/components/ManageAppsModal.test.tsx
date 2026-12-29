/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import type { ManageAppsModalTestQuery } from '../__generated__/ManageAppsModalTestQuery.graphql';
import ManageAppsModal from './ManageAppsModal';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

const Harness = () => {
  const { image } = useLazyLoadQuery<ManageAppsModalTestQuery>(
    graphql`
      query ManageAppsModalTestQuery @relay_test_operation {
        image(id: "00000000-0000-4000-8000-000000000001") {
          ...ManageAppsModal_image
        }
      }
    `,
    {},
  );
  return (
    <ManageAppsModal open imageFrgmt={image ?? null} onRequestClose={vi.fn()} />
  );
};

const renderModal = async (storedPort: number) => {
  const environment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation) =>
    MockPayloadGenerator.generate(operation, {
      Image: () => ({
        labels: [
          {
            key: 'ai.backend.service-ports',
            value: `jupyter:http:${storedPort}`,
          },
        ],
        labelOverrides: [],
      }),
    }),
  );
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Harness />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  const portInput = await screen.findByRole('textbox', {
    name: 'environment.Port 1',
  });
  return { environment, portInput };
};

const save = () => userEvent.click(screen.getByRole('button', { name: 'OK' }));

describe('ManageAppsModal port range', () => {
  it.each(['1024', '65535'])('rejects port %s', async (port) => {
    const { environment, portInput } = await renderModal(8080);

    await userEvent.clear(portInput);
    await userEvent.type(portInput, port);
    await save();

    expect(
      await screen.findByText('environment.PortMustBeInRange'),
    ).toBeInTheDocument();
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });

  it.each(['1025', '65534'])('saves port %s', async (port) => {
    const { environment, portInput } = await renderModal(8080);

    await userEvent.clear(portInput);
    await userEvent.type(portInput, port);
    await save();

    await vi.waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    expect(
      environment.mock.getMostRecentOperation().request.variables.input,
    ).toEqual({
      labelOverrides: [
        { key: 'ai.backend.service-ports', value: `jupyter:http:${port}` },
      ],
    });
  });

  it('does not save a stored port out of range', async () => {
    const { environment } = await renderModal(80);

    await save();

    expect(
      await screen.findByText('environment.PortMustBeInRange'),
    ).toBeInTheDocument();
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });
});
