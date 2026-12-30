import { App } from '../../../app-shim';
import { initiateDownload } from '../../../helper';
import { useTanMutation } from '../../../helper/reactQueryAlias';
import { useToggle } from '../../../hooks';
import { useBAIBreakpoint } from '../../../hooks/useBAIBreakpoint';
import { useBAIi18n } from '../../../hooks/useBAIi18n';
import BAIButton from '../../BAIButton';
import BAIFlex from '../../BAIFlex';
import BAISelectionLabel from '../../BAISelectionLabel';
import BAIUnmountAfterClose from '../../BAIUnmountAfterClose';
import useConnectedBAIClient from '../../provider/BAIClientProvider/hooks/useConnectedBAIClient';
import { VFolderFile } from '../../provider/BAIClientProvider/types';
import { FolderInfoContext } from './BAIFileExplorer';
import CreateDirectoryModal from './CreateDirectoryModal';
import CreateFileModal from './CreateFileModal';
import DeleteSelectedItemsModal, {
  DeleteSelectedItemsModalProps,
} from './DeleteSelectedItemsModal';
import { useDownloadErrorMessage, type RcFile } from './hooks';
import { DropdownMenu } from '@lablup/ui-common/DropdownMenu';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { useTheme } from '@lablup/ui-common/theme';
import {
  DownloadIcon,
  FilePlus,
  FolderPlus,
  Trash2,
  Upload as UploadIcon,
} from 'lucide-react';
import { use, useRef } from 'react';

interface ExplorerActionControlsProps {
  selectedFiles: Array<VFolderFile>;
  onRequestClose: (
    success: boolean,
    modifiedItems?: Array<VFolderFile>,
  ) => void;
  /** Hands the pick to the explorer's duplicate-aware upload path. */
  onUpload: (files: Array<RcFile>) => void;
  onDeleteFilesInBackground: DeleteSelectedItemsModalProps['onDeleteFilesInBackground'];
  onClearSelection?: () => void;
  enableDownload?: boolean;
  enableDelete?: boolean;
  // Gates "Create Folder" / "Create File".
  enableCreate?: boolean;
  // Gates the upload entry points. "Create File" also needs it: it writes
  // through the upload API.
  enableUpload?: boolean;
  /** Shown on the actions that are off instead of the default text. */
  disabledReason?: string;
  // 'directoryPicker' keeps only the directory-relevant actions (create
  // folder); file creation and upload entry points are hidden entirely
  // instead of rendered disabled.
  mode?: 'explorer' | 'directoryPicker';
  // Fired with the new folder's name right after a successful mkdir, in
  // addition to onRequestClose(true).
  onFolderCreated?: (folderName: string) => void;
  // onClickRefresh?: (key: string) => void;
  extra?: React.ReactNode;
}

