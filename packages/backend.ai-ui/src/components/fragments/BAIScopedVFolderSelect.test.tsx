/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { mountableVFolderFilter } from '../../hooks/useMountableVFolders';
import MockVFolderFileProviders from '../../tests/MockVFolderFileProviders';
import {
  MOCK_MOUNTABLE_HOSTS,
  MOCK_MOUNT_SCOPE,
  mockMountFolders,
} from '../../tests/mockVFolderFileTree';
import BAIScopedVFolderSelect, {
  type ScopedVFolderResolution,
} from './BAIScopedVFolderSelect';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment, MockPayloadGenerator } from 'relay-test-utils';
import { describe, expect, it, vi } from 'vitest';

// `team-config` is auto-mounted, so `optionFilter` keeps it out of the options and
// its label has to come from the lookup; `cold-archive` sits on an unmountable host.
const configFolder = mockMountFolders[2];
const coldArchive = mockMountFolders[3];

const flush = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
  });

const renderSelect = async (
  value: Array<string>,
  onResolve: (resolution: ScopedVFolderResolution) => void,
  fallbackLabels?: Record<string, string>,
) => {
  await act(async () => {
    render(
      <MockVFolderFileProviders
        folders={mockMountFolders}
        suspenseFallback="Loading..."
      >
        <BAIScopedVFolderSelect
          multiple
          label="Folders"
          scope={MOCK_MOUNT_SCOPE}
          filter={mountableVFolderFilter(MOCK_MOUNTABLE_HOSTS)}
          optionFilter={{ autoMounts: { exists: false } }}
          value={value}
          fallbackLabels={fallbackLabels}
          onResolve={onResolve}
        />
      </MockVFolderFileProviders>,
    );
    await new Promise((resolve) => setTimeout(resolve, 400));
  });
  await flush();
};

describe('BAIScopedVFolderSelect value lookup', () => {
  it('labels a selection the options leave out, by its id', async () => {
    const onResolve = vi.fn();

    await renderSelect([configFolder.id], onResolve);

    expect(screen.getByText(configFolder.name)).toBeInTheDocument();
    expect(onResolve).toHaveBeenLastCalledWith({
      resolved: [expect.objectContaining({ entityId: configFolder.id })],
      unresolved: [],
    });
  });

  it('reports a selection outside `filter` as unresolved', async () => {
    const onResolve = vi.fn();

    await renderSelect([coldArchive.id], onResolve, {
      [coldArchive.id]: 'stored-name',
    });

    expect(screen.getByText('stored-name')).toBeInTheDocument();
    expect(onResolve).toHaveBeenLastCalledWith({
      resolved: [],
      unresolved: [coldArchive.id],
    });
  });
});

describe('BAIScopedVFolderSelect options', () => {
  it('shows the loading state, not the empty state, until the open fetch returns', async () => {
    const environment = createMockEnvironment();
    const folder = mockMountFolders[0];
    const user = userEvent.setup();

    render(
      <RelayEnvironmentProvider environment={environment}>
        <Suspense fallback="Suspended">
          <BAIScopedVFolderSelect
            label="Folders"
            scope={MOCK_MOUNT_SCOPE}
            filter={mountableVFolderFilter(MOCK_MOUNTABLE_HOSTS)}
          />
        </Suspense>
      </RelayEnvironmentProvider>,
    );

    await user.click(screen.getByRole('combobox'));
    await flush();

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.queryByText('No results')).not.toBeInTheDocument();

    const operation = environment.mock.findOperation(
      (op) => op.request.node.params.name === 'BAIScopedVFolderSelectQuery',
    );
    await act(async () => {
      environment.mock.resolve(
        operation,
        MockPayloadGenerator.generate(operation, {
          Query: () => ({
            scopedVFoldersV2: {
              count: 1,
              edges: [
                {
                  node: {
                    entityId: folder.id,
                    host: folder.host,
                    metadata: {
                      name: folder.name,
                      usageMode: folder.usageMode,
                      createdAt: folder.createdAt,
                    },
                    mountPermission: folder.permission,
                    ownership: { creatorEmail: folder.creatorEmail },
                  },
                },
              ],
            },
          }),
        }),
      );
    });
    await flush();

    expect(screen.getByText(folder.name)).toBeInTheDocument();
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });
});
