import BAIFileExplorer from './BAIFileExplorer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';

const VFOLDER_ID = '11111111-1111-1111-1111-111111111111';
const NOTICE = 'File browsing in folders is not supported on this server yet.';

let mockListFiles = vi.fn();

vi.mock('../../provider/BAIClientProvider/hooks/useConnectedBAIClient', () => ({
  default: () => ({ vfolder: { list_files: mockListFiles } }),
}));

const renderExplorer = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <BAIFileExplorer
        targetVFolderId={VFOLDER_ID}
        targetVFolderName="my-workspace"
        enableWrite
        enableUpload
        enableDownload
        enableDelete
      />
    </QueryClientProvider>,
  );
};

describe('BAIFileExplorer on a server without the folder file API', () => {
  it('shows the notice and disables the file actions on 404', async () => {
    mockListFiles = vi.fn().mockRejectedValue({ statusCode: 404 });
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
});
