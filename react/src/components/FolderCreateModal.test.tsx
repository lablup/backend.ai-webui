/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import storageVolumeQuery from '../__generated__/FolderCreateModalStorageVolumeQuery.graphql';
import FolderCreateModal from './FolderCreateModal';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RelayEnvironmentProvider } from 'react-relay';
import { createOperationDescriptor, getRequest } from 'relay-runtime';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * Contract tests for the explicit project prop contract (ADR-0001, FR-3408).
 *
 * These tests exercise external behavior only: props in, rendered output and
 * mutation variables out. They intentionally do not assert which hooks the
 * component calls internally.
 */

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      language: 'en',
      changeLanguage: () => new Promise(() => {}),
    },
    ready: true,
  }),
  initReactI18next: {
    type: '3rdParty',
    init: () => {},
  },
}));

// Super-admins skip the per-project permission query, so the mutation is the
// only operation in most tests; the permission test turns this off.
const clientState = vi.hoisted(() => ({
  isSuperadmin: true,
  skipSharedConfirm: true,
}));

vi.mock('../hooks/useAppConfig', () => ({
  useMyAppConfig: () => [
    clientState.skipSharedConfirm,
    () => Promise.resolve(),
    () => Promise.resolve(),
    'loaded',
  ],
}));

vi.mock('../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../hooks')>();
  return {
    ...originalModule,
    useSuspendedBackendaiClient: () => ({
      is_superadmin: clientState.isSuperadmin,
      user_uuid: 'current-user-uuid',
      _config: {
        domainName: 'default',
      },
      vfolder: {
        list_allowed_types: () => Promise.resolve(['user', 'group']),
      },
    }),
  };
});

vi.mock('../hooks/useAccessibleProjects', () => ({
  useAccessibleProjects: () => ({
    personalProject: { id: 'personal-project-id', name: 'me' },
  }),
}));

vi.mock('../hooks/reactQueryAlias', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/reactQueryAlias')>();
  return {
    ...originalModule,
    useTanQuery: () => ({
      data: ['user', 'group'],
      isFetching: false,
    }),
  };
});

const upsertNotification = vi.hoisted(() => vi.fn());

vi.mock('../hooks/useBAINotification', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/useBAINotification')>();
  return {
    ...originalModule,
    useSetBAINotification: () => ({ upsertNotification }),
  };
});

vi.mock('../hooks/useCurrentUserProjectRoles', async (importOriginal) => {
  const originalModule =
    await importOriginal<
      typeof import('../hooks/useCurrentUserProjectRoles')
    >();
  return {
    ...originalModule,
    useEffectiveAdminRole: () => 'superadmin',
  };
});

// The in-modal project selector is mocked to a button that reports a fixed
// choice through the same `onSelectProject` surface the real component uses.
// The contract under test is FolderCreateModal's (selector rendered or not,
// chosen project reaching the mutation) — not the selector's internals.
vi.mock('./ProjectSelectForAdminPage', async () => {
  const React = await import('react');
  return {
    default: (props: any) =>
      React.createElement(
        'button',
        {
          'data-testid': 'mock-project-select',
          type: 'button',
          onClick: () =>
            props.onSelectProject?.({
              label: 'chosen-project-name',
              value: 'chosen-project-id',
              projectId: 'chosen-project-id',
              projectName: 'chosen-project-name',
              projectResourcePolicy: null,
            }),
        },
        'select-project',
      ),
  };
});

// The auto-mount permission check and the storage volume list run on mount
// and are not under test here.
const MOUNT_QUERIES = [
  'FolderCreateModalAutoMountPermissionQuery',
  'FolderCreateModalStorageVolumeQuery',
];
const folderOperations = (environment: RelayMockEnvironment) =>
  environment.mock
    .getAllOperations()
    .filter(
      (operation) =>
        !MOUNT_QUERIES.includes(operation.request.node.params.name),
    );

