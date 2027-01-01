import DragAndDrop from './DragAndDrop';
import type { RcFile } from './hooks';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const showError = vi.fn();

vi.mock('../../../app-shim', () => ({
  App: { useApp: () => ({ message: { error: showError } }) },
}));

const fileEntry = (fullPath: string) => ({
  isFile: true,
  isDirectory: false,
  fullPath,
  file: (resolve: (file: File) => void) =>
    resolve(new File(['content'], fullPath.split('/').pop()!)),
});

/** A directory that gives at most 100 entries at a time, as Chrome does. */
const directoryEntry = (fullPath: string, children: Array<unknown>) => ({
  isFile: false,
  isDirectory: true,
  fullPath,
  createReader: () => {
    let read = 0;
    return {
      readEntries: (resolve: (entries: Array<unknown>) => void) => {
        const batch = children.slice(read, read + 100);
        read += batch.length;
        setTimeout(() => resolve(batch));
      },
    };
  },
});

const drop = (entries: Array<unknown>, files: Array<File> = []) => {
  const onUpload = vi.fn();
  const onDragEnd = vi.fn();
  const { unmount } = render(
    <DragAndDrop onUpload={onUpload} onDragEnd={onDragEnd} />,
  );
  fireEvent.drop(
    screen
      .getByTestId('folder-explorer-drop-overlay')
      .querySelector('.bai-file-explorer-dropzone')!,
    {
      dataTransfer: {
        items: entries.map((entry) => ({
          kind: 'file',
          webkitGetAsEntry: () => entry,
        })),
        files,
        types: ['Files'],
      },
    },
  );
  return { onUpload, onDragEnd, unmount };
};

const uploaded = (onUpload: ReturnType<typeof vi.fn>) =>
  onUpload.mock.calls[0][0].map(
    (file: RcFile) => file.webkitRelativePath || file.name,
  );

describe('DragAndDrop', () => {
  beforeEach(() => {
    showError.mockReset();
  });

  it('uploads the files of a dropped folder with their paths', async () => {
    const { onUpload, unmount } = drop([
      directoryEntry('/docs', [
        fileEntry('/docs/a.txt'),
        directoryEntry('/docs/sub', [fileEntry('/docs/sub/b.txt')]),
        directoryEntry('/docs/empty', []),
      ]),
    ]);
    // The overlay closes while the folder is still being read.
    unmount();

    await waitFor(() => expect(onUpload).toHaveBeenCalledTimes(1));
    expect(uploaded(onUpload)).toEqual(['docs/a.txt', 'docs/sub/b.txt']);
  });

  it('uploads files dropped together with a folder once', async () => {
    const { onUpload } = drop(
      [
        fileEntry('/loose.txt'),
        directoryEntry('/docs', [fileEntry('/docs/a.txt')]),
      ],
      [new File(['content'], 'loose.txt'), new File([], 'docs')],
    );

    await waitFor(() => expect(onUpload).toHaveBeenCalled());
    expect(uploaded(onUpload)).toEqual(['loose.txt', 'docs/a.txt']);
    expect(onUpload).toHaveBeenCalledTimes(1);
  });

  it('reads a folder of more than one batch to its end', async () => {
    const { onUpload } = drop([
      directoryEntry(
        '/many',
        Array.from({ length: 250 }, (_, i) => fileEntry(`/many/${i}`)),
      ),
    ]);

    await waitFor(() => expect(onUpload).toHaveBeenCalled());
    expect(onUpload.mock.calls[0][0]).toHaveLength(250);
  });

  it('leaves a drop of files alone to the file input', async () => {
    const files = [new File(['content'], 'a.txt')];
    const { onUpload, onDragEnd } = drop([fileEntry('/a.txt')], files);

    await waitFor(() => expect(onDragEnd).toHaveBeenCalled());
    expect(onUpload).toHaveBeenCalledTimes(1);
    expect(onUpload.mock.calls[0][0]).toEqual(files);
  });

  it('shows why a folder cannot be read and uploads nothing', async () => {
    const { onUpload } = drop([
      {
        ...directoryEntry('/docs', []),
        createReader: () => ({
          readEntries: (_: unknown, reject: (error: Error) => void) =>
            reject(new Error('not readable')),
        }),
      },
    ]);

    await waitFor(() => expect(showError).toHaveBeenCalledWith('not readable'));
    expect(onUpload).not.toHaveBeenCalled();
  });
});
