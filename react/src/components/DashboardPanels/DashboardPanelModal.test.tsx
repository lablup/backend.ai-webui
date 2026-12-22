/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../../__test__/matchMedia.mock.js';
import '../../../__test__/resizeObserver.mock.js';
import DashboardPanelModal from './DashboardPanelModal';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key }),
}));

// The preview table under the form has queries of its own.
vi.mock('./ResourceTablePanel', () => ({
  default: () => null,
  ResourceTableContent: () => null,
}));

let mockRole = 'superadmin';
vi.mock('../../hooks/backendai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../hooks/backendai')>()),
  useCurrentUserRole: () => mockRole,
}));

const VOLUME_ID = '0b0f4a1e-6f4c-4a53-9d0e-3b1f4c7a2a11';

describe('DashboardPanelModal folder condition', () => {
  // Typing through the filter editor is slow on a loaded machine.
  it('offers the storage volumes and filters by the picked volume id', async () => {
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    const onSubmit = vi.fn();
    render(
      <RelayEnvironmentProvider environment={environment}>
        <DashboardPanelModal
          open
          onRequestClose={vi.fn()}
          onSubmit={onSubmit}
          availableResources={['vfolder']}
        />
      </RelayEnvironmentProvider>,
    );

    await act(async () => {
      environment.mock.resolveMostRecentOperation((operation) =>
        MockPayloadGenerator.generate(operation, {
          StorageVolumePage: () => ({
            items: [{ id: 'volume-1', entityId: VOLUME_ID, name: 'nfs-main' }],
          }),
        }),
      );
    });

    await user.click(screen.getByRole('combobox', { name: /filter|search/i }));
    await user.click(
      await screen.findByRole('option', { name: /data.folders.Location/ }),
    );
    // The value picker lists the volumes by name; picking one commits the token.
    await user.click(
      screen
        .getAllByRole('combobox', { hidden: true })
        .find((element) => element.textContent?.includes('Select'))!,
    );
    await user.click(
      screen.getByRole('option', { name: 'nfs-main', hidden: true }),
    );
    await user.click(screen.getByRole('button', { name: 'button.Add' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        filter: { storageVolumeId: { equals: VOLUME_ID } },
      }),
    );
  }, 90_000);

  it('opens a saved folder panel without reading volumes for other roles', async () => {
    mockRole = 'user';
    const user = userEvent.setup();
    const environment = createMockEnvironment();
    const onSubmit = vi.fn();
    const filter = { storageVolumeId: { equals: VOLUME_ID } };
    render(
      <RelayEnvironmentProvider environment={environment}>
        <DashboardPanelModal
          open
          onRequestClose={vi.fn()}
          onSubmit={onSubmit}
          availableResources={[]}
          initialPanel={{
            id: 'panel-1',
            panelType: 'resourceTable',
            descriptor: { resourceType: 'vfolder', filter },
          }}
        />
      </RelayEnvironmentProvider>,
    );

    expect(environment.mock.getAllOperations()).toEqual([]);
    await user.click(screen.getByRole('button', { name: 'button.Save' }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ filter }));
  }, 90_000);
});
