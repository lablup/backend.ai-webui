/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ManageAppsModalTestQuery } from '../__generated__/ManageAppsModalTestQuery.graphql';
import ManageAppsModal from './ManageAppsModal';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

const { mockMessageSuccess, mockMessageError } = vi.hoisted(() => ({
  mockMessageSuccess: vi.fn(),
  mockMessageError: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

vi.mock('../app-shim', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../app-shim')>();
  return {
    ...originalModule,
    App: {
      useApp: () => ({
        message: { success: mockMessageSuccess, error: mockMessageError },
      }),
    },
  };
});

const IMAGE_UUID = '00000000-0000-0000-0000-000000000001';
const SERVICE_PORTS = 'ai.backend.service-ports';

type Labels = Array<{ key: string; value: string | null } | null> | null;

const Host = ({ onRequestClose }: { onRequestClose: () => void }) => {
  'use memo';
  const { image_node } = useLazyLoadQuery<ManageAppsModalTestQuery>(
    graphql`
      query ManageAppsModalTestQuery($id: GlobalIDField!)
      @relay_test_operation {
        image_node(id: $id) {
          ...ManageAppsModal_image
        }
      }
    `,
    { id: 'image' },
  );
  return (
    <ManageAppsModal
      open
      imageFrgmt={image_node ?? null}
      onRequestClose={onRequestClose}
    />
  );
};

const renderModal = (labels: Labels) => {
  const environment = createMockEnvironment();
  const onRequestClose = vi.fn();
  environment.mock.queueOperationResolver(() => ({
    data: {
      image_node: {
        __typename: 'ImageNode',
        id: btoa(`ImageNode:${IMAGE_UUID}`),
        labels,
      },
    },
  }));
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Host onRequestClose={onRequestClose} />
    </RelayEnvironmentProvider>,
  );
  return { environment, onRequestClose, user: userEvent.setup() };
};

type User = ReturnType<typeof userEvent.setup>;

const addApp = async (user: User, row: number) => {
  await user.click(screen.getByRole('button', { name: 'environment.AddApp' }));
  const textbox = (name: string) =>
    screen.findByRole('textbox', { name: `environment.${name} ${row}` });
  await user.type(await textbox('AppName'), 'jupyter');
  await user.type(await textbox('Protocol'), 'http');
  await user.type(await textbox('Port'), '8888');
};

const save = (user: User) =>
  user.click(screen.getByRole('button', { name: 'OK' }));

describe('ManageAppsModal', () => {
  beforeEach(() => {
    mockMessageSuccess.mockClear();
    mockMessageError.mockClear();
  });

  it.each<[string, Labels, Record<string, string>]>([
    [
      'has no service-ports label',
      [{ key: 'maintainer', value: 'someone' }],
      { maintainer: 'someone', [SERVICE_PORTS]: 'jupyter:http:8888' },
    ],
    ['has no labels', [], { [SERVICE_PORTS]: 'jupyter:http:8888' }],
    ['has null labels', null, { [SERVICE_PORTS]: 'jupyter:http:8888' }],
    [
      'has a null label entry',
      [null, { key: 'maintainer', value: 'someone' }],
      { maintainer: 'someone', [SERVICE_PORTS]: 'jupyter:http:8888' },
    ],
  ])(
    'writes an added app when the image %s',
    async (_name, labels, expected) => {
      const { environment, onRequestClose, user } = renderModal(labels);
      await addApp(user, 1);
      await save(user);

      await waitFor(() =>
        expect(environment.mock.getAllOperations()).toHaveLength(1),
      );
      const operation = environment.mock.getMostRecentOperation();
      expect(operation.request.variables).toEqual({
        id: IMAGE_UUID,
        input: { labels: expected },
      });

      act(() =>
        environment.mock.resolve(operation, {
          data: { updateImage: { item: { id: 'image' } } },
        }),
      );
      await waitFor(() => expect(onRequestClose).toHaveBeenCalledWith(true));
      expect(mockMessageSuccess).toHaveBeenCalledTimes(1);
    },
  );

  it('rewrites only the service-ports label and keeps the others', async () => {
    const { environment, user } = renderModal([
      { key: 'maintainer', value: 'someone' },
      { key: SERVICE_PORTS, value: 'ttyd:http:7000' },
      { key: 'com.example.service-ports-note', value: 'keep me' },
    ]);
    await addApp(user, 2);
    await save(user);

    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    expect(
      environment.mock.getMostRecentOperation().request.variables.input,
    ).toEqual({
      labels: {
        maintainer: 'someone',
        [SERVICE_PORTS]: 'ttyd:http:7000,jupyter:http:8888',
        'com.example.service-ports-note': 'keep me',
      },
    });
  });

  it('does not add an empty label when no app was entered', async () => {
    const { environment, user } = renderModal([
      { key: 'maintainer', value: 'someone' },
    ]);
    await save(user);
    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    expect(
      environment.mock.getMostRecentOperation().request.variables.input,
    ).toEqual({ labels: { maintainer: 'someone' } });
  });

  it('shows inline errors, and no toast, when a field is invalid', async () => {
    const { environment, user } = renderModal([]);
    await user.click(
      screen.getByRole('button', { name: 'environment.AddApp' }),
    );
    await save(user);
    expect(
      await screen.findByText('environment.AppNameMustNotBeEmpty'),
    ).toBeInTheDocument();
    expect(environment.mock.getAllOperations()).toHaveLength(0);
    expect(mockMessageError).not.toHaveBeenCalled();
  });

  it('shows the error and stays open when the request fails', async () => {
    const { environment, onRequestClose, user } = renderModal([]);
    await addApp(user, 1);
    await save(user);
    await waitFor(() =>
      expect(environment.mock.getAllOperations()).toHaveLength(1),
    );
    act(() => environment.mock.rejectMostRecentOperation(new Error('denied')));
    await waitFor(() =>
      expect(mockMessageError).toHaveBeenCalledWith('denied'),
    );
    expect(mockMessageSuccess).not.toHaveBeenCalled();
    expect(onRequestClose).not.toHaveBeenCalled();
  });

  it('shows an error thrown while the save is prepared', async () => {
    const { environment, user } = renderModal([]);
    await addApp(user, 1);
    vi.spyOn(environment, 'executeMutation').mockImplementation(() => {
      throw new Error('could not start');
    });
    await save(user);
    await waitFor(() =>
      expect(mockMessageError).toHaveBeenCalledWith('could not start'),
    );
  });
});
