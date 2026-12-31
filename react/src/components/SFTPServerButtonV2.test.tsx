/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import type { SFTPServerButtonV2TestQuery } from '../__generated__/SFTPServerButtonV2TestQuery.graphql';
import { ProjectContextOrNull } from '../types/projectContext';
import SFTPServerButtonV2 from './SFTPServerButtonV2';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BAIApp } from 'backend.ai-ui';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * Contract tests for the explicit project prop contract (ADR-0001, FR-3412).
 *
 * SFTPServerButtonV2 is button tier: `project` is required; `null` renders
 * the button disabled with the caller-provided `noProjectTooltip`, a
 * non-null project keys the storage-host permission lookup, the per-project
 * volume-host fetch, and the created session to exactly that project. These
 * tests exercise external behavior only: rendered output, query variables,
 * and REST call payloads.
 */

vi.mock('react-i18next', async () => {
  const React = await import('react');
  return {
    useTranslation: () => ({
      t: (key: string) => key,
      i18n: {
        language: 'en',
        changeLanguage: () => new Promise(() => {}),
      },
      ready: true,
    }),
    Trans: (props: any) => React.createElement('span', null, props.i18nKey),
    initReactI18next: {
      type: '3rdParty',
      init: () => {},
    },
  };
});

const { mockBaiClient, mockCreateIfNotExists, mockListHosts } = vi.hoisted(
  () => {
    const mockCreateIfNotExists = vi.fn().mockResolvedValue({
      created: true,
      status: 'PENDING',
      sessionId: 'created-session-id',
    });
    // The bare call (no project) backs the merged-permission hook; the
    // per-project call must carry the passed project id and is the only
    // source of `sftp_scaling_groups` the button may use.
    const mockListHosts = vi.fn((projectId?: string) =>
      Promise.resolve({
        allowed: ['local:volume1'],
        default: 'local:volume1',
        volume_info: {
          'local:volume1': {
            backend: 'vfs',
            capabilities: [],
            sftp_scaling_groups:
              projectId === 'passed-project-id'
                ? ['project-sftp-rg']
                : ['wrong-source-rg'],
          },
        },
      }),
    );
    const mockBaiClient = {
      _config: {
        accessKey: 'test-access-key',
        domainName: 'default',
      },
      isManagerVersionCompatibleWith: () => false,
      createIfNotExists: mockCreateIfNotExists,
      vfolder: {
        list_hosts: mockListHosts,
      },
    };
    return { mockBaiClient, mockCreateIfNotExists, mockListHosts };
  },
);

const mockWebUINavigate = vi.fn();

vi.mock('../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../hooks')>();
  return {
    ...originalModule,
    useSuspendedBackendaiClient: () => mockBaiClient,
    useCurrentDomainValue: () => 'default',
    useWebUINavigate: () => mockWebUINavigate,
  };
});

vi.mock('../hooks/useRouteScope', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/useRouteScope')>();
  const { buildPath } = await import('../helper/pathBuilder');
  return {
    ...originalModule,
    // Ambient scope is projectAdmin — the case where a `projectName`-only
    // override still resolves into the routeless `/admin/` subtree.
    useProjectPath:
      () =>
      (
        key: string,
        opts?: {
          scope?: 'project' | 'projectAdmin' | 'admin';
          projectName?: string;
        },
      ) =>
        buildPath(
          opts?.scope ?? 'projectAdmin',
          key,
          opts?.projectName ?? 'ambient-project-name',
        ),
  };
});

// Decoy ambient project: the button must never target it. If it did, the
// `project_id` assertion below would surface `ambient-project-id`.
vi.mock('../hooks/useCurrentProject', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/useCurrentProject')>();
  return {
    ...originalModule,
    useCurrentProjectValue: () => ({
      id: 'ambient-project-id',
      name: 'ambient-project-name',
    }),
    useCurrentResourceGroupState: () => [null, vi.fn()] as const,
    // Decoy derived-atom vhost info: the converted button must not read it.
    useResourceGroupsForCurrentProject: () => ({
      nonSftpResourceGroups: undefined,
      sftpResourceGroups: ['ambient-sftp-rg'],
      vhostInfo: {
        allowed: ['local:volume1'],
        default: 'local:volume1',
        volume_info: {
          'local:volume1': {
            backend: 'vfs',
            capabilities: [],
            sftp_scaling_groups: ['ambient-sftp-rg'],
          },
        },
      },
    }),
  };
});

vi.mock('../hooks/useBAINotification', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/useBAINotification')>();
  return {
    ...originalModule,
    useSetBAINotification: () => ({
      upsertNotification: vi.fn(),
      closeNotification: vi.fn(),
    }),
  };
});

vi.mock('../hooks/useDefaultImagesWithFallback', () => ({
  useDefaultFileBrowserImageWithFallback: () =>
    'cr.backend.ai/stable/filebrowser:21.02@x86_64',
  useDefaultSystemSSHImageWithFallback: () => ({
    systemSSHImage: 'cr.backend.ai/stable/ssh:latest@x86_64',
  }),
  // Fixtures are already fully qualified, which the real hook passes through.
  useResolveImageReference: () => async (imageString?: string) => imageString,
}));

