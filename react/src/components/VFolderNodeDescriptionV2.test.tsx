/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import '../../__test__/resizeObserver.mock.js';
import type { VFolderNodeDescriptionV2TestQuery } from '../__generated__/VFolderNodeDescriptionV2TestQuery.graphql';
import VFolderNodeDescriptionV2 from './VFolderNodeDescriptionV2';
import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

/**
 * #10647: the description list shows no mount permission to the folder's
 * owner (who always mounts read & write) and, to everyone else, the level the
 * server resolves for them (`VFolder.mountPermission`: their own mount
 * policy, else the folder default). `t` is identity-mapped, so the
 * assertions read as i18n keys.
 */

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

const CURRENT_USER = 'current-user-uuid';
vi.mock('../hooks/backendai', async (importOriginal) => {
  const originalModule =
    await importOriginal<typeof import('../hooks/backendai')>();
  return {
    ...originalModule,
    useCurrentUserInfo: () => [{ uuid: CURRENT_USER, email: 'me@example.com' }],
  };
});

// The path row has its own contract; keep it out of this one.
vi.mock('../hooks/useVirtualFolderNodePathV2', () => ({
  useVirtualFolderPathV2: () => ({ vfolderPath: '/home/work/test-folder' }),
}));
vi.mock('./VirtualFolderNodeItems/VirtualFolderPathV2', async () => {
  const React = await import('react');
  return {
    default: () => React.createElement('span', null, 'mock-path'),
  };
});
vi.mock('./VFolderNodesV2', () => ({
  variantForVFolderState: () => 'neutral',
}));
// The Labels row reads entity types through react-query; keep it out of this contract.
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useIsLabelableEntityType: () => false,
}));

const VFOLDER_ID = '01a156d6-7384-7dba-8016-79cde66f0a84';
const OWNER = 'owner-uuid';

const Harness: React.FC = () => {
  const data = useLazyLoadQuery<VFolderNodeDescriptionV2TestQuery>(
    graphql`
      query VFolderNodeDescriptionV2TestQuery($vfolderId: UUID!) {
        vfolder(id: $vfolderId) {
          ...VFolderNodeDescriptionV2Fragment
        }
      }
    `,
    { vfolderId: VFOLDER_ID },
  );
  return data.vfolder ? (
    <VFolderNodeDescriptionV2 vfolderNodeFrgmt={data.vfolder} />
  ) : null;
};

type MountPermission = 'READ_ONLY' | 'READ_WRITE' | 'NONE';

const renderDescription = async ({
  ownerUserId,
  mountPermission = 'READ_ONLY',
  project = { creatorId: ownerUserId },
  owner = {
    quotaScopeId: `user:${ownerUserId}`,
    ownerProjectType: 'PERSONAL',
    ownerUserEmail: 'owner@example.com',
    ownerProjectName: null,
  },
}: {
  ownerUserId: string;
  /** The owner fields, readable by a share recipient. */
  owner?: Record<string, unknown>;
  /** `null` where the caller may not read the owning project. */
  project?: Record<string, unknown> | null;
  /** The level the server resolves for the caller, `VFolder.mountPermission`. */
  mountPermission?: MountPermission;
}) => {
  const environment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Harness />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  await act(async () => {
    environment.mock.resolveMostRecentOperation((operation) =>
      MockPayloadGenerator.generate(operation, {
        VFolder: () => ({
          id: btoa(`VFolder:${VFOLDER_ID}`),
          state: 'READY',
          name: 'test-folder',
          usageMode: 'GENERAL',
          cloneable: false,
          createdAt: '2026-10-20T01:04:17.275910+00:00',
          ...owner,
          unmanagedPath: null,
          creatorId: ownerUserId,
          mountPermission,
          storageVolume: { name: 'volume1' },
          project,
        }),
      }),
    );
  });
  await screen.findByText('data.folders.Ownership');
};

describe('VFolderNodeDescriptionV2 mount permission row (#10647)', () => {
  it('shows no mount permission to the folder owner', async () => {
    await renderDescription({ ownerUserId: CURRENT_USER });

    expect(
      screen.queryByText('data.folders.MountPermission'),
    ).not.toBeInTheDocument();
  });

  it('shows a shared user the mount permission the server resolved', async () => {
    await renderDescription({
      ownerUserId: OWNER,
      mountPermission: 'READ_ONLY',
    });

    expect(
      screen.getByText('data.folders.MountPermission'),
    ).toBeInTheDocument();
    expect(screen.getByText('data.ReadOnly')).toBeInTheDocument();
    expect(screen.queryByText('data.ReadWrite')).not.toBeInTheDocument();
  });

  it('shows read & write when the server resolved it', async () => {
    await renderDescription({
      ownerUserId: OWNER,
      mountPermission: 'READ_WRITE',
    });

    expect(screen.getByText('data.ReadWrite')).toBeInTheDocument();
  });

  it('names a NONE level as no mount permission', async () => {
    await renderDescription({
      ownerUserId: OWNER,
      mountPermission: 'NONE',
    });

    expect(
      screen.getByText('data.folders.NoMountPermission'),
    ).toBeInTheDocument();
  });

  it('shows the owner email of a shared personal folder with an unreadable project', async () => {
    await renderDescription({ ownerUserId: OWNER, project: null });

    expect(screen.getByText('owner@example.com')).toBeInTheDocument();
    expect(screen.queryByText('data.Project')).not.toBeInTheDocument();
    expect(
      screen.queryByText('data.folders.UnknownProject'),
    ).not.toBeInTheDocument();
  });

  it('shows the owning project name of a project folder with an unreadable project', async () => {
    await renderDescription({
      ownerUserId: OWNER,
      project: null,
      owner: {
        quotaScopeId: 'project:project-uuid',
        ownerProjectType: 'GENERAL',
        ownerUserEmail: null,
        ownerProjectName: 'team-alpha',
      },
    });

    expect(screen.getByText('team-alpha')).toBeInTheDocument();
    expect(screen.queryByText('owner@example.com')).not.toBeInTheDocument();
  });

  it('shows an unknown project when no owner field is set', async () => {
    await renderDescription({
      ownerUserId: OWNER,
      project: null,
      owner: {
        quotaScopeId: null,
        ownerProjectType: null,
        ownerUserEmail: null,
        ownerProjectName: null,
      },
    });

    expect(screen.getByText('data.folders.UnknownProject')).toBeInTheDocument();
  });
});