const renderModal = (
  project: { id: string; name: string } | null,
  onRequestClose = vi.fn(),
  initialValues?: Record<string, unknown>,
  autoMountScopeType?: 'USER' | 'PROJECT',
  environment: RelayMockEnvironment = createMockEnvironment(),
) => {
  render(
    <RelayEnvironmentProvider environment={environment}>
      <FolderCreateModal
        open
        project={project}
        initialValues={initialValues}
        autoMountScopeType={autoMountScopeType}
        onRequestClose={onRequestClose}
      />
    </RelayEnvironmentProvider>,
  );
  return { environment, onRequestClose };
};

const fillFolderNameAndSubmit = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) => {
  await user.type(screen.getByPlaceholderText('maxLength.64chars'), name);
  await user.click(screen.getByTestId('create-folder-button'));
};

describe('FolderCreateModal project prop contract (ADR-0001)', () => {
  it('renders no project selector and targets exactly the given project when `project` is non-null', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal({
      id: 'fixed-project-id',
      name: 'fixed-project-name',
    });

    // Fixed mode: the modal must not embed its own project selector.
    expect(screen.queryByTestId('mock-project-select')).not.toBeInTheDocument();

    await fillFolderNameAndSubmit(user, 'contract-folder');

    await waitFor(() => {
      expect(folderOperations(environment)).toHaveLength(1);
    });
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.node.params.name).toBe(
      'FolderCreateModalProjectMutation',
    );
    // The mutation carries exactly the project passed by the page.
    expect(operation.request.variables.input.projectId).toBe(
      'fixed-project-id',
    );
    expect(operation.request.variables.input.name).toBe('contract-folder');
  });

  it('keeps the selector hidden for a fixed project when only `projectSelectTooltip` is set', () => {
    const environment: RelayMockEnvironment = createMockEnvironment();
    render(
      <RelayEnvironmentProvider environment={environment}>
        <FolderCreateModal
          open
          project={{ id: 'fixed-project-id', name: 'fixed-project-name' }}
          projectSelectTooltip="locked-reason"
          onRequestClose={vi.fn()}
        />
      </RelayEnvironmentProvider>,
    );

    expect(
      screen.queryByTestId('folder-create-locked-project-select'),
    ).not.toBeInTheDocument();
  });

  it('shows the fixed project in a disabled selector with a label tooltip when `showProjectSelect` is set', async () => {
    const user = userEvent.setup();
    const environment: RelayMockEnvironment = createMockEnvironment();
    render(
      <RelayEnvironmentProvider environment={environment}>
        <FolderCreateModal
          open
          project={{ id: 'fixed-project-id', name: 'fixed-project-name' }}
          showProjectSelect
          projectSelectTooltip="locked-reason"
          onRequestClose={vi.fn()}
        />
      </RelayEnvironmentProvider>,
    );

    expect(screen.queryByTestId('mock-project-select')).not.toBeInTheDocument();
    expect(
      screen.getByTestId('folder-create-locked-project-select'),
    ).toHaveTextContent('fixed-project-name');
    // The reason is a tooltip now, not helper text under the selector.
    expect(
      document.querySelector('.uic-form-item__extra'),
    ).not.toBeInTheDocument();
    expect(
      document.querySelector('.uic-form-item__tooltip'),
    ).toBeInTheDocument();
    expect(screen.getAllByText('locked-reason').length).toBeGreaterThan(0);

    await fillFolderNameAndSubmit(user, 'locked-folder');
    await waitFor(() => {
      expect(folderOperations(environment)).toHaveLength(1);
    });
    expect(
      environment.mock.getMostRecentOperation().request.variables.input
        .projectId,
    ).toBe('fixed-project-id');
  });

  it('disables Create and points to the personal project without CREATE on the project', async () => {
    clientState.isSuperadmin = false;
    try {
      const { environment } = renderModal({
        id: 'fixed-project-id',
        name: 'fixed-project-name',
      });

      await waitFor(() => {
        expect(folderOperations(environment)).toHaveLength(1);
      });
      const operation = folderOperations(environment)[0];
      expect(operation.request.node.params.name).toBe(
        'FolderCreateModalPermissionQuery',
      );
      expect(operation.request.variables.projectId).toBe('fixed-project-id');
      environment.mock.resolve(operation, {
        data: {
          myHeldPermissions: { items: [{ permissions: ['READ'] }] },
        },
      });

      expect(
        await screen.findByText(
          'data.folders.NoPermissionToCreateFolderInProject',
        ),
      ).toBeInTheDocument();
      expect(
        screen.getByText('data.folders.FolderCreationOpenPersonalProject'),
      ).toBeInTheDocument();
      await waitFor(() => {
        expect(screen.getByTestId('create-folder-button')).toHaveAttribute(
          'aria-disabled',
          'true',
        );
      });
    } finally {
      clientState.isSuperadmin = true;
    }
  });

  it('shows the visibility notice with the personal project shortcut and holds Create for a confirm in a general project', async () => {
    clientState.skipSharedConfirm = false;
    try {
      const user = userEvent.setup();
      const { environment } = renderModal({
        id: 'fixed-project-id',
        name: 'fixed-project-name',
      });

      expect(
        screen.getByText('data.folders.SharedProjectFolderVisibleToMembers'),
      ).toBeInTheDocument();
      expect(
        screen.getByText('data.folders.FolderCreationOpenPersonalProject'),
      ).toBeInTheDocument();
      await fillFolderNameAndSubmit(user, 'contract-folder');

      // The confirm step stands between Create and the mutation. jsdom does
      // not open a second Modal after mount, so the dialog itself is not read.
      await new Promise((resolve) => setTimeout(resolve, 300));
      expect(folderOperations(environment)).toHaveLength(0);
    } finally {
      clientState.skipSharedConfirm = true;
    }
  });

  it('ignores a caller `initialValues.group` that disagrees with the `project` prop', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal(
      { id: 'fixed-project-id', name: 'fixed-project-name' },
      vi.fn(),
      { group: 'stale-project-id' },
    );

    await fillFolderNameAndSubmit(user, 'contract-folder');

    await waitFor(() => {
      expect(folderOperations(environment)).toHaveLength(1);
    });
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.variables.input.projectId).toBe(
      'fixed-project-id',
    );
    expect(operation.request.variables.input.projectId).not.toBe(
      'stale-project-id',
    );
  });

  it('closes with the created folder after the mutation resolves (non-null project)', async () => {
    const user = userEvent.setup();
    const { environment, onRequestClose } = renderModal({
      id: 'fixed-project-id',
      name: 'fixed-project-name',
    });

    await fillFolderNameAndSubmit(user, 'contract-folder');
    await waitFor(() => {
      expect(folderOperations(environment)).toHaveLength(1);
    });
    environment.mock.resolveMostRecentOperation((operation) =>
      MockPayloadGenerator.generate(operation),
    );

    await waitFor(() => {
      expect(onRequestClose).toHaveBeenCalledTimes(1);
    });
    expect(onRequestClose.mock.calls[0][0]).toBeTruthy();
  });

  it('cannot be closed while the folder is being created', async () => {
    const user = userEvent.setup();
    const { environment, onRequestClose } = renderModal({
      id: 'fixed-project-id',
      name: 'fixed-project-name',
    });

    await fillFolderNameAndSubmit(user, 'contract-folder');
    await waitFor(() => {
      expect(folderOperations(environment)).toHaveLength(1);
    });

    expect(screen.getByTestId('create-folder-button')).toHaveAttribute(
      'aria-busy',
      'true',
    );
    const cancel = screen.getByRole('button', {
      name: 'general.button.Cancel',
    });
    expect(cancel).toHaveAttribute('aria-disabled', 'true');
    await user.click(cancel);
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onRequestClose).not.toHaveBeenCalled();
  });

  it('renders a required project selector when `project` is null and blocks submit until a project is chosen', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal(null);

    // Null mode: the modal embeds its own project selector.
    expect(screen.getByTestId('mock-project-select')).toBeInTheDocument();

    // Submitting without choosing a project fails the required rule and
    // dispatches no mutation.
    await fillFolderNameAndSubmit(user, 'contract-folder');
    expect(
      await screen.findByText('data.folders.TargetProjectRequired'),
    ).toBeInTheDocument();
    expect(folderOperations(environment)).toHaveLength(0);
  });

  it('targets exactly the project chosen in the in-modal selector when `project` is null', async () => {
    const user = userEvent.setup();
    const { environment } = renderModal(null);

    await user.click(screen.getByTestId('mock-project-select'));
    await fillFolderNameAndSubmit(user, 'contract-folder');

    await waitFor(() => {
      expect(folderOperations(environment)).toHaveLength(1);
    });
    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.node.params.name).toBe(
      'FolderCreateModalProjectMutation',
    );
    // The mutation carries exactly the project chosen inside the modal.
    expect(operation.request.variables.input.projectId).toBe(
      'chosen-project-id',
    );
  });
});