const VFOLDER_GLOBAL_ID = btoa('VFolder:folder-0000');

const TestRenderer: React.FC<{
  project: ProjectContextOrNull;
  noProjectTooltip?: string;
  disabledReason?: string;
}> = ({ project, noProjectTooltip, disabledReason }) => {
  const data = useLazyLoadQuery<SFTPServerButtonV2TestQuery>(
    graphql`
      query SFTPServerButtonV2TestQuery($vfolderId: UUID!)
      @relay_test_operation {
        vfolderV2(vfolderId: $vfolderId) {
          ...SFTPServerButtonV2Fragment
        }
      }
    `,
    { vfolderId: '00000000-0000-0000-0000-000000000000' },
  );
  if (!data.vfolderV2) return null;
  return (
    <SFTPServerButtonV2
      vfolderNodeFrgmt={data.vfolderV2}
      project={project}
      noProjectTooltip={noProjectTooltip}
      disabledReason={disabledReason}
    />
  );
};

const renderButton = (
  project: ProjectContextOrNull,
  noProjectTooltip?: string,
  disabledReason?: string,
) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  const resolver = (operation: any) =>
    MockPayloadGenerator.generate(operation, {
      VFolder: () => ({
        id: VFOLDER_GLOBAL_ID,
        host: 'local:volume1',
      }),
      KeyPair: () => ({
        resource_policy: 'default',
      }),
      Domain: () => ({
        allowed_vfolder_hosts: JSON.stringify({
          'local:volume1': ['mount-in-session'],
        }),
      }),
      Group: () => ({
        allowed_vfolder_hosts: '{}',
      }),
      KeyPairResourcePolicy: () => ({
        allowed_vfolder_hosts: '{}',
      }),
    });
  // Operations disappear from the pending list once a queued resolver
  // handles them, so record every operation (name + variables) as it is
  // resolved for later assertions. Each queued resolver serves exactly one
  // operation (and identical references are all dropped together once one
  // resolves), so queue distinct wrappers — enough for the test query, the
  // permission queries, and the post-creation lookup.
  const seenOperations: Array<{ name: string; variables: any }> = [];
  for (let i = 0; i < 10; i++) {
    environment.mock.queueOperationResolver((operation: any) => {
      seenOperations.push({
        name: operation.request.node.params.name,
        variables: operation.request.variables,
      });
      return resolver(operation);
    });
  }
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <RelayEnvironmentProvider environment={environment}>
      <QueryClientProvider client={queryClient}>
        {/* Mounts the app-shim modal host, which the SFTP failure modal
            renders into. */}
        <BAIApp>
          <Suspense fallback={null}>
            <TestRenderer
              project={project}
              noProjectTooltip={noProjectTooltip}
              disabledReason={disabledReason}
            />
          </Suspense>
        </BAIApp>
      </QueryClientProvider>
    </RelayEnvironmentProvider>,
  );
  return { environment, seenOperations };
};

// The tooltip opens on a move over the trigger, not on arrival alone.
const hoverGroupOf = (button: HTMLElement) => {
  const group = button.closest('[role="group"]')!;
  fireEvent.mouseEnter(group);
  fireEvent.mouseMove(group, { movementX: 1 });
};

