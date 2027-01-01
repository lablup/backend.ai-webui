/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import '../../__test__/resizeObserver.mock.js';
import { message } from '../app-shim';
import VFolderTextFileEditorModal from './VFolderTextFileEditorModal';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const client = vi.hoisted(() => {
  const files = new Map<string, Blob>();
  return {
    files,
    vfolder: {
      read_file: vi.fn(async (path: string) => files.get(path)!),
      save_file: vi.fn(
        async (path: string, content: Blob, ..._rest: Array<unknown>) => {
          files.set(path, content);
        },
      ),
    },
  };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: () => new Promise(() => {}) },
    ready: true,
  }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

// A textarea in place of the code editor.
vi.mock('backend.ai-ui', async (importOriginal) => ({
  ...(await importOriginal<typeof import('backend.ai-ui')>()),
  useConnectedBAIClient: () => client,
  BAICodeEditor: ({
    value,
    onChange,
    editable,
  }: {
    editable?: boolean;
    value?: string;
    onChange?: (value: string) => void;
  }) => (
    <textarea
      aria-label="content"
      value={value ?? ''}
      readOnly={!editable}
      onChange={(e) => onChange?.(e.target.value)}
    />
  ),
}));

const openEditor = () => {
  const onRequestClose = vi.fn();
  const view = render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <VFolderTextFileEditorModal
        open
        targetVFolderId="folder-id"
        currentPath="./sub"
        fileInfo={{
          name: 'a.txt',
          type: 'FILE',
          size: 3,
          mode: 0o644,
          modified: '2026-01-02T03:04:05Z',
          invalid_name: false,
        }}
        onRequestClose={onRequestClose}
      />
    </QueryClientProvider>,
  );
  return { ...view, onRequestClose };
};

const edit = async (text: string) => {
  const user = userEvent.setup();
  const editor = await screen.findByRole('textbox', { name: 'content' });
  await user.clear(editor);
  if (text) await user.type(editor, text);
  await user.click(screen.getByRole('button', { name: 'button.Save' }));
};

describe('VFolderTextFileEditorModal', () => {
  beforeEach(() => {
    client.files.clear();
    client.files.set('sub/a.txt', new Blob(['old']));
    client.vfolder.save_file.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('saves over the file and shows the saved text when reopened', async () => {
    const success = vi.spyOn(message, 'success');
    const first = openEditor();

    await edit('new text');

    await waitFor(() =>
      expect(first.onRequestClose).toHaveBeenCalledWith(true),
    );
    expect(success).toHaveBeenCalled();
    expect(client.vfolder.save_file.mock.calls[0].slice(2)).toEqual([
      'folder-id',
      true,
    ]);
    first.unmount();

    openEditor();
    expect(await screen.findByRole('textbox', { name: 'content' })).toHaveValue(
      'new text',
    );
  });

  it('saves empty content as a file of size 0', async () => {
    const { onRequestClose } = openEditor();

    await edit('');

    await waitFor(() => expect(onRequestClose).toHaveBeenCalledWith(true));
    expect(client.files.get('sub/a.txt')?.size).toBe(0);
  });

  it('is read-only while saving and keeps the text of a failed save', async () => {
    const saving = Promise.withResolvers<void>();
    client.vfolder.save_file.mockReturnValueOnce(saving.promise);
    const error = vi.spyOn(message, 'error');
    const { onRequestClose } = openEditor();

    await edit('unsaved');

    const editor = screen.getByRole('textbox', { name: 'content' });
    await waitFor(() => expect(editor).toHaveAttribute('readonly'));
    saving.reject({
      isError: true,
      statusCode: 409,
      msg: 'insufficient_storage',
    });

    await waitFor(() =>
      expect(error).toHaveBeenCalledWith('insufficient_storage'),
    );
    await waitFor(() => expect(editor).not.toHaveAttribute('readonly'));
    expect(editor).toHaveValue('unsaved');
    expect(onRequestClose).not.toHaveBeenCalled();
  });
});