describe('FolderCreateModal auto-mount', () => {
  beforeEach(() => upsertNotification.mockClear());

  const VFOLDER_UUID = '00000000-0000-0000-0000-000000000001';

  const findOperation = (environment: RelayMockEnvironment, name: string) =>
    environment.mock
      .getAllOperations()
      .find((op) => op.request.node.params.name === name);

  const countOperations = (environment: RelayMockEnvironment, name: string) =>
    environment.mock
      .getAllOperations()
      .filter((op) => op.request.node.params.name === name).length;

  const createFolder = async (
    project: { id: string; name: string },
    {
      autoMount,
      autoMountScopeType,
    }: { autoMount: boolean; autoMountScopeType?: 'USER' | 'PROJECT' },
  ) => {
    const user = userEvent.setup();
    const { environment, onRequestClose } = renderModal(
      project,
      vi.fn(),
      undefined,
      autoMountScopeType,
    );

    await waitFor(() =>
      expect(
        findOperation(environment, 'FolderCreateModalAutoMountPermissionQuery'),
      ).toBeDefined(),
    );
    environment.mock.resolve(
      findOperation(environment, 'FolderCreateModalAutoMountPermissionQuery')!,
      { data: { myHeldPermissions: { items: [{ permissions: ['CREATE'] }] } } },
    );

    if (autoMount) {
      const autoMountSwitch = screen.getByRole('switch', {
        name: 'autoMount.AutoMountSettings',
      });
      await waitFor(() =>
        expect(autoMountSwitch).not.toHaveAttribute('aria-disabled', 'true'),
      );
      await user.click(autoMountSwitch);
      await user.type(
        await screen.findByRole('textbox', {
          name: 'autoMount.MountDestination',
        }),
        '/home/work/data',
      );
    }
    await fillFolderNameAndSubmit(user, 'auto-mount-folder');

    await waitFor(() =>
      expect(
        findOperation(environment, 'FolderCreateModalProjectMutation'),
      ).toBeDefined(),
    );
    const createOperation = findOperation(
      environment,
      'FolderCreateModalProjectMutation',
    )!;
    environment.mock.resolve(
      createOperation,
      MockPayloadGenerator.generate(createOperation, {
        VFolder: () => ({ entityId: VFOLDER_UUID }),
      }),
    );
    return { environment, onRequestClose };
  };

  // Answers the next state poll; the poll runs once a second.
  const answerStatePoll = async (
    environment: RelayMockEnvironment,
    state: string,
  ) => {
    await waitFor(
      () =>
        expect(
          findOperation(environment, 'waitForReadyVFolderQuery'),
        ).toBeDefined(),
      { timeout: 3000 },
    );
    const operation = findOperation(environment, 'waitForReadyVFolderQuery')!;
    expect(operation.request.variables.id).toBe(VFOLDER_UUID);
    environment.mock.resolve(
      operation,
      MockPayloadGenerator.generate(operation, {
        VFolder: () => ({ entityId: VFOLDER_UUID, state }),
      }),
    );
  };

  const createWithAutoMount = async (
    project: { id: string; name: string },
    autoMountScopeType?: 'USER' | 'PROJECT',
  ) => {
    const { environment } = await createFolder(project, {
      autoMount: true,
      autoMountScopeType,
    });
    await answerStatePoll(environment, 'READY');
    await waitFor(() =>
      expect(
        findOperation(environment, 'FolderCreateModalAutoMountMutation'),
      ).toBeDefined(),
    );
    return findOperation(environment, 'FolderCreateModalAutoMountMutation')!
      .request.variables.input;
  };

  const PROJECT = { id: 'fixed-project-id', name: 'fixed-project-name' };

  const expectWarningWithoutAutoMount = async (
    environment: RelayMockEnvironment,
    onRequestClose: ReturnType<typeof vi.fn>,
  ) => {
    await waitFor(() => expect(onRequestClose).toHaveBeenCalledTimes(1), {
      timeout: 3000,
    });
    expect(onRequestClose.mock.calls[0][0]).toBeTruthy();
    expect(
      countOperations(environment, 'FolderCreateModalAutoMountMutation'),
    ).toBe(0);
    expect(upsertNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'warning',
        description: 'autoMount.AutoMountFailedAfterCreation',
      }),
    );
  };

  it('asks for the auto-mount once, only after the folder is READY', async () => {
    const { environment } = await createFolder(PROJECT, { autoMount: true });

    await answerStatePoll(environment, 'CREATING');
    expect(
      countOperations(environment, 'FolderCreateModalAutoMountMutation'),
    ).toBe(0);
    await answerStatePoll(environment, 'READY');

    await waitFor(() =>
      expect(
        countOperations(environment, 'FolderCreateModalAutoMountMutation'),
      ).toBe(1),
    );
  });

  it('keeps the folder and warns without an auto-mount when the folder is FAILED', async () => {
    const { environment, onRequestClose } = await createFolder(PROJECT, {
      autoMount: true,
    });

    await answerStatePoll(environment, 'FAILED');

    await expectWarningWithoutAutoMount(environment, onRequestClose);
  });

  it('keeps the folder and warns without an auto-mount when READY takes too long', async () => {
    const { environment, onRequestClose } = await createFolder(PROJECT, {
      autoMount: true,
    });
    const afterDeadline = Date.now() + 60 * 1000;
    await waitFor(() =>
      expect(
        findOperation(environment, 'waitForReadyVFolderQuery'),
      ).toBeDefined(),
    );
    const now = vi.spyOn(Date, 'now').mockReturnValue(afterDeadline);
    try {
      await answerStatePoll(environment, 'CREATING');
      await expectWarningWithoutAutoMount(environment, onRequestClose);
    } finally {
      now.mockRestore();
    }
  });

  it('does not wait for the folder when auto-mount is off', async () => {
    const { environment, onRequestClose } = await createFolder(PROJECT, {
      autoMount: false,
    });

    await waitFor(() => expect(onRequestClose).toHaveBeenCalledTimes(1));
    expect(countOperations(environment, 'waitForReadyVFolderQuery')).toBe(0);
    expect(
      countOperations(environment, 'FolderCreateModalAutoMountMutation'),
    ).toBe(0);
  });

  it('auto-mounts on the user scope when the caller passes USER', async () => {
    const input = await createWithAutoMount(
      { id: 'personal-project-id', name: 'me' },
      'USER',
    );
    expect(input).toMatchObject({
      userId: 'current-user-uuid',
      vfolderId: VFOLDER_UUID,
      mountDestination: '/home/work/data',
      subpath: '.',
      mountPermission: 'READ_WRITE',
    });
  });

  it('auto-mounts on the project scope by default', async () => {
    const input = await createWithAutoMount({
      id: 'fixed-project-id',
      name: 'fixed-project-name',
    });
    expect(input).toMatchObject({
      projectId: 'fixed-project-id',
      vfolderId: VFOLDER_UUID,
      mountDestination: '/home/work/data',
    });
  });
});

