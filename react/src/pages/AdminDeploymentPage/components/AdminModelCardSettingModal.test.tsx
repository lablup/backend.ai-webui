/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { message } from '../../../app-shim';
import AdminModelCardSettingModal from './AdminModelCardSettingModal';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * The model-storage folder picker is project-scoped and emits the folder's
 * UUID, which goes to `CreateModelCardInput.vfolderId` unchanged.
 */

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

const MODEL_STORE_PROJECT = {
  id: 'project-0000-1111-2222-333333333333',
  name: 'model-store',
};
const PICKED_VFOLDER_UUID = '11111111-1111-2222-3333-444444444444';
const CREATED_VFOLDER_UUID = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';

// The folder picker fetches its own data; stub it and surface its project
// scope and current value for assertions.
vi.mock('backend.ai-ui', async (importOriginal) => {
  const React = await import('react');
  const originalModule = await importOriginal<typeof import('backend.ai-ui')>();
  return {
    ...originalModule,
    BAIProjectVfolderSelect: (props: any) =>
      React.createElement(
        'button',
        {
          'data-testid': 'mock-vfolder-select',
          type: 'button',
          'data-project-id': props.projectId,
          'data-value': props.value ?? '',
          onClick: () => props.onChange?.(PICKED_VFOLDER_UUID),
        },
        'select-vfolder',
      ),
  };
});

vi.mock('../../../components/FolderCreateModal', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement(
        'button',
        {
          'data-testid': 'mock-folder-created',
          type: 'button',
          'data-project-id': props.project?.id ?? '',
          'data-show-project-select': String(!!props.showProjectSelect),
          'data-project-select-tooltip': props.projectSelectTooltip ?? '',
          onClick: () =>
            props.onRequestClose?.({
              entityId: CREATED_VFOLDER_UUID,
            }),
        },
        'create-folder',
      ),
  };
});

const renderModal = () => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <AdminModelCardSettingModal
        open
        modelStoreProject={MODEL_STORE_PROJECT}
      />
    </RelayEnvironmentProvider>,
  );
  return { environment };
};

describe('AdminModelCardSettingModal model-storage folder picker', () => {
  it('locks in-modal folder creation to the model-store project with a reason', async () => {
    renderModal();

    const folderCreate = await screen.findByTestId('mock-folder-created');
    expect(folderCreate).toHaveAttribute(
      'data-project-id',
      MODEL_STORE_PROJECT.id,
    );
    expect(folderCreate).toHaveAttribute('data-show-project-select', 'true');
    expect(folderCreate).toHaveAttribute(
      'data-project-select-tooltip',
      'data.folders.TargetProjectFixedToModelStore',
    );
  });

  it('scopes the folder picker to the model-store project', async () => {
    renderModal();

    expect(await screen.findByTestId('mock-vfolder-select')).toHaveAttribute(
      'data-project-id',
      MODEL_STORE_PROJECT.id,
    );
  });

  it('sends the picked folder UUID to the create mutation', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal();

    await user.type(
      screen.getAllByRole('textbox')[0] as HTMLElement,
      'my-model-card',
    );
    await user.click(await screen.findByTestId('mock-vfolder-select'));
    await user.click(screen.getByRole('button', { name: 'button.Create' }));

    await waitFor(() => {
      expect(
        environment.mock.getMostRecentOperation().request.node.params.name,
      ).toBe('AdminModelCardSettingModalCreateMutation');
    });
    const { input } =
      environment.mock.getMostRecentOperation().request.variables;
    expect(input.vfolderId).toBe(PICKED_VFOLDER_UUID);
    expect(input.projectId).toBe(MODEL_STORE_PROJECT.id);
    // The backend derives the domain from the model-store project.
    expect(input).not.toHaveProperty('domainName');
  });

  it('fills the picker with the entityId of a just-created folder', async () => {
    const user = userEvent.setup();
    renderModal();

    await user.click(await screen.findByTestId('mock-folder-created'));

    await waitFor(() => {
      expect(screen.getByTestId('mock-vfolder-select')).toHaveAttribute(
        'data-value',
        CREATED_VFOLDER_UUID,
      );
    });
  });
});

const failures = [
  {
    kind: 'a Relay error with the server reason',
    error: Object.assign(
      new Error('No data returned for operation, got error(s): refused'),
      { source: { errors: [{ message: 'server refused it' }] } },
    ),
    shown: 'server refused it',
  },
  {
    kind: 'a network error',
    error: new Error('Failed to fetch'),
    shown: 'Failed to fetch',
  },
];

describe('AdminModelCardSettingModal failed save', () => {
  it.each(failures)('shows $kind', async ({ error, shown }) => {
    const user = userEvent.setup();
    const showError = vi.spyOn(message, 'error');
    const { environment } = renderModal();

    await user.type(
      screen.getAllByRole('textbox')[0] as HTMLElement,
      'my-model-card',
    );
    await user.click(await screen.findByTestId('mock-vfolder-select'));
    await user.click(screen.getByRole('button', { name: 'button.Create' }));
    await waitFor(() =>
      expect(environment.mock.getAllOperations()).not.toHaveLength(0),
    );
    act(() =>
      environment.mock.reject(environment.mock.getMostRecentOperation(), error),
    );

    expect(showError).toHaveBeenCalledWith(shown);
  });
});
