import {
  createMockVFolderFileClient,
  mockVFolderFile,
} from '../../../tests/mockVFolderFileTree';
import BAIFileExplorer from './BAIFileExplorer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';
import localizedFormat from 'dayjs/plugin/localizedFormat';

dayjs.extend(localizedFormat);

const VFOLDER_ID = '11111111-1111-1111-1111-111111111111';
const ORIGIN = 'https://proxy.example.com:6021';

const listFiles = vi.fn();

vi.mock('../../../hooks/useConnectedBAIClient', () => ({
  default: () => ({
    ...createMockVFolderFileClient({}),
    vfolder: { list_files: listFiles },
  }),
}));

const renderExplorer = (
  props: Partial<React.ComponentProps<typeof BAIFileExplorer>> = {},
) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <BAIFileExplorer
        targetVFolderId={VFOLDER_ID}
        targetVFolderName="my-workspace"
        enableDownload
        enableDelete
        enableWrite
        enableUpload
        {...props}
      />
    </QueryClientProvider>,
  );
};

const rowOf = async (name: string) =>
  (await screen.findByText(name)).closest('tr') as HTMLElement;

describe('BAIFileExplorer file list', () => {
  beforeEach(() => {
    listFiles.mockReset();
  });

  it('shows the name, size and modified time of each entry', async () => {
    listFiles.mockResolvedValue({
      items: [
        mockVFolderFile('a.txt', 'FILE', '2026-07-21T14:02:00'),
        mockVFolderFile('models', 'DIRECTORY', '2026-07-22T09:30:00'),
      ],
    });
    renderExplorer();

    const file = await rowOf('a.txt');
    expect(within(file).getByText(/4\.1/)).toBeInTheDocument();
    expect(within(file).getByText(/Jul 21, 2026/)).toBeInTheDocument();
    expect(
      within(await rowOf('models')).getByText(/Jul 22, 2026/),
    ).toBeInTheDocument();
    expect(screen.queryByText('Created At')).not.toBeInTheDocument();
  });

  it('says the Storage Proxy is unreachable and loads again on refresh', async () => {
    const user = userEvent.setup();
    listFiles.mockRejectedValueOnce({
      type: 'storage-proxy-unreachable',
      origin: ORIGIN,
    });
    listFiles.mockResolvedValue({
      items: [mockVFolderFile('a.txt', 'FILE', '2026-07-21T14:02:00')],
    });
    renderExplorer();

    expect(
      await screen.findByText(
        `Could not connect to the storage proxy at ${ORIGIN}.`,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    // The button ignores clicks for a moment after a load.
    await waitFor(
      async () => {
        await user.click(screen.getByRole('button', { name: 'Refresh' }));
        expect(listFiles).toHaveBeenCalledTimes(2);
      },
      { timeout: 3000 },
    );

    expect(await screen.findByText('a.txt')).toBeInTheDocument();
  });

  it('shows the reason the server gave', async () => {
    listFiles.mockRejectedValue({
      statusCode: 403,
      msg: 'permission_denied',
      error_code: 'storage-proxy-file_read_forbidden',
    });
    renderExplorer();

    expect(
      await screen.findByText('Could not list the files.'),
    ).toBeInTheDocument();
    expect(screen.getByText(/permission_denied/)).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('does not enter a link or a name the server cannot take', async () => {
    const user = userEvent.setup();
    listFiles.mockResolvedValue({
      items: [
        mockVFolderFile('link', 'OTHER', '2026-07-21T14:02:00'),
        {
          ...mockVFolderFile('broken', 'DIRECTORY', '2026-07-21T14:02:00'),
          invalid_name: true,
        },
      ],
    });
    renderExplorer();

    await user.click(await screen.findByText('broken'));
    expect(listFiles).toHaveBeenCalledTimes(1);

    const link = await rowOf('link');
    expect(
      within(link).getByRole('button', { name: 'Rename' }),
    ).toBeInTheDocument();
    await user.click(
      within(link).getByRole('button', { name: 'More actions' }),
    );
    expect(screen.getByRole('menuitem', { name: 'Download' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await user.keyboard('{Escape}');

    const broken = await rowOf('broken');
    expect(
      within(broken).queryByRole('button', { name: 'Rename' }),
    ).not.toBeInTheDocument();
    await user.click(
      within(broken).getByRole('button', { name: 'More actions' }),
    );
    expect(
      screen.getAllByRole('menuitem', { name: 'Delete' }).at(-1),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('selects names that read the same one by one', async () => {
    const user = userEvent.setup();
    const broken = (size: number) => ({
      ...mockVFolderFile('b\uFFFD', 'FILE', '2026-07-21T14:02:00'),
      size,
      invalid_name: true,
    });
    listFiles.mockResolvedValue({ items: [broken(1), broken(2)] });
    renderExplorer();
    await screen.findAllByText('b\uFFFD');
    const [, first, second] = screen.getAllByRole('checkbox');

    await user.click(first);

    expect(first).toBeChecked();
    expect(second).not.toBeChecked();
  });

  it('turns "Create File" on with upload alone', async () => {
    listFiles.mockResolvedValue({ items: [] });
    renderExplorer({ enableWrite: false });

    expect(
      await screen.findByRole('button', { name: 'Create File' }),
    ).not.toHaveAttribute('aria-disabled', 'true');
    expect(
      screen.getByRole('button', { name: 'Create Folder' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });
});
