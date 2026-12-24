/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/matchMedia.mock.js';
import type { EditableVFolderNameV2TestQuery } from '../__generated__/EditableVFolderNameV2TestQuery.graphql';
import EditableVFolderNameV2 from './EditableVFolderNameV2';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { MemoryRouter } from 'react-router-dom';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import type { RelayMockEnvironment } from 'relay-test-utils/lib/RelayModernMockEnvironment';

/**
 * The rename (pencil) button follows the folder's own `permissions`: the
 * manager checks `UPDATE` on the folder for a rename and skips the check for
 * super admins. External behavior only: the presence of the button.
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

let mockIsSuperAdmin = false;
vi.mock('../hooks', async (importOriginal) => {
  const originalModule = await importOriginal<typeof import('../hooks')>();
  return {
    ...originalModule,
    useSuspendedBackendaiClient: () => ({
      isManagerVersionCompatibleWith: () => false,
      is_superadmin: mockIsSuperAdmin,
      vfolder: { rename: vi.fn() },
    }),
  };
});

vi.mock('./FolderExplorerOpener', () => ({
  useFolderExplorerOpener: () => ({
    open: vi.fn(),
    generateFolderPath: (id: string) => `/folder/${id}`,
  }),
}));

const TestRenderer: React.FC = () => {
  const data = useLazyLoadQuery<EditableVFolderNameV2TestQuery>(
    graphql`
      query EditableVFolderNameV2TestQuery($vfolderId: UUID!)
      @relay_test_operation {
        vfolderV2(vfolderId: $vfolderId) {
          ...EditableVFolderNameV2Fragment
        }
      }
    `,
    { vfolderId: '00000000-0000-0000-0000-000000000000' },
  );
  if (!data.vfolderV2) return null;
  return (
    <EditableVFolderNameV2
      vfolderNodeFrgmt={data.vfolderV2}
      enableLink={false}
      editable
    />
  );
};

const renderName = (folder: { permissions: string[]; status?: string }) => {
  const environment: RelayMockEnvironment = createMockEnvironment();
  environment.mock.queueOperationResolver((operation: any) =>
    MockPayloadGenerator.generate(operation, {
      VFolder: () => ({
        id: btoa('VFolder:folder-0000'),
        status: folder.status ?? 'READY',
        metadata: { name: 'test-folder' },
        permissions: folder.permissions,
      }),
    }),
  );
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    // The name renders as a router `Link` when `enableLink` is on, and the
    // component calls `useWebUINavigate()` unconditionally.
    <MemoryRouter>
      <RelayEnvironmentProvider environment={environment}>
        <QueryClientProvider client={queryClient}>
          <Suspense fallback={null}>
            <TestRenderer />
          </Suspense>
        </QueryClientProvider>
      </RelayEnvironmentProvider>
    </MemoryRouter>,
  );
  return environment;
};

const findEditTrigger = async () => {
  await screen.findByText('test-folder');
  // The rename trigger is a pencil `IconButton` whose accessible name is
  // `button.Edit` (raw key — see the `react-i18next` mock above). It is
  // rendered only when the gate resolves truthy.
  return screen.queryByRole('button', { name: 'button.Edit' });
};

const ALL_BITS = ['READ', 'UPDATE', 'CREATE', 'SOFT_DELETE', 'HARD_DELETE'];

describe('EditableVFolderNameV2 rename gate', () => {
  beforeEach(() => {
    mockIsSuperAdmin = false;
  });

  it.each([
    ['the folder owner', ALL_BITS],
    ['a project admin', ALL_BITS],
    ['an invited user with write permission', ['READ', 'CREATE', 'UPDATE']],
  ])('offers rename to %s', async (_who, permissions) => {
    renderName({ permissions });
    expect(await findEditTrigger()).toBeInTheDocument();
  });

  it.each([
    ['a plain project member', ['READ']],
    ['a member who may only create', ['READ', 'CREATE']],
    ['a caller without any bit', []],
  ])('does not offer rename to %s', async (_who, permissions) => {
    renderName({ permissions });
    expect(await findEditTrigger()).not.toBeInTheDocument();
  });

  it('offers rename to a super admin whatever the folder reports', async () => {
    mockIsSuperAdmin = true;
    renderName({ permissions: [] });
    expect(await findEditTrigger()).toBeInTheDocument();
  });

  it('does not offer rename on a folder in the trash', async () => {
    renderName({ permissions: ALL_BITS, status: 'DELETE_PENDING' });
    expect(await findEditTrigger()).not.toBeInTheDocument();
  });

  it('sends no request of its own', async () => {
    const environment = renderName({ permissions: ['READ'] });
    await findEditTrigger();
    expect(environment.mock.getAllOperations()).toHaveLength(0);
  });
});
