/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../../__test__/matchMedia.mock.js';
import '../../../../__test__/resizeObserver.mock.js';
import type { RestoreVFolderModalV2TestQuery } from '../../../__generated__/RestoreVFolderModalV2TestQuery.graphql';
import RestoreVFolderModalV2 from './RestoreVFolderModalV2';
import '@testing-library/jest-dom';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import {
  graphql,
  RelayEnvironmentProvider,
  useLazyLoadQuery,
} from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

const { message, upsertNotification } = vi.hoisted(() => ({
  message: { success: vi.fn(), error: vi.fn() },
  upsertNotification: vi.fn(),
}));

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('../../../app-shim', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../app-shim')>()),
  message,
}));

vi.mock('../../../hooks/useBAINotification', () => ({
  useSetBAINotification: () => ({ upsertNotification }),
}));

const Harness = ({
  onRequestClose,
}: {
  onRequestClose: (success: boolean) => void;
}) => {
  const { vfolderV2 } = useLazyLoadQuery<RestoreVFolderModalV2TestQuery>(
    graphql`
      query RestoreVFolderModalV2TestQuery @relay_test_operation {
        vfolderV2(vfolderId: "folder-1") {
          ...RestoreVFolderModalV2Fragment
        }
      }
    `,
    {},
  );
  return (
    <RestoreVFolderModalV2
      open
      vfolderNodesFrgmt={vfolderV2 ? [vfolderV2] : []}
      onRequestClose={onRequestClose}
    />
  );
};

const setup = async () => {
  const environment = createMockEnvironment();
  const user = userEvent.setup();
  const onRequestClose = vi.fn();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <Suspense fallback={null}>
        <Harness onRequestClose={onRequestClose} />
      </Suspense>
    </RelayEnvironmentProvider>,
  );
  act(() =>
    environment.mock.resolveMostRecentOperation({
      data: {
        vfolderV2: {
          __typename: 'VFolder',
          id: 'global-1',
          entityId: 'folder-1',
          metadata: { name: 'dataset' },
        },
      },
    }),
  );
  const restore = await screen.findByRole('button', {
    name: 'data.folders.Restore',
  });
  await user.dblClick(restore);
  await waitFor(() =>
    expect(environment.mock.getAllOperations()).toHaveLength(1),
  );
  return { environment, onRequestClose, restore };
};

describe('RestoreVFolderModalV2', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('keeps Restore pending until every mutation settles, then closes', async () => {
    const { environment, onRequestClose, restore } = await setup();
    expect(restore).toHaveAttribute('aria-busy', 'true');
    expect(onRequestClose).not.toHaveBeenCalled();

    await act(async () =>
      environment.mock.resolveMostRecentOperation({
        data: { restoreVFolder: { id: 'global-1' } },
      }),
    );
    await waitFor(() => expect(onRequestClose).toHaveBeenCalledWith(true));
    expect(message.success).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(restore).not.toHaveAttribute('aria-busy', 'true'),
    );
  });

  it('notifies a refused restore and closes as failed', async () => {
    const { environment, onRequestClose } = await setup();

    await act(async () =>
      environment.mock.rejectMostRecentOperation(new Error('no permission')),
    );
    await waitFor(() => expect(onRequestClose).toHaveBeenCalledWith(false));
    expect(upsertNotification).toHaveBeenCalledTimes(1);
    expect(message.success).not.toHaveBeenCalled();
  });
});
