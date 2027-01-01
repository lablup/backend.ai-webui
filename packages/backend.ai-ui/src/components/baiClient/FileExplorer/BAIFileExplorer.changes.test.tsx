import { BAIApp } from '../../../app-shim';
import {
  createMockVFolderFileClient,
  mockVFolderFile as entry,
} from '../../../tests/mockVFolderFileTree';
import BAIFileExplorer, { type BAIFileExplorerRef } from './BAIFileExplorer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';
import localizedFormat from 'dayjs/plugin/localizedFormat';
import React from 'react';

dayjs.extend(localizedFormat);

const VFOLDER_ID = '11111111-1111-1111-1111-111111111111';
const MODIFIED = '2026-07-21T14:02:00';

const listFiles = vi.fn();
const mkdir = vi.fn();
const renameFile = vi.fn();
const deleteFiles = vi.fn();

vi.mock('../../../hooks/useConnectedBAIClient', () => ({
  default: () => ({
    ...createMockVFolderFileClient({}),
    vfolder: {
      list_files: listFiles,
      mkdir,
      rename_file: renameFile,
      delete_files: deleteFiles,
    },
  }),
}));

const list = (...items: Array<ReturnType<typeof entry>>) =>
  listFiles.mockResolvedValue({ items });

const renderExplorer = () => {
  const ref = React.createRef<BAIFileExplorerRef>();
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const tree = (isShown: boolean) => (
    <QueryClientProvider client={client}>
      <BAIApp>
        {isShown && (
          <BAIFileExplorer
            ref={ref}
            targetVFolderId={VFOLDER_ID}
            targetVFolderName="my-workspace"
            enableDelete
            enableWrite
          />
        )}
      </BAIApp>
    </QueryClientProvider>
  );
  const { rerender } = render(tree(true));
  return { ref, close: () => rerender(tree(false)) };
};

/** A delete request the test ends itself, failing the given paths. */
const pendingDelete = () => {
  let end: (failedPaths?: Array<string>) => Promise<void> = async () => {};
  deleteFiles.mockImplementationOnce(
    (files: Array<string>) =>
      new Promise((resolve) => {
        end = (failedPaths = []) =>
          act(async () =>
            resolve({
              deleted: files.filter((file) => !failedPaths.includes(file)),
              failed: failedPaths.map((path) => ({
                path,
                error: { msg: 'permission_denied' },
              })),
            }),
          );
      }),
  );
  return (failedPaths?: Array<string>) => end(failedPaths);
};

type User = ReturnType<typeof userEvent.setup>;

const openDelete = async (user: User, ...names: Array<string>) => {
  for (const name of names) await user.click(await rowOf(name));
  await user.click(screen.getByRole('button', { name: 'Delete' }));
  return within(await screen.findByRole('dialog'));
};

const confirmDelete = async (
  user: User,
  dialog: Awaited<ReturnType<typeof openDelete>>,
) => {
  // One item is confirmed by its name.
  await user.type(dialog.getByRole('textbox'), 'a.txt');
  await user.click(dialog.getByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(deleteFiles).toHaveBeenCalled());
};

const files = (...names: Array<string>) =>
  list(...names.map((name) => entry(name, 'FILE', MODIFIED)));

const rowOf = async (name: string) =>
  (await screen.findByText(name)).closest('tr') as HTMLElement;

const renameTo = async (
  user: ReturnType<typeof userEvent.setup>,
  from: string,
  to: string,
) => {
  await user.click(
    within(await rowOf(from)).getByRole('button', { name: 'Rename' }),
  );
  const input = screen.getByRole('textbox', { name: 'File Name' });
  await user.clear(input);
  await user.type(input, `${to}{Enter}`);
};

const conflict = {
  statusCode: 409,
  msg: 'The path already exists.',
  message: 'The path already exists.',
};

