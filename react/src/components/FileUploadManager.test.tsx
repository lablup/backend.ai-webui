/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import FileUploadManager, {
  type RcFile,
  useFileUploadManager,
} from './FileUploadManager';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createStore, Provider } from 'jotai';

vi.mock('react-i18next', () => {
  const t = (key: string) => key;
  return {
    useTranslation: () => ({ t, i18n: { language: 'en' }, ready: true }),
    // BUI's locale module runs `i18n.use(initReactI18next).init()` on import.
    initReactI18next: { type: '3rdParty', init: () => {} },
  };
});

const createUploadSession = vi.hoisted(() => vi.fn());
const setting = vi.hoisted(() => ({ maxConcurrentUploads: 2 }));

vi.mock('../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks')>()),
  useSuspendedBackendaiClient: () => ({}),
}));
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useConnectedBAIClient: () => ({
    vfolder: { create_upload_session: createUploadSession },
  }),
}));
vi.mock('../hooks/useBAINotification', () => ({
  useSetBAINotification: () => ({
    upsertNotification: vi.fn(),
    closeNotification: vi.fn(),
  }),
}));
vi.mock('../hooks/useBAISetting', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useBAISetting')>()),
  useBAISettingUserState: () => [setting.maxConcurrentUploads, vi.fn()],
}));
vi.mock('./FolderExplorerOpener', () => ({
  useFolderExplorerOpener: () => ({ generateFolderPath: () => '/data' }),
}));

const fileOf = (name: string) => new File(['x'], name) as RcFile;

describe('FileUploadManager', () => {
  beforeEach(() => {
    createUploadSession.mockReset();
    setting.maxConcurrentUploads = 2;
  });

  it('applies a changed limit to the uploads already running', async () => {
    createUploadSession.mockImplementation(() => new Promise(() => {}));
    const store = createStore();
    const { result, rerender } = renderHook(
      () => useFileUploadManager('folder-1', 'my-folder'),
      {
        wrapper: ({ children }) => (
          <Provider store={store}>
            <FileUploadManager />
            {children}
          </Provider>
        ),
      },
    );
    const upload = (names: string[]) =>
      act(() => result.current.uploadFiles(names.map(fileOf), 'folder-1', ''));

    await upload(['a', 'b', 'c']);
    await waitFor(() => expect(createUploadSession).toHaveBeenCalledTimes(2));

    setting.maxConcurrentUploads = 4;
    rerender();
    await upload(['d', 'e', 'f']);
    await waitFor(() => expect(createUploadSession).toHaveBeenCalledTimes(4));
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(createUploadSession).toHaveBeenCalledTimes(4);
  });

  it('counts files of separate requests against one concurrency limit', async () => {
    const finishUploads: Array<() => void> = [];
    createUploadSession.mockImplementation(
      () =>
        new Promise((_resolve, reject) => {
          finishUploads.push(() => reject(new Error('stopped')));
        }),
    );
    const store = createStore();
    const { result } = renderHook(
      () => useFileUploadManager('folder-1', 'my-folder'),
      {
        wrapper: ({ children }) => (
          <Provider store={store}>
            <FileUploadManager />
            {children}
          </Provider>
        ),
      },
    );
    const startedFiles = () =>
      createUploadSession.mock.calls.map(([path]) => path);

    await act(() =>
      result.current.uploadFiles([fileOf('a'), fileOf('b')], 'folder-1', ''),
    );
    await waitFor(() => expect(startedFiles()).toEqual(['a', 'b']));

    await act(() =>
      result.current.uploadFiles([fileOf('c'), fileOf('d')], 'folder-1', ''),
    );
    expect(startedFiles()).toEqual(['a', 'b']);

    await act(async () => finishUploads.forEach((finish) => finish()));
    await waitFor(() => expect(startedFiles()).toEqual(['a', 'b', 'c', 'd']));
  });
});
