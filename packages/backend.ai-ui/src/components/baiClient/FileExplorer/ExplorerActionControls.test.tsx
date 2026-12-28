import { createMockVFolderFileClient } from '../../../tests/mockVFolderFileTree';
import { FolderInfoContext } from './BAIFileExplorer';
import ExplorerActionControls from './ExplorerActionControls';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

const VFOLDER_ID = '11111111-1111-1111-1111-111111111111';

const message = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('../../../app-shim', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../app-shim')>()),
  App: { useApp: () => ({ message, modal: { confirm: vi.fn() } }) },
}));

const mockClient = createMockVFolderFileClient({ [VFOLDER_ID]: { '.': [] } });
vi.mock('../../provider/BAIClientProvider/hooks/useConnectedBAIClient', () => ({
  default: () => mockClient,
}));

const deferred = () => {
  let resolve!: (value: unknown) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<unknown>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

// `start` makes the dialog's request hang until the test settles it.
const dialogs = [
  {
    dialog: 'Create Folder',
    field: /Folder Name/,
    text: 'fresh-folder',
    result: {},
    start: (request: Promise<unknown>) =>
      vi.spyOn(mockClient.vfolder, 'mkdir').mockReturnValue(request as never),
  },
  {
    dialog: 'Create File',
    field: /File Name/,
    text: 'fresh.txt',
    result: 'https://storage.test/upload',
    start: (request: Promise<unknown>) => {
      vi.spyOn(mockClient.vfolder, 'list_files').mockResolvedValue({
        items: [],
      } as never);
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }));
      const createUploadSession = vi.fn().mockReturnValue(request);
      Object.assign(mockClient.vfolder, {
        create_upload_session: createUploadSession,
      });
      return createUploadSession;
    },
  },
];

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  message.success.mockReset();
  message.error.mockReset();
});

// A dialog that blocks closing has the `alertdialog` role.
const openDialog = () =>
  screen.queryByRole('dialog') ?? screen.queryByRole('alertdialog');

describe.each(dialogs)(
  'ExplorerActionControls: $dialog dialog (#11799)',
  ({ dialog, field, text, result, start }) => {
    const openAndSubmit = async () => {
      const user = userEvent.setup();
      const request = deferred();
      const send = start(request.promise);
      const onRequestClose = vi.fn();
      render(
        <QueryClientProvider client={new QueryClient()}>
          <FolderInfoContext.Provider
            value={{
              targetVFolderId: VFOLDER_ID,
              targetVFolderName: 'my-workspace',
              currentPath: '.',
            }}
          >
            <ExplorerActionControls
              selectedFiles={[]}
              onRequestClose={onRequestClose}
              onUpload={vi.fn()}
              onDeleteFilesInBackground={vi.fn()}
              enableWrite
            />
          </FolderInfoContext.Provider>
        </QueryClientProvider>,
      );
      await user.click(screen.getByRole('button', { name: dialog }));
      const input = await screen.findByRole('textbox', { name: field });
      await user.type(input, text);
      await user.click(screen.getByRole('button', { name: 'Create' }));
      await waitFor(() => expect(send).toHaveBeenCalled());
      return { user, request, onRequestClose };
    };

    it('closes after a successful save', async () => {
      const { request, onRequestClose } = await openAndSubmit();
      await act(async () => request.resolve(result));

      await waitFor(() => expect(openDialog()).toBeNull());
      expect(onRequestClose).toHaveBeenCalledTimes(1);
    });

    it('keeps the input and shows the error when the save fails', async () => {
      const { request, onRequestClose } = await openAndSubmit();
      await act(async () => request.reject(new Error('quota exceeded')));

      await waitFor(() =>
        expect(message.error).toHaveBeenCalledWith('quota exceeded'),
      );
      expect(openDialog()).not.toBeNull();
      expect(screen.getByRole('textbox')).toHaveValue(text);
      expect(onRequestClose).not.toHaveBeenCalled();
    });

    // Only Create File blocks closing while it saves.
    it.runIf(dialog === 'Create File')(
      'cannot be cancelled while saving',
      async () => {
        const { user } = await openAndSubmit();
        const cancelButton = screen.getByRole('button', { name: 'Cancel' });
        await waitFor(() => expect(cancelButton).toBeDisabled());
        await user.click(cancelButton);
        await user.keyboard('{Escape}');
        expect(openDialog()).not.toBeNull();
        expect(screen.getByRole('textbox')).toHaveValue(text);
      },
    );

    it.skipIf(dialog === 'Create File').each(['succeeds', 'fails'])(
      'stays closed when cancelled before the save %s',
      async (outcome) => {
        const { user, request } = await openAndSubmit();
        await user.click(screen.getByRole('button', { name: 'Cancel' }));
        await waitFor(() => expect(openDialog()).toBeNull());

        await act(async () => {
          if (outcome === 'succeeds') request.resolve(result);
          else request.reject(new Error('quota exceeded'));
        });
        await waitFor(() =>
          expect(
            outcome === 'succeeds' ? message.success : message.error,
          ).toHaveBeenCalled(),
        );
        expect(openDialog()).toBeNull();
      },
    );
  },
);
