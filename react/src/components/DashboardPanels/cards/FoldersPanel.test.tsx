/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import FoldersPanel from './FoldersPanel';
import { act, render, screen } from '@testing-library/react';
import { RelayEnvironmentProvider } from 'react-relay';
import { createMockEnvironment } from 'relay-test-utils';

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string, options?: { max?: number }) =>
      options?.max === undefined ? key : `${key} ${options.max}`,
  }),
}));

// The title's link button needs the app's data router.
vi.mock('../PanelDetailLinkButton', () => ({ default: () => null }));

const renderProjectCard = async (
  project: unknown,
  errors?: Array<{ message: string; path: Array<string> }>,
) => {
  const environment = createMockEnvironment();
  render(
    <RelayEnvironmentProvider environment={environment}>
      <FoldersPanel
        {...({
          scope: {
            kind: 'projects',
            projectIds: ['project-a'],
            domain: { id: 'domain-1', name: 'default' },
          },
          fetchKey: 'key',
        } as unknown as React.ComponentProps<typeof FoldersPanel>)}
      />
    </RelayEnvironmentProvider>,
  );
  await act(async () => {
    environment.mock.resolveMostRecentOperation(() => ({
      data: { ready: { totalCount: 2 }, trash: { totalCount: 1 }, project },
      ...(errors ? { errors } : {}),
    }));
  });
  expect(screen.getByText('data.folders.TrashBin')).toBeInTheDocument();
};

const limitText = () => screen.queryByText(/dashboard\.card\.FolderLimit/);

describe('FoldersPanel folder limit', () => {
  it.each([0, 5])('shows a limit of %i', async (maxVfolderCount) => {
    await renderProjectCard({
      id: 'project-a',
      storagePolicy: { maxVfolderCount },
    });
    expect(limitText()).toHaveTextContent(
      `dashboard.card.FolderLimit ${maxVfolderCount}`,
    );
  });

  it('shows no text for a `null` limit', async () => {
    await renderProjectCard({
      id: 'project-a',
      storagePolicy: { maxVfolderCount: null },
    });
    expect(limitText()).not.toBeInTheDocument();
  });

  it('shows no text when the limit cannot be read', async () => {
    await renderProjectCard(null, [
      { message: 'permission denied', path: ['project'] },
    ]);
    expect(limitText()).not.toBeInTheDocument();
  });
});
