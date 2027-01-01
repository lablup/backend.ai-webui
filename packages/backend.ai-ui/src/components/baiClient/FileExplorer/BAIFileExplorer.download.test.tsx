import { message } from '../../../app-shim';
import {
  createMockVFolderFileClient,
  mockVFolderFile,
} from '../../../tests/mockVFolderFileTree';
import BAIFileExplorer from './BAIFileExplorer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const VFOLDER_ID = '11111111-1111-1111-1111-111111111111';
const ADDRESS = 'https://proxy.example.com:6021/v1/archives?token=secret';

const listFiles = vi.fn();
const downloadURL = vi.fn();

vi.mock('../../../hooks/useConnectedBAIClient', () => ({
  default: () => ({
    ...createMockVFolderFileClient({}),
    vfolder: { list_files: listFiles, download_url: downloadURL },
  }),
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
        enableDownload
      />
    </QueryClientProvider>,
  );
};

const rowOf = async (name: string) =>
  (await screen.findByText(name)).closest('tr') as HTMLElement;

describe('BAIFileExplorer download', () => {
  let user: ReturnType<typeof userEvent.setup>;
  let handed: Array<string>;
  let success: ReturnType<typeof vi.spyOn>;
  let failure: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    user = userEvent.setup();
    handed = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      handed.push(this.href);
    });
    success = vi.spyOn(message, 'success');
    failure = vi.spyOn(message, 'error');
    downloadURL.mockReset();
    downloadURL.mockResolvedValue(ADDRESS);
    listFiles.mockReset();
    listFiles.mockImplementation(async (path: string) => ({
      items:
        path === '.'
          ? [mockVFolderFile('하위', 'DIRECTORY', '2026-07-22T09:30:00')]
          : [
              mockVFolderFile('a#1.txt', 'FILE', '2026-07-21T14:02:00'),
              mockVFolderFile('models', 'DIRECTORY', '2026-07-22T09:30:00'),
            ],
    }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const openSubfolder = async () => {
    renderExplorer();
    await user.click(await screen.findByText('하위'));
    await screen.findByText('a#1.txt');
  };

  const downloadRow = async (name: string) => {
    await user.click(
      within(await rowOf(name)).getByRole('button', { name: 'More actions' }),
    );
    await user.click(screen.getByRole('menuitem', { name: 'Download' }));
  };

  it('downloads a file of a row as it is', async () => {
    await openSubfolder();

    await downloadRow('a#1.txt');

    await waitFor(() => expect(handed).toEqual([ADDRESS]));
    expect(downloadURL).toHaveBeenCalledWith(
      ['하위/a#1.txt'],
      VFOLDER_ID,
      false,
    );
    expect(success).toHaveBeenCalledWith(
      'File "a#1.txt" download has started.',
    );
  });

  it('downloads a folder of a row as a zip and names it so', async () => {
    await openSubfolder();

    await downloadRow('models');

    await waitFor(() => expect(handed).toEqual([ADDRESS]));
    expect(downloadURL).toHaveBeenCalledWith(['하위/models'], VFOLDER_ID, true);
    expect(success).toHaveBeenCalledWith(
      'File "models.zip" download has started.',
    );
  });

  it('downloads every selected entry with one address', async () => {
    await openSubfolder();
    const [all] = screen.getAllByRole('checkbox');
    await user.click(all);

    await user.click(screen.getByRole('button', { name: 'Download' }));

    await waitFor(() => expect(handed).toEqual([ADDRESS]));
    expect(downloadURL).toHaveBeenCalledWith(
      ['하위/a#1.txt', '하위/models'],
      VFOLDER_ID,
      true,
    );
  });

  it('says why a download is refused and starts none', async () => {
    downloadURL.mockRejectedValue({ message: 'No download permission' });
    await openSubfolder();

    await downloadRow('a#1.txt');

    await waitFor(() =>
      expect(failure).toHaveBeenCalledWith('No download permission'),
    );
    expect(handed).toEqual([]);
  });
});