describe('BAIFileExplorer file changes', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('lists the new name after a rename', async () => {
    const user = userEvent.setup();
    list(entry('old', 'DIRECTORY', MODIFIED));
    renameFile.mockImplementation(async () => {
      list(entry('new', 'DIRECTORY', MODIFIED));
    });
    renderExplorer();

    await renameTo(user, 'old', 'new');

    expect(await screen.findByText('new')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByText('old')).not.toBeInTheDocument(),
    );
    expect(renameFile).toHaveBeenCalledWith('./old', 'new', VFOLDER_ID);
  });

  it('shows why a rename was refused and restores the name', async () => {
    const user = userEvent.setup();
    list(entry('old', 'DIRECTORY', MODIFIED));
    renameFile.mockRejectedValue(conflict);
    renderExplorer();

    await renameTo(user, 'old', 'taken');

    expect(
      await screen.findAllByText('The path already exists.'),
    ).not.toHaveLength(0);
    expect(screen.getByText('old')).toBeInTheDocument();
    expect(screen.queryByText('taken')).not.toBeInTheDocument();
  });

  it('shows why a folder could not be created', async () => {
    const user = userEvent.setup();
    list();
    mkdir.mockRejectedValue(conflict);
    renderExplorer();

    await user.click(
      await screen.findByRole('button', { name: 'Create Folder' }),
    );
    await user.type(await screen.findByLabelText('Folder Name'), 'taken');
    await user.click(screen.getByRole('button', { name: 'Create' }));

    expect(
      await screen.findAllByText('The path already exists.'),
    ).not.toHaveLength(0);
    expect(mkdir).toHaveBeenCalledWith('./taken', VFOLDER_ID);
  });

  it('names what could not be deleted and keeps only that selected', async () => {
    const user = userEvent.setup();
    list(entry('a.txt', 'FILE', MODIFIED), entry('b.txt', 'FILE', MODIFIED));
    deleteFiles.mockImplementation(async () => {
      list(entry('b.txt', 'FILE', MODIFIED));
      return {
        deleted: ['./a.txt'],
        failed: [{ path: './b.txt', error: { msg: 'permission_denied' } }],
      };
    });
    renderExplorer();

    await user.click(await rowOf('a.txt'));
    await user.click(await rowOf('b.txt'));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    const confirm = within(await screen.findByRole('dialog'));
    await user.type(confirm.getByRole('textbox'), 'Delete');
    await user.click(confirm.getByRole('button', { name: 'Delete' }));

    await screen.findByText('Action execution failed');
    const report = within(
      screen.getByText('permission_denied').closest('table') as HTMLElement,
    );
    expect(report.getByText('b.txt')).toBeInTheDocument();
    expect(report.getByText('permission_denied')).toBeInTheDocument();
    expect(report.queryByText('a.txt')).not.toBeInTheDocument();
    expect(deleteFiles).toHaveBeenCalledWith(
      ['./a.txt', './b.txt'],
      VFOLDER_ID,
    );
    await waitFor(() => expect(listFiles).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(
        screen.queryByRole('checkbox', { name: /a\.txt/ }),
      ).not.toBeInTheDocument(),
    );
    expect(screen.getByText(/1 selected/i)).toBeInTheDocument();
  });

  it('keeps an unnamable entry checked over a refetch', async () => {
    const user = userEvent.setup();
    const unnamable = () => ({
      ...entry('bad\uFFFD', 'FILE', MODIFIED),
      invalid_name: true,
    });
    list(unnamable());
    const { ref } = renderExplorer();

    await user.click(await rowOf('bad\uFFFD'));
    list(entry('a.txt', 'FILE', MODIFIED), unnamable());
    await act(async () => ref.current?.refetch());
    await screen.findByText('a.txt');

    const row = await rowOf('bad\uFFFD');
    expect(within(row).getByRole('checkbox')).toBeChecked();
    expect(screen.getByText(/1 selected/i)).toBeInTheDocument();

    await user.click(row);
    expect(within(row).getByRole('checkbox')).not.toBeChecked();
    expect(screen.queryByText(/selected/i)).not.toBeInTheDocument();
  });

  it('sends no rename to the same name or with a slash', async () => {
    const user = userEvent.setup();
    list(entry('old', 'DIRECTORY', MODIFIED));
    renderExplorer();

    await renameTo(user, 'old', 'old');
    expect(
      within(await rowOf('old')).getByRole('button', { name: 'Rename' }),
    ).toBeInTheDocument();

    await renameTo(user, 'old', 'a/b');
    expect(
      await screen.findByText(/must not contain path separators/),
    ).toBeInTheDocument();
    expect(renameFile).not.toHaveBeenCalled();
  });

  it('restores the name when the extension change is cancelled', async () => {
    const user = userEvent.setup();
    files('a.txt');
    renderExplorer();

    await renameTo(user, 'a.txt', 'a.md');
    await user.click(await screen.findByRole('button', { name: 'Cancel' }));

    expect(
      within(await rowOf('a.txt')).getByRole('button', { name: 'Rename' }),
    ).toBeInTheDocument();
    expect(renameFile).not.toHaveBeenCalled();
  });

  it('creates no folder from a name with a slash', async () => {
    const user = userEvent.setup();
    list();
    renderExplorer();

    await user.click(
      await screen.findByRole('button', { name: 'Create Folder' }),
    );
    await user.type(await screen.findByLabelText('Folder Name'), 'a/b');
    await user.click(screen.getByRole('button', { name: 'Create' }));

    expect(
      await screen.findByText(/must not contain path separators/),
    ).toBeInTheDocument();
    expect(mkdir).not.toHaveBeenCalled();
  });

  it('stays open until its deletion ends', async () => {
    const user = userEvent.setup();
    files('a.txt');
    const end = pendingDelete();
    renderExplorer();

    const dialog = await openDelete(user, 'a.txt');
    await confirmDelete(user, dialog);
    await user.click(dialog.getByRole('button', { name: 'Cancel' }));
    await user.keyboard('{Escape}');

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await end();
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('names the failures after the explorer is closed', async () => {
    const user = userEvent.setup();
    files('a.txt');
    const end = pendingDelete();
    const { close } = renderExplorer();

    await confirmDelete(user, await openDelete(user, 'a.txt'));
    close();
    await end(['./a.txt']);

    expect(
      await screen.findAllByText(/a\.txt: permission_denied/),
    ).not.toHaveLength(0);
  });
});
