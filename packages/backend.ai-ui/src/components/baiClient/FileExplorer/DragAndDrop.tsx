/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 `DragAndDrop` — the upload overlay shown while files are dragged over the
 folder explorer. Astryx `FileInput mode="dropzone"` is a file PICKER here, not
 a transport: it hands the `File[]` to `uploadFiles` (tus) through `onChange`.

 PILOT-DECISION — antd's `directory` is DROPPED; `FileInput` has no equivalent.
 It reads `dataTransfer.files` only, where a folder is one nameless-content file,
 so a drop that holds a folder is read here instead. Picking a folder is the
 "Upload Folder" action's.

 The overlay's z-index is a context-local literal, not a rung on `BAI_Z_INDEX`
 (`src/styles/zIndexLadder.ts`): it stacks over the explorer body, not the window.
*/
import { App } from '../../../app-shim';
import { useBAIi18n } from '../../../hooks/useBAIi18n';
import useErrorMessageResolver from '../../../hooks/useErrorMessageResolver';
import BAIFileInput from '../../BAIFileInput';
import './DragAndDrop.css';
import type { RcFile } from './hooks';
import { useRef } from 'react';
import { createPortal } from 'react-dom';

interface DragAndDropProps {
  /** Hands the drop to the explorer's duplicate-aware upload path. */
  onUpload: (files: Array<RcFile>) => void;
  /** Optional container element for portal rendering */
  portalContainer?: HTMLElement | null;
  /** Dismisses the overlay once the drag is over. */
  onDragEnd?: () => void;
}

/** Every file below a dropped entry, with the path a folder pick gives it. */
const readEntry = async (entry: FileSystemEntry): Promise<Array<RcFile>> => {
  if (entry.isFile) {
    const file = await new Promise<File>((resolve, reject) =>
      (entry as FileSystemFileEntry).file(resolve, reject),
    );
    const relativePath = entry.fullPath.replace(/^\//, '');
    // A file dropped on its own has no relative path, as a picked one.
    if (relativePath.includes('/')) {
      Object.defineProperty(file, 'webkitRelativePath', {
        value: relativePath,
      });
    }
    return [file as RcFile];
  }
  const reader = (entry as FileSystemDirectoryEntry).createReader();
  const children: Array<FileSystemEntry> = [];
  // One call gives a part of the directory; the empty one ends it.
  let batch: Array<FileSystemEntry>;
  do {
    batch = await new Promise<Array<FileSystemEntry>>((resolve, reject) =>
      reader.readEntries(resolve, reject),
    );
    children.push(...batch);
  } while (batch.length > 0);
  return (await Promise.all(children.map(readEntry))).flat();
};

const DragAndDrop: React.FC<DragAndDropProps> = ({
  onUpload,
  portalContainer,
  onDragEnd,
}) => {
  'use memo';
  const { t } = useBAIi18n();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const lastFileListRef = useRef<Array<RcFile>>([]);

  const overlay = (
    <div
      data-testid="folder-explorer-drop-overlay"
      // Deferred on purpose: `drop` is discrete priority, so closing during
      // the dispatch flushes synchronously and unmounts the dropzone before
      // React reaches `FileInput`'s own handler — the file is then silently
      // lost. Waiting for the event to finish is what makes the upload run
      // (FR-3575).
      onDropCapture={(e) => {
        // Taken now: the items of a drop are gone after its event.
        const entries = Array.from(e.dataTransfer?.items ?? [])
          .map((item) => item.webkitGetAsEntry?.())
          .filter((entry): entry is FileSystemEntry => !!entry);
        if (entries.some((entry) => entry.isDirectory)) {
          // Keeps the drop from `FileInput`, and the browser from opening it.
          e.preventDefault();
          e.stopPropagation();
          Promise.all(entries.map(readEntry)).then(
            (files) => onUpload(files.flat()),
            (error: unknown) => {
              message.error(getErrorMessage(error));
            },
          );
        }
        setTimeout(() => onDragEnd?.(), 0);
      }}
      style={{
        position: 'absolute',
        inset: 0,
        // Astryx publishes no z-index token scale, and a var() with a fallback
        // would win forever (P19); the overlay is portalled over the explorer
        // body, not into the top layer.
        zIndex: 1001,
        backdropFilter: 'blur(4px)',
      }}
    >
      <BAIFileInput
        mode="dropzone"
        // `FileInput` spreads unknown props onto its hidden <input>, so a
        // data-testid cannot reach the drop area — `controlClassName` can, and both
        // e2e and `DragAndDrop.css` need a repo-owned handle on it (never an
        // `astryx-*` class).
        controlClassName="bai-file-explorer-dropzone"
        // The caption lives INSIDE the drop area (`placeholder`), not above it
        // on top of the explorer title (FR-3575).
        aria-label={t('comp:FileExplorer.DragAndDropDesc')}
        placeholder={t('comp:FileExplorer.DragAndDropDesc')}
        isMultiple
        value={null}
        onChange={(files) => {
          const fileList = (
            Array.isArray(files) ? files : files ? [files] : []
          ) as Array<RcFile>;
          if (fileList !== lastFileListRef.current) {
            onUpload(fileList);
          }
          lastFileListRef.current = fileList;
        }}
        // `controlStyle` lands on the dropzone element, so the drop area itself fills
        // the overlay — the Field wrapper it sits in has no height of its own.
        controlStyle={{ position: 'absolute', inset: 0 }}
      />
    </div>
  );

  return portalContainer ? createPortal(overlay, portalContainer) : overlay;
};

export default DragAndDrop;
