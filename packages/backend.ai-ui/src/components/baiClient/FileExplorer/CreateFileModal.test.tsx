import { message } from '../../../app-shim';
import CreateFileModal from './CreateFileModal';
import { FolderInfoContext } from './FolderInfoContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const saveFile = vi.fn();

vi.mock('../../../hooks/useConnectedBAIClient', () => ({
  default: () => ({ vfolder: { save_file: saveFile } }),
}));

const createFile = async (name: string) => {
  const user = userEvent.setup();
  const onRequestClose = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <FolderInfoContext
        value={{
          targetVFolderId: 'folder-id',
          targetVFolderName: 'workspace',
          currentPath: './sub',
        }}
      >
        <CreateFileModal open onRequestClose={onRequestClose} />
      </FolderInfoContext>
    </QueryClientProvider>,
  );
  await user.type(await screen.findByLabelText('File Name'), name);
  await user.click(screen.getByRole('button', { name: 'Create' }));
  return { onRequestClose };
};

describe('CreateFileModal', () => {
  beforeEach(() => {
    saveFile.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates an empty file without asking to overwrite', async () => {
    saveFile.mockResolvedValue(undefined);
    const success = vi.spyOn(message, 'success');

    const { onRequestClose } = await createFile('a.txt');

    await vi.waitFor(() => expect(onRequestClose).toHaveBeenCalledWith(true));
    expect(success).toHaveBeenCalled();
    expect(saveFile).toHaveBeenCalledTimes(1);
    const [path, content, ...rest] = saveFile.mock.calls[0];
    expect(path).toBe('./sub/a.txt');
    expect(content.size).toBe(0);
    expect(rest).toEqual(['folder-id']);
  });

  it('shows why a name that exists is refused and stays open', async () => {
    saveFile.mockRejectedValue({
      isError: true,
      statusCode: 409,
      msg: 'the path exists',
    });
    const error = vi.spyOn(message, 'error');

    const { onRequestClose } = await createFile('a.txt');

    await vi.waitFor(() =>
      expect(error).toHaveBeenCalledWith('the path exists'),
    );
    expect(onRequestClose).not.toHaveBeenCalled();
  });
});