const ExplorerActionControls: React.FC<ExplorerActionControlsProps> = ({
  selectedFiles,
  onRequestClose,
  onUpload,
  onDeleteFilesInBackground,
  onClearSelection,
  enableDownload = false,
  enableDelete = false,
  enableCreate = false,
  enableUpload = false,
  disabledReason,
  mode = 'explorer',
  onFolderCreated,
  extra,
}) => {
  const { t } = useBAIi18n();
  // ADR 0020 R3: Astryx `useMediaQuery` returns `false` on first render,
  // which would make every label here flash in and out.
  const { lg } = useBAIBreakpoint();
  const { token } = useTheme();
  const { message } = App.useApp();
  const getDownloadErrorMessage = useDownloadErrorMessage();
  const { targetVFolderId, targetVFolderName, currentPath } =
    use(FolderInfoContext);
  const baiClient = useConnectedBAIClient();
  // `set`, not `toggle`: the menu reports one change twice (Q-28), and a create
  // dialog reports its close again when a save ends after Cancel (#11799).
  const [openUploadDropdown, { set: setUploadDropdownOpen }] = useToggle(false);
  const [openCreateModal, { set: setCreateModalOpen }] = useToggle(false);
  const [openCreateFileModal, { set: setCreateFileModalOpen }] =
    useToggle(false);
  const [openDeleteModal, { toggle: toggleDeleteModal }] = useToggle(false);
  const lastFileListRef = useRef<Array<RcFile>>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const directoryInputRef = useRef<HTMLInputElement>(null);

  /**
   * The half of antd `Upload` this component actually used: take the picked
   * `FileList`, hand it to the existing tus uploader, and reset the input so
   * picking the SAME selection twice fires again (antd's hidden input did the
   * same). The `lastFileListRef` de-dupe guard is kept verbatim.
   */
  const handlePickedFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList) as Array<RcFile>;
    if (files !== lastFileListRef.current) {
      onUpload(files);
    }
    lastFileListRef.current = files;
    // Q-28: an explicit close, not a flip — the menu is already closed by the
    // time the native picker returns, so a flip would REOPEN it.
    setUploadDropdownOpen(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (directoryInputRef.current) directoryInputRef.current.value = '';
  };

  const downloadArchiveMutation = useTanMutation({
    mutationFn: async (filePaths: Array<string>) => {
      const timestamp = new Date()
        .toISOString()
        .replace(/[-:]/g, '')
        .replace(/\.\d{3}/, '');
      const fileName = `vfolder-${targetVFolderName}-${timestamp}.zip`;

      const tokenResponse = await baiClient.vfolder.request_download_archive(
        filePaths,
        targetVFolderId,
        fileName,
      );
      const downloadURL = `${tokenResponse.url}?token=${encodeURIComponent(tokenResponse.token)}`;

      await initiateDownload(downloadURL, fileName);
    },
    onSuccess: () => {
      message.success(
        t('comp:FileExplorer.ArchiveDownloadStarted', {
          count: selectedFiles.length,
        }),
      );
    },
    onError: (err: unknown) => {
      const text = getDownloadErrorMessage(err);
      if (text) {
        message.error(text);
      }
    },
  });

  return (
    <BAIFlex gap="xs">
      <BAIFlex gap={'sm'}>
        {selectedFiles.length > 0 && (
          <>
            <BAISelectionLabel
              count={selectedFiles.length}
              onClearSelection={onClearSelection}
            />
            <Tooltip
              content={
                (!enableDelete && disabledReason) || t('general.button.Delete')
              }
              placement="above"
              alignment="start"
            >
              <BAIButton
                disabled={!enableDelete}
                aria-label={t('general.button.Delete')}
                icon={
                  <Trash2
                    size="1em"
                    style={{
                      color: enableDelete
                        ? token('--color-error')
                        : token('--color-text-disabled'),
                    }}
                  />
                }
                onClick={() => {
                  toggleDeleteModal();
                }}
              />
            </Tooltip>
            <Tooltip
              content={
                (!enableDownload && disabledReason) ||
                t('comp:FileExplorer.DownloadSelected')
              }
              placement="above"
              alignment="start"
            >
              <BAIButton
                disabled={!enableDownload}
                aria-label={t('comp:FileExplorer.DownloadSelected')}
                icon={
                  <DownloadIcon
                    style={{
                      color: enableDownload
                        ? token('--color-info')
                        : token('--color-text-disabled'),
                    }}
                  />
                }
                action={async () => {
                  const filePaths = selectedFiles.map((file) =>
                    currentPath === '.'
                      ? file.name
                      : `${currentPath}/${file.name}`,
                  );
                  // onError already toasted; an escaping rejection would
                  // hit the page's error boundary and unmount the modal.
                  await downloadArchiveMutation
                    .mutateAsync(filePaths)
                    .catch(() => {});
                }}
              />
            </Tooltip>
          </>
        )}
        <Tooltip
          content={
            (!enableCreate && disabledReason) ||
            t('comp:FileExplorer.CreateFolder')
          }
          isEnabled={!lg || (!enableCreate && !!disabledReason)}
        >
          <BAIButton
            disabled={!enableCreate}
            aria-label={t('comp:FileExplorer.CreateFolder')}
            icon={<FolderPlus size="1em" />}
            onClick={() => {
              setCreateModalOpen(true);
            }}
          >
            {lg ? t('comp:FileExplorer.CreateFolder') : undefined}
          </BAIButton>
        </Tooltip>
        {mode !== 'directoryPicker' && (
          <Tooltip
            content={
              (!(enableCreate && enableUpload) && disabledReason) ||
              t('comp:FileExplorer.CreateFile')
            }
            isEnabled={
              !lg || (!(enableCreate && enableUpload) && !!disabledReason)
            }
          >
            <BAIButton
              disabled={!enableCreate || !enableUpload}
              aria-label={t('comp:FileExplorer.CreateFile')}
              icon={<FilePlus size="1em" />}
              onClick={() => {
                setCreateFileModalOpen(true);
              }}
            >
              {lg ? t('comp:FileExplorer.CreateFile') : undefined}
            </BAIButton>
          </Tooltip>
        )}
        {/* PILOT-DECISION (to-astryx W2-D): antd `Dropdown popupRender` +
            two `Upload` pickers -> `DropdownMenu items` + two HIDDEN native
            `<input type="file">` elements.

            MAPPING §3.12 records that this repo already uses `Upload` as a
            file PICKER (`beforeUpload` returning `false`,
            `showUploadList={false}`), so what it actually contributed was the
            hidden input and the click proxy — both one line of DOM.
            `FileInput` was rejected HERE (unlike `DragAndDrop`, which is a
            real dropzone) for two reasons: it renders its own control, which
            cannot live inside a menu row, and `webkitdirectory` — the whole
            point of "Upload Folder" — has no `FileInput` prop (§3.12 lists
            `directory` as NONE). Driving the inputs directly keeps folder
            upload working AND makes the rows real `menuitem`s, so the menu is
            keyboard-operable, which antd's button-inside-a-popup was not.

            `popupRender`'s hand-built surface (elevated background, radius,
            shadow from antd tokens) goes with it — `DropdownMenu` owns its own
            surface, which is the defaults-first answer. */}
        {mode !== 'directoryPicker' && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              hidden
              onChange={(e) => handlePickedFiles(e.target.files)}
            />
            <input
              ref={directoryInputRef}
              type="file"
              hidden
              // `webkitdirectory` is not in React's typings; it is the
              // attribute antd's `Upload directory` set too.
              {...{ webkitdirectory: '' }}
              onChange={(e) => handlePickedFiles(e.target.files)}
            />
            <DropdownMenu
              isMenuOpen={openUploadDropdown}
              onOpenChange={setUploadDropdownOpen}
              items={[
                {
                  label: t('comp:FileExplorer.UploadFiles'),
                  icon: <FilePlus size="1em" />,
                  onClick: () => fileInputRef.current?.click(),
                },
                {
                  label: t('comp:FileExplorer.UploadFolder'),
                  icon: <FolderPlus size="1em" />,
                  onClick: () => directoryInputRef.current?.click(),
                },
              ]}
              button={{
                icon: <UploadIcon size="1em" />,
                label: t('general.button.Upload'),
                isIconOnly: !lg,
                isDisabled: !enableUpload,
                tooltip: !enableUpload
                  ? (disabledReason ??
                    t('comp:FileExplorer.NoUploadPermissionForHost'))
                  : t('general.button.Upload'),
              }}
              hasChevron={false}
            />
          </>
        )}
      </BAIFlex>
      <DeleteSelectedItemsModal
        open={openDeleteModal}
        selectedFiles={selectedFiles}
        onDeleteFilesInBackground={onDeleteFilesInBackground}
        onRequestClose={(success: boolean) => {
          if (success) {
            onRequestClose(true, selectedFiles);
          }
          toggleDeleteModal();
        }}
      />
      <BAIUnmountAfterClose>
        <CreateDirectoryModal
          open={openCreateModal}
          onRequestClose={(success: boolean, createdFolderName?: string) => {
            if (success) {
              onRequestClose(true);
              if (createdFolderName) {
                onFolderCreated?.(createdFolderName);
              }
            }
            setCreateModalOpen(false);
          }}
        />
      </BAIUnmountAfterClose>
      <BAIUnmountAfterClose>
        <CreateFileModal
          open={openCreateFileModal}
          onRequestClose={(success: boolean) => {
            if (success) {
              onRequestClose(true);
            }
            setCreateFileModalOpen(false);
          }}
        />
      </BAIUnmountAfterClose>
      {extra}
    </BAIFlex>
  );
};

export default ExplorerActionControls;