describe('SFTPServerButtonV2 project prop contract (ADR-0001, FR-3412)', () => {
  beforeEach(() => {
    mockCreateIfNotExists.mockClear();
    mockListHosts.mockClear();
    mockWebUINavigate.mockClear();
  });

  it('renders disabled with the caller-provided tooltip when project is null', async () => {
    renderButton(null, 'data.CannotLaunchSessionInAdminMenu');

    const launchButton = await screen.findByRole('button', {
      name: /RunSSH\/SFTPserver/,
    });
    expect(launchButton).toHaveAttribute('aria-disabled', 'true');
    expect(launchButton).not.toHaveAttribute('aria-busy');
    // Disabled means no data fetch at all: no per-project vhost lookup.
    expect(mockListHosts).not.toHaveBeenCalled();

    // The reason is the page-provided tooltip — the component itself never
    // knows why the project is absent.
    // antd `Space.Compact` -> Astryx `ButtonGroup`, which exposes itself as
    // `role="group"` with the group label as its accessible name. The
    // tooltip stays on the GROUP because a disabled button swallows hover.
    hoverGroupOf(launchButton);
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'data.CannotLaunchSessionInAdminMenu',
    );
  });

  it('creates the SFTP session in exactly the passed project, with per-project vhost info and permission lookup', async () => {
    const user = userEvent.setup();
    const { seenOperations } = renderButton({
      id: 'passed-project-id',
      name: 'passed-project-name',
    });

    const launchButton = await screen.findByRole('button', {
      name: /RunSSH\/SFTPserver/,
    });
    await waitFor(() =>
      expect(launchButton).not.toHaveAttribute('aria-disabled'),
    );

    // Volume-host info is fetched per passed project (not the ambient
    // derived atom, which the decoy above would surface as
    // `ambient-sftp-rg`).
    expect(mockListHosts).toHaveBeenCalledWith('passed-project-id');

    // The storage-host permission lookup is keyed to the passed project id.
    const permissionOperation = seenOperations.find(
      (op) =>
        op.name ===
        'useMergedAllowedStorageHostPermission_AllowedVFolderHostsQuery',
    );
    expect(permissionOperation?.variables.projectId).toBe('passed-project-id');

    await user.click(launchButton);

    await waitFor(() => expect(mockCreateIfNotExists).toHaveBeenCalled());
    const resources = mockCreateIfNotExists.mock.calls[0][2];
    // The session is created in exactly the passed project, on the
    // per-project SFTP scaling group.
    expect(resources.project_id).toBe('passed-project-id');
    expect(resources).not.toHaveProperty('group_name');
    expect(resources.config.scaling_group).toBe('project-sftp-rg');
  });

  it('sends "Start with Options" to the passed project\'s launcher route, not the ambient scope', async () => {
    const user = userEvent.setup();
    renderButton({
      id: 'passed-project-id',
      name: 'passed-project-name',
    });

    const launchButton = await screen.findByRole('button', {
      name: /RunSSH\/SFTPserver/,
    });
    await waitFor(() =>
      expect(launchButton).not.toHaveAttribute('aria-disabled'),
    );

    // The dropdown trigger is the second button in the compact group.
    const menuTrigger = launchButton
      .closest('[role="group"]')!
      .querySelectorAll('button')[1];
    await user.click(menuTrigger);
    await user.click(await screen.findByText('import.StartWithOptions'));

    await waitFor(() => expect(mockWebUINavigate).toHaveBeenCalled());
    const target = mockWebUINavigate.mock.calls[0][0];

    // Must not keep the ambient projectAdmin scope, which would 404.
    expect(target.pathname).toBe('/project/passed-project-name/session/start');
    expect(target.pathname).not.toContain('/admin/');

    const formValues = JSON.parse(
      new URLSearchParams(target.search).get('formValues')!,
    );
    expect(formValues.projectName).toBe('passed-project-name');
  });

  it("opens the failure modal on a rejected session and sends its recovery CTA to the passed project's session list", async () => {
    const user = userEvent.setup();
    mockCreateIfNotExists.mockRejectedValueOnce(
      Object.assign(new Error('Failed to start session'), { statusCode: 500 }),
    );
    renderButton({
      id: 'passed-project-id',
      name: 'passed-project-name',
    });

    const launchButton = await screen.findByRole('button', {
      name: /RunSSH\/SFTPserver/,
    });
    await waitFor(() =>
      expect(launchButton).not.toHaveAttribute('aria-disabled'),
    );
    await user.click(launchButton);

    expect(
      await screen.findByText('data.explorer.SFTPSessionCreationFailed'),
    ).toBeInTheDocument();
    // The hint that points at lingering upload sessions as a likely cause.
    expect(
      screen.getByText('data.explorer.SFTPSessionFailureHint'),
    ).toBeInTheDocument();

    await user.click(
      await screen.findByRole('button', {
        name: 'session.GoToUploadSessionList',
      }),
    );

    await waitFor(() => expect(mockWebUINavigate).toHaveBeenCalled());
    const target = mockWebUINavigate.mock.calls[0][0];
    // Must not fall back to bare `/session`, which resolves the AMBIENT
    // project, nor keep the ambient projectAdmin scope.
    expect(target.pathname).toBe('/project/passed-project-name/session');
    expect(target.pathname).not.toContain('/admin/');
    expect(target.search).toBe('?type=system');
  });

  it('disables the launch button and its options menu with the caller-provided reason', async () => {
    renderButton(
      { id: 'passed-project-id', name: 'passed-project-name' },
      undefined,
      'resourceGroup.CannotCreateSessionWithoutResourceGroup',
    );

    const launchButton = await screen.findByRole('button', {
      name: /RunSSH\/SFTPserver/,
    });
    expect(launchButton).toHaveAttribute('aria-disabled', 'true');
    expect(
      screen.getByRole('button', { name: 'import.StartWithOptions' }),
    ).toHaveAttribute('aria-disabled', 'true');

    hoverGroupOf(launchButton);
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'resourceGroup.CannotCreateSessionWithoutResourceGroup',
    );
  });

  it('shows the caller-provided reason before the missing SFTP group one', async () => {
    // The mocked host lists no SFTP group in this case.
    mockListHosts.mockResolvedValue({
      allowed: ['local:volume1'],
      default: 'local:volume1',
      volume_info: {
        'local:volume1': {
          backend: 'vfs',
          capabilities: [],
          sftp_scaling_groups: [],
        },
      },
    });
    renderButton(
      { id: 'passed-project-id', name: 'passed-project-name' },
      undefined,
      'resourceGroup.CannotCreateSessionWithoutResourceGroup',
    );

    const launchButton = await screen.findByRole('button', {
      name: /RunSSH\/SFTPserver/,
    });
    hoverGroupOf(launchButton);
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'resourceGroup.CannotCreateSessionWithoutResourceGroup',
    );
    expect(
      screen.queryByText('data.explorer.NoSFTPSupportingScalingGroup'),
    ).not.toBeInTheDocument();
  });
});
