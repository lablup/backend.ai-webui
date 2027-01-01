import { App } from '../../../app-shim';
import {
  convertToDecimalUnit,
  filterOutEmpty,
  localeCompare,
} from '../../../helper';
import { usePartialBulkFailures } from '../../../helper/usePartialBulkFailures';
import { VFolderFile } from '../../../hooks/baiClientTypes';
import { useBAIi18n } from '../../../hooks/useBAIi18n';
import useErrorMessageResolver from '../../../hooks/useErrorMessageResolver';
import BAIAlert from '../../BAIAlert';
import BAIBulkErrorModal from '../../BAIBulkErrorModal';
import BAIFetchKeyButton from '../../BAIFetchKeyButton';
import BAIFlex from '../../BAIFlex';
import BAIUnmountAfterClose from '../../BAIUnmountAfterClose';
import { BAIColumnsType, BAITable, BAITableProps } from '../../Table';
import DeleteSelectedItemsModal, {
  type DeleteFailure,
} from './DeleteSelectedItemsModal';
import DragAndDrop from './DragAndDrop';
import ExplorerActionControls from './ExplorerActionControls';
import FileNameCell from './FileNameCell';
import { FolderInfoContext } from './FolderInfoContext';
import OverwriteConfirmModal from './OverwriteConfirmModal';
import {
  useDragOverlay,
  useSearchVFolderFiles,
  useUploadVFolderFiles,
  type RcFile,
} from './hooks';
import { BreadcrumbItem, Breadcrumbs } from '@lablup/ui-common/Breadcrumbs';
import type { DropdownMenuOption } from '@lablup/ui-common/DropdownMenu';
import { Skeleton } from '@lablup/ui-common/Skeleton';
import { Text } from '@lablup/ui-common/Text';
import { useTheme } from '@lablup/ui-common/theme';
import dayjs from 'dayjs';
import * as _ from 'lodash-es';
import { File, Folder, HouseIcon } from 'lucide-react';
import {
  Suspense,
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface BAIFileExplorerRef {
  refetch: () => void;
}

export interface BAIFileExplorerProps {
  targetVFolderId: string;
  targetVFolderName?: string;
  fetchKey?: string;
  // 'explorer' (default): full file manager — multi-select, upload, file
  // editing. 'directoryPicker': directory-selection UI — files are visible
  // but disabled, a row click navigates into the directory, checkbox
  // selection and file-creation/upload entry points are hidden; folder CRUD
  // (create / rename / delete) stays available.
  mode?: 'explorer' | 'directoryPicker';
  // Path inside the vfolder to start browsing from, in currentPath notation
  // ('.' = root). Applied once on mount.
  defaultPath?: string;
  // Reports currentPath ('.' = root) whenever navigation changes it,
  // including the initial value on mount.
  onChangeCurrentPath?: (currentPath: string) => void;
  onUpload?: (
    files: Array<RcFile>,
    currentPath: string,
    overwritingFiles?: Array<RcFile>,
  ) => void;
  tableProps?: Partial<BAITableProps<VFolderFile>>;
  style?: React.CSSProperties;
  fileDropContainerRef?: React.RefObject<HTMLDivElement | null>;
  enableDownload?: boolean;
  enableDelete?: boolean;
  // Fallback for `enableCreate` / `enableRename` when they are not passed.
  enableWrite?: boolean;
  // Gates "Create Folder".
  enableCreate?: boolean;
  // Gates inline rename of files and folders.
  enableRename?: boolean;
  // Gates upload entry points (upload dropdown + drag-drop).
  enableUpload?: boolean;
  enableEdit?: boolean;
  onChangeFetchKey?: (fetchKey: string) => void;
  ref?: React.Ref<BAIFileExplorerRef>;
  onClickEditFile?: (file: VFolderFile, currentPath: string) => void;
  // Shows each directory's size; computing it is costly on large folders.
  isDirectorySizeVisible?: boolean;
}

const isEnterable = (item: VFolderFile) =>
  item.type === 'DIRECTORY' && !item.invalid_name;

const BAIFileExplorer: React.FC<BAIFileExplorerProps> = ({
  targetVFolderId,
  targetVFolderName,
  fetchKey,
  mode = 'explorer',
  defaultPath,
  onChangeCurrentPath,
  onUpload,
  tableProps,
  fileDropContainerRef,
  enableDownload = false,
  enableDelete = false,
  enableWrite = false,
  enableCreate = enableWrite,
  enableRename = enableWrite,
  enableUpload = false,
  enableEdit = false,
  onClickEditFile,
  isDirectorySizeVisible = false,
  style,
  ref,
}) => {
  'use memo';

  const { t } = useBAIi18n();
  const { token } = useTheme();
  const { getErrorMessage } = useErrorMessageResolver();

  // The container ref is parent-owned; the hook captures its element when
  // dragging starts.
  const {
    isDragMode,
    portalContainer: dragPortalContainer,
    close: closeDragOverlay,
  } = useDragOverlay(fileDropContainerRef);
  // Row keys, not entries: a refetch replaces the entry objects.
  const [selectedKeys, setSelectedKeys] = useState<Array<string>>([]);
  const deleteFailures = usePartialBulkFailures<DeleteFailure>(
    (failure) => failure.path,
  );
  const [selectedSingleItem, setSelectedSingleItem] =
    useState<VFolderFile | null>(null);

  const {
    files,
    directoryTree,
    isFetching,
    isLoading: isFirstFetching,
    currentPath,
    navigateDown,
    navigateToPath,
    refetch,
    error,
  } = useSearchVFolderFiles(targetVFolderId, fetchKey);
  const listError = error as { type?: string; origin?: string } | null;
  const isProxyUnreachable = listError?.type === 'storage-proxy-unreachable';
  const isDirectoryPicker = mode === 'directoryPicker';
  // Two names that are not UTF-8 can read the same, so such a key also counts
  // the same names before it. No name holds a `/`.
  const invalidRowKeys = new Map<VFolderFile, string>();
  const invalidNameCounts = new Map<string, number>();
  files?.items.forEach((item) => {
    if (!item.invalid_name) return;
    const nth = invalidNameCounts.get(item.name) ?? 0;
    invalidNameCounts.set(item.name, nth + 1);
    invalidRowKeys.set(item, `/${nth}/${item.name}`);
  });
  const getRowKey = (item: VFolderFile) =>
    invalidRowKeys.get(item) ?? item.name;
  const selectedItems =
    files?.items.filter((item) => selectedKeys.includes(getRowKey(item))) ?? [];
  // A deletion goes on after the explorer is closed, say by the back button.
  const { message } = App.useApp();
  const isMountedRef = useRef(false);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);
  const reportDeleteFailures = (failures: Array<DeleteFailure>) => {
    if (isMountedRef.current) {
      deleteFailures.report(failures);
      return;
    }
    message.error(failures.map((f) => `${f.name}: ${f.message}`).join(', '));
  };
  // Owned here, not in the upload triggers: the drag overlay unmounts on drop,
  // which would discard a pending overwrite decision with it.
  const { requestUpload, overwriteConfirmModalProps } = useUploadVFolderFiles({
    targetVFolderId,
    currentPath,
    onUpload: (files, uploadPath, overwritingFiles) =>
      onUpload?.(files, uploadPath, overwritingFiles),
  });

  useImperativeHandle(
    ref,
    () => ({
      refetch,
    }),
    [refetch],
  );

  // Applied once on mount; idempotent under StrictMode.
  const navigateToDefaultPath = useEffectEvent(() => {
    if (defaultPath && defaultPath !== '.') {
      navigateToPath(defaultPath);
    }
  });
  useEffect(() => {
    navigateToDefaultPath();
  }, []);

  const notifyCurrentPath = useEffectEvent(() => {
    onChangeCurrentPath?.(currentPath);
  });
  useEffect(() => {
    notifyCurrentPath();
  }, [currentPath]);

  // to-astryx W2-D: antd `Breadcrumb items={[{title, onClick, menu}]}` ->
  // Astryx `Breadcrumbs` + `BreadcrumbItem` children (MAPPING §4).
  //
  // PILOT-DECISION: the sibling-folder dropdown moves onto `BreadcrumbItem`'s
  // NATIVE `menu` prop, which takes `DropdownMenuOption[]` — `{label: string,
  // onClick}` rows. antd's rows carried a JSX label whose own `onClick` did
  // the navigating (a click handler on a `<div>` inside a menu row, reachable
  // by mouse only). The Astryx rows are real menu items: the label is the
  // folder name, the icon is the folder glyph, and `onClick` belongs to the
  // ITEM — so keyboard selection works, which it did not before.
  const breadCrumbItems = useMemo(() => {
    const pathParts = currentPath === '.' ? [] : currentPath.split('/');

    const items: Array<{
      key: string;
      label: React.ReactNode;
      onClick: () => void;
      menu?: Array<DropdownMenuOption>;
    }> = [
      {
        key: '.',
        label: <HouseIcon size="1em" />,
        onClick: () => {
          navigateToPath('.');
          setSelectedKeys([]);
        },
      },
    ];

    _.forEach(pathParts, (part, index) => {
      const navigatePath = pathParts.slice(0, index + 1).join('/');
      const parentPath =
        index === 0 ? '.' : pathParts.slice(0, index).join('/');
      const parentFolders =
        directoryTree[parentPath]?.filter(isEnterable) || [];

      const menuItems: Array<DropdownMenuOption> = parentFolders.map((dir) => ({
        label: dir.name,
        icon: <Folder size="1em" />,
        onClick: () => {
          const newPath =
            parentPath === '.' ? dir.name : `${parentPath}/${dir.name}`;
          navigateToPath(newPath);
          setSelectedKeys([]);
        },
      }));

      items.push({
        key: navigatePath,
        label: part,
        onClick: () => {
          navigateToPath(navigatePath);
          setSelectedKeys([]);
        },
        menu: menuItems.length > 1 ? menuItems : undefined,
      });
    });

    return items;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPath, directoryTree]);

  const tableColumns: BAIColumnsType<VFolderFile> = filterOutEmpty([
    {
      title: t('comp:FileExplorer.Name'),
      dataIndex: 'name',
      // The only flexing column, so it takes what the sized ones leave — it
      // carries the row actions as well as the name (FR-3670), and an equal
      // quarter of the explorer left the name nothing to render in (FR-3926).
      minWidth: 180,
      sorter: (a, b) => localeCompare(a.name, b.name),
      render: (name, record) => {
        if (isDirectoryPicker && !isEnterable(record)) {
          // In the directory picker, files are shown for context but are not
          // interactive — only directories can be entered and chosen.
          return (
            <BAIFlex gap="xs" style={{ display: 'inline-flex' }}>
              <File
                style={{ color: token('--color-text-disabled') }}
                size="1em"
              />
              <Text color="disabled" maxLines={1} style={{ maxWidth: 200 }}>
                {name}
              </Text>
            </BAIFlex>
          );
        }

        return (
          <Suspense fallback={<Skeleton height={24} />}>
            <FileNameCell
              selectedItem={record}
              existingFiles={files?.items || []}
              enableRename={enableRename}
              onEndRename={() => {
                refetch();
              }}
              onClickName={(e) => {
                e.stopPropagation();
                // The directory name itself is an Astryx `Link` <button> (no
                // href), so excluding every <button> swallowed the navigating
                // click; the rename trigger stops propagation on its own, and
                // only its inline <form> has to be excluded here (FR-3602).
                if ((e.target as HTMLElement).closest('form')) return;
                if (isEnterable(record)) {
                  navigateDown(name);
                  setSelectedKeys([]);
                }
              }}
              onClickDelete={() => {
                setSelectedSingleItem(record);
              }}
              onClickEdit={() => onClickEditFile?.(record, currentPath)}
              enableDownload={!isDirectoryPicker && enableDownload}
              enableDelete={enableDelete}
              enableEdit={!isDirectoryPicker && enableEdit}
            />
          </Suspense>
        );
      },
    },
    {
      title: t('comp:FileExplorer.Size'),
      dataIndex: 'size',
      // Sized to their content so the name column keeps the rest; both
      // stay drag-resizable.
      width: 90,
      sorter: (a, b) => localeCompare(a.type, b.type),
      render: (size, record) => {
        if (record.type === 'DIRECTORY' && !isDirectorySizeVisible) {
          return '-';
        }
        return size === 0
          ? '-'
          : convertToDecimalUnit(size, 'auto')?.displayValue;
      },
    },
    {
      title: t('comp:FileExplorer.ModifiedAt'),
      dataIndex: 'modified',
      width: 160,
      sorter: (a, b) => localeCompare(a.modified, b.modified),
      render: (modifiedAt) => dayjs(modifiedAt).format('lll'),
    },
  ]);

  return (
    <FolderInfoContext.Provider
      value={{
        targetVFolderId,
        targetVFolderName: targetVFolderName ?? '',
        currentPath,
      }}
    >
      {isDragMode && enableUpload && (
        <DragAndDrop
          portalContainer={dragPortalContainer || undefined}
          onDragEnd={closeDragOverlay}
          onUpload={requestUpload}
        />
      )}
      <BAIFlex
        direction="column"
        align="stretch"
        justify="start"
        gap="md"
        style={{ height: '100%', ...style }}
      >
        {/* Wraps so a narrow container stacks the path above the actions
            instead of pushing them out of a clipped pane (FR-3590). */}
        <BAIFlex align="center" justify="between" wrap="wrap" gap="xs">
          <Breadcrumbs
            label={t('comp:FileExplorer.Path')}
            style={{
              marginLeft: token('--spacing-1'),
            }}
          >
            {breadCrumbItems.map((item, index) => (
              <BreadcrumbItem
                key={item.key}
                onClick={item.onClick}
                menu={item.menu}
                isCurrent={index === breadCrumbItems.length - 1}
              >
                {item.label}
              </BreadcrumbItem>
            ))}
          </Breadcrumbs>
          <ExplorerActionControls
            selectedFiles={selectedItems}
            mode={mode}
            enableDownload={enableDownload}
            enableDelete={enableDelete}
            enableCreate={enableCreate}
            enableUpload={enableUpload}
            onUpload={requestUpload}
            onDeleteFailed={reportDeleteFailures}
            onClearSelection={() => setSelectedKeys([])}
            onRequestClose={(
              success: boolean,
              modifiedItems?: Array<VFolderFile>,
            ) => {
              if (success) {
                modifiedItems &&
                  setSelectedKeys((prev) =>
                    _.difference(prev, modifiedItems.map(getRowKey)),
                  );
                refetch();
              }
            }}
            extra={
              <BAIFetchKeyButton
                loading={isFetching}
                value={'_not_used_key_'}
                onChange={() => {
                  refetch();
                }}
              />
            }
          />
        </BAIFlex>

        {listError ? (
          <BAIAlert
            type="error"
            title={
              isProxyUnreachable
                ? t('comp:FileExplorer.StorageProxyUnreachable', {
                    origin: listError.origin,
                  })
                : t('comp:FileExplorer.FailedToListFiles')
            }
            description={
              isProxyUnreachable ? undefined : getErrorMessage(listError)
            }
          />
        ) : (
          <BAITable
            rowKey={getRowKey}
            dataSource={files?.items}
            columns={tableColumns}
            // If no files have been loaded yet (including cache), show spinner loading
            spinnerLoading={isFirstFetching}
            // If files have been loaded before, use normal loading style (opacity)
            loading={!isFirstFetching && isFetching}
            pagination={false}
            rowSelection={
              isDirectoryPicker
                ? undefined
                : {
                    type: 'checkbox',
                    selectedRowKeys: selectedItems.map(getRowKey),
                    onChange: (selectedRowKeys) => {
                      setSelectedKeys(
                        _.map(files?.items, getRowKey).filter((key) =>
                          selectedRowKeys.includes(key),
                        ),
                      );
                    },
                  }
            }
            onRow={(record) =>
              isDirectoryPicker
                ? {
                    onClick: () => {
                      if (isEnterable(record)) {
                        navigateDown(record.name);
                      }
                    },
                    style: isEnterable(record)
                      ? { cursor: 'pointer' }
                      : { cursor: 'not-allowed' },
                  }
                : {
                    onClick: () => {
                      setSelectedKeys((prev) =>
                        _.xor(prev, [getRowKey(record)]),
                      );
                    },
                  }
            }
            {...tableProps}
          />
        )}
      </BAIFlex>
      <BAIUnmountAfterClose>
        <DeleteSelectedItemsModal
          open={!!selectedSingleItem}
          selectedFiles={selectedSingleItem ? [selectedSingleItem] : []}
          onDeleteFailed={reportDeleteFailures}
          onRequestClose={(success, deletedItems) => {
            if (success) {
              setSelectedKeys((prev) =>
                _.difference(prev, _.map(deletedItems, getRowKey)),
              );
              refetch();
            }
            setSelectedSingleItem(null);
          }}
        />
      </BAIUnmountAfterClose>
      <BAIBulkErrorModal
        {...deleteFailures.bulkErrorModalProps}
        columns={[
          {
            key: 'name',
            title: t('comp:FileExplorer.Name'),
            dataIndex: 'name',
          },
          {
            key: 'message',
            title: t('comp:FileExplorer.ErrorMessage'),
            dataIndex: 'message',
          },
        ]}
      />
      <BAIUnmountAfterClose>
        <OverwriteConfirmModal {...overwriteConfirmModalProps} />
      </BAIUnmountAfterClose>
    </FolderInfoContext.Provider>
  );
};

export default BAIFileExplorer;
