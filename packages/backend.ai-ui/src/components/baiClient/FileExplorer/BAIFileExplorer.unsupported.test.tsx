import BAIFileExplorer from './BAIFileExplorer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';

const VFOLDER_ID = '11111111-1111-1111-1111-111111111111';
const NOTICE = 'File browsing in folders is not supported on this server yet.';

const UNSUPPORTED = {
  statusCode: 404,
  error_code: 'route_dispatch_not-found',
};

let mockListFiles = vi.fn();

vi.mock('../../provider/BAIClientProvider/hooks/useConnectedBAIClient', () => ({
  default: () => ({ vfolder: { list_files: mockListFiles } }),
}));

const explorer = (vfolderId: string) => (
  <BAIFileExplorer
    targetVFolderId={vfolderId}
    targetVFolderName="my-workspace"
    enableWrite
    enableUpload
    enableDownload
    enableDelete
  />
);

const renderExplorer = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrap = (vfolderId: string) => (
    <QueryClientProvider client={queryClient}>
      {explorer(vfolderId)}
    </QueryClientProvider>
  );
  const { rerender } = render(wrap(VFOLDER_ID));
  return { showFolder: (vfolderId: string) => rerender(wrap(vfolderId)) };
};

describe('BAIFileExplorer on a server without the folder file API', () => {
  it('shows the notice and disables the file actions on 404', async () => {
    mockListFiles = vi.fn().mockRejectedValue(UNSUPPORTED);
    renderExplorer();

    expect(await screen.findByText(NOTICE)).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Create Folder' }),
    ).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button', { name: 'Create File' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Upload' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('keeps the existing behavior on a 500', async () => {
    mockListFiles = vi.fn().mockRejectedValue({ statusCode: 500 });
    renderExplorer();

    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.queryByText(NOTICE)).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Create Folder' }),
    ).not.toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button', { name: 'Upload' })).not.toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('keeps the error behavior on a missing-folder 404', async () => {
    mockListFiles = vi.fn().mockRejectedValue({
      statusCode: 404,
      error_code: 'vfolder_get_not-found',
    });
    renderExplorer();

    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.queryByText(NOTICE)).not.toBeInTheDocument();
  });

  it('shows the table again after switching to a working folder', async () => {
    const OTHER_ID = '22222222-2222-2222-2222-222222222222';
    mockListFiles = vi.fn((_path: string, id: string) =>
      id === VFOLDER_ID
        ? Promise.reject(UNSUPPORTED)
        : Promise.resolve({ items: [], files: '' }),
    );
    const { showFolder } = renderExplorer();
    expect(await screen.findByText(NOTICE)).toBeInTheDocument();

    showFolder(OTHER_ID);

    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.queryByText(NOTICE)).not.toBeInTheDocument();
  });

  it('does not show the drop overlay while the notice is shown', async () => {
    mockListFiles = vi.fn().mockRejectedValue(UNSUPPORTED);
    renderExplorer();
    await screen.findByText(NOTICE);

    fireEvent.dragEnter(document);

    expect(screen.queryByText(/Drag and drop files/)).not.toBeInTheDocument();
  });
});