describe('FolderCreateModal location', () => {
  const renderWithVolumes = async () => {
    const user = userEvent.setup();
    const { environment } = renderModal({
      id: 'fixed-project-id',
      name: 'fixed-project-name',
    });
    const volumeQuery = () =>
      environment.mock
        .getAllOperations()
        .find(
          (op) =>
            op.request.node.params.name ===
            'FolderCreateModalStorageVolumeQuery',
        );
    await waitFor(() => expect(volumeQuery()).toBeDefined());
    const operation = volumeQuery()!;
    environment.mock.resolve(
      operation,
      MockPayloadGenerator.generate(operation, {
        Query: () => ({
          myStorageVolumePermissions: [
            {
              storageVolumeId: 'volume-id-1',
              name: 'first-volume',
              permissions: ['CREATE'],
            },
            {
              storageVolumeId: 'volume-id-2',
              name: 'second-volume',
              permissions: ['CREATE'],
            },
          ],
        }),
      }),
    );
    return { user, environment };
  };

  // Looked up again on each call: the loading select is replaced on resolve.
  const getLocation = () =>
    screen.getByRole('button', { name: /data\.folders\.Location/ });

  const createdStorageVolumeId = async (environment: RelayMockEnvironment) => {
    await waitFor(() => {
      expect(folderOperations(environment)).toHaveLength(1);
    });
    return folderOperations(environment)[0].request.variables.input
      .storageVolumeId;
  };

  it('shows the default location and creates the folder there', async () => {
    const { user, environment } = await renderWithVolumes();

    await waitFor(() =>
      expect(getLocation()).toHaveTextContent('first-volume'),
    );

    await fillFolderNameAndSubmit(user, 'location-folder');
    expect(await createdStorageVolumeId(environment)).toBe('volume-id-1');
  });

  it('shows the chosen location and creates the folder there', async () => {
    const { user, environment } = await renderWithVolumes();

    await waitFor(() =>
      expect(getLocation()).not.toHaveAttribute('aria-disabled', 'true'),
    );
    await user.click(getLocation());
    await user.click(
      await screen.findByRole('option', { name: 'second-volume' }),
    );
    await waitFor(() =>
      expect(getLocation()).toHaveTextContent('second-volume'),
    );

    await fillFolderNameAndSubmit(user, 'location-folder');
    expect(await createdStorageVolumeId(environment)).toBe('volume-id-2');
  });

  it('replaces a cached default that the response no longer lists', async () => {
    const user = userEvent.setup();
    const environment: RelayMockEnvironment = createMockEnvironment();
    const request = createOperationDescriptor(
      getRequest(storageVolumeQuery),
      {},
    );
    const volume = (id: string, name: string) => ({
      storageVolumeId: id,
      name,
      permissions: ['CREATE'],
    });
    environment.commitPayload(request, {
      myStorageVolumePermissions: [
        volume('volume-id-1', 'first-volume'),
        volume('volume-id-2', 'second-volume'),
      ],
    });
    renderModal(
      { id: 'fixed-project-id', name: 'fixed-project-name' },
      vi.fn(),
      undefined,
      undefined,
      environment,
    );

    await waitFor(() =>
      expect(getLocation()).toHaveTextContent('first-volume'),
    );
    environment.mock.resolve(
      environment.mock
        .getAllOperations()
        .find(
          (op) =>
            op.request.node.params.name ===
            'FolderCreateModalStorageVolumeQuery',
        )!,
      {
        data: {
          myStorageVolumePermissions: [volume('volume-id-2', 'second-volume')],
        },
      },
    );
    await waitFor(() =>
      expect(getLocation()).toHaveTextContent('second-volume'),
    );

    await fillFolderNameAndSubmit(user, 'location-folder');
    expect(await createdStorageVolumeId(environment)).toBe('volume-id-2');
  });
});
