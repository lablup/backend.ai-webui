import { uploadVFolderFile } from '../helper/uploadVFolderFile';
import FileUploadManager, {
  type RcFile,
  useFileUploadManager,
} from './FileUploadManager';
import { act, render, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mkdir = vi.fn();
const upsertNotification = vi.fn();
const client = { vfolder: { files: { mkdir } } };

vi.mock('../helper/uploadVFolderFile', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  uploadVFolderFile: vi.fn(),
}));
vi.mock('backend.ai-ui', () => ({
  BAILink: () => null,
  BAIText: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useConnectedBAIClient: () => client,
  useErrorMessageResolver: () => ({
    getErrorMessage: (error: { msg: string }) => error.msg,
  }),
}));
vi.mock('../hooks', () => ({ useSuspendedBackendaiClient: () => client }));
vi.mock('../hooks/useBAINotification', () => ({
  useSetBAINotification: () => ({
    upsertNotification,
    closeNotification: vi.fn(),
  }),
}));
vi.mock('../hooks/useBAISetting', () => ({
  useBAISettingUserState: () => [2],
}));
vi.mock('../hooks/useWebUIConfig', () => ({
  useEffectiveLoginConfig: () => ({ maxFileUploadSize: -1 }),
}));
vi.mock('./FolderExplorerOpener', () => ({
  useFolderExplorerOpener: () => ({ generateFolderPath: () => '/data' }),
}));

const makeFile = (name: string, relativePath = '') => {
  const file = new File(['content'], name) as RcFile;
  Object.defineProperty(file, 'webkitRelativePath', { value: relativePath });
  return file;
};

/** The uploader, beside the manager that runs its queue. */
const renderUploader = () => {
  const { result } = renderHook(
    () => useFileUploadManager('folder-1', 'Folder'),
    {
      wrapper: ({ children }) => (
        <>
          <FileUploadManager />
          {children}
        </>
      ),
    },
  );
  return result;
};

const rejected = () =>
  upsertNotification.mock.calls
    .map(([notification]) => notification)
    .find((n) => n.backgroundTask?.status === 'rejected');

describe('FileUploadManager', () => {
  beforeEach(() => {
    mkdir.mockReset().mockResolvedValue(undefined);
    upsertNotification.mockReset();
    vi.mocked(uploadVFolderFile).mockReset().mockResolvedValue(undefined);
  });

  it('makes the folders before the files and overwrites only the marked ones', async () => {
    const uploader = renderUploader();
    const marked = makeFile('a.txt', 'docs/sub/a.txt');
    const other = makeFile('b.txt');

    await act(() =>
      uploader.current.uploadFiles([marked, other], 'folder-1', 'data', [
        marked,
      ]),
    );

    await waitFor(() => expect(uploadVFolderFile).toHaveBeenCalledTimes(2));
    expect(mkdir.mock.calls.map(([, path]) => path)).toEqual([
      'data/docs',
      'data/docs/sub',
    ]);
    const options = vi
      .mocked(uploadVFolderFile)
      .mock.calls.map(([{ path, overwrite }]) => ({ path, overwrite }));
    expect(options).toEqual(
      expect.arrayContaining([
        { path: 'data/docs/sub/a.txt', overwrite: true },
        { path: 'data/b.txt', overwrite: false },
      ]),
    );
  });

  it('names the failed files with their reason, once per reason', async () => {
    mkdir.mockRejectedValue({ statusCode: 403, msg: 'permission_denied' });
    vi.mocked(uploadVFolderFile).mockImplementation(async ({ path }) => {
      if (path.endsWith('taken.txt')) throw { msg: 'the path exists' };
    });
    const uploader = renderUploader();

    await act(() =>
      uploader.current.uploadFiles(
        [
          makeFile('a.txt', 'docs/a.txt'),
          makeFile('b.txt', 'docs/b.txt'),
          makeFile('taken.txt'),
          makeFile('ok.txt'),
        ],
        'folder-1',
        '.',
      ),
    );

    await waitFor(() => expect(rejected()).toBeDefined());
    const { container } = render(rejected().extraDescription);
    expect(container.textContent?.split('\n').sort()).toEqual([
      'docs/a.txt, docs/b.txt: permission_denied',
      'taken.txt: the path exists',
    ]);
    expect(
      vi.mocked(uploadVFolderFile).mock.calls.map(([{ path }]) => path),
    ).toEqual(['./taken.txt', './ok.txt']);
  });
});
