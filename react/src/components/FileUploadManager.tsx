/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { getDefaultLoginConfig } from '../helper/loginConfig';
import { resolveUploadChunkSize } from '../helper/uploadChunkSize';
import { useSuspendedBackendaiClient } from '../hooks';
import { useSetBAINotification } from '../hooks/useBAINotification';
import { useBAISettingUserState } from '../hooks/useBAISetting';
import {
  loginConfigState,
  useEffectiveLoginConfig,
} from '../hooks/useWebUIConfig';
import { useFolderExplorerOpener } from './FolderExplorerOpener';
import { VStack } from '@lablup/ui-common/Stack';
import { Text } from '@lablup/ui-common/Text';
import { BAILink, useConnectedBAIClient } from 'backend.ai-ui';
import dayjs from 'dayjs';
import { atom, useAtom, useSetAtom, useStore } from 'jotai';
import { atomFamily } from 'jotai-family';
import * as _ from 'lodash-es';
import PQueue from 'p-queue';
import { useEffect, useEffectEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import * as tus from 'tus-js-client';

/**
 * antd/rc-upload `RcFile`, restated locally (MAPPING §6 — a type-only antd
 * import still keeps the file in the antd import graph, P15). The shape is
 * verbatim: rc-upload's `interface RcFile extends File { uid: string }` plus
 * antd's `readonly lastModifiedDate: Date`. Declared structurally so it stays
 * mutually assignable with BUI's own (still antd-typed) `onUpload` signature
 * while that side of the frontier catches up.
 */
export interface RcFile extends File {
  uid: string;
  readonly lastModifiedDate: Date;
}

type uploadStartFunction = (callbacks?: {
  onProgress?: (
    bytesUploaded: number,
    bytesTotal: number,
    fileName: string,
  ) => void;
}) => Promise<{ name: string; bytes: number }>;

type UploadRequest = {
  vFolderId: string;
  vFolderName: string;
  uploadFileInfo: Array<{ file: RcFile; startFunction: uploadStartFunction }>;
};

type UploadStatusInfo = {
  vFolderName: string;
  // Unique notification key for the current upload cycle. Regenerated when a
  // new cycle starts (i.e., previous cycle ended) so that progress, resolved,
  // and rejected notifications of different cycles do not overwrite each other.
  cycleKey: string;
  pendingFiles: Array<string>;
  completedFiles: Array<string>;
  failedFiles: Array<string>;
  completedBytes: number;
  totalExpectedSize: number;
};
type UploadStatusMap = {
  [vFolderId: string]: UploadStatusInfo;
};

const uploadRequestAtom = atom<Array<UploadRequest>>([]);
const uploadStatusAtom = atom<UploadStatusMap>({});
const uploadStatusAtomFamily = atomFamily((vFolderId: string) => {
  return atom(
    (get) => get(uploadStatusAtom)[vFolderId],
    (get, set, newStatus: UploadStatusInfo) => {
      const prev = get(uploadStatusAtom);
      set(uploadStatusAtom, {
        ...prev,
        [vFolderId]: newStatus,
      });
    },
  );
});

const useUploadStatusAtomStatus = (
  vFolderId: string,
): [UploadStatusInfo, (newStatus: UploadStatusInfo) => void] => {
  return useAtom(uploadStatusAtomFamily(vFolderId));
};

const FileUploadManager: React.FC = () => {
  const { t } = useTranslation();
  const baiClient = useSuspendedBackendaiClient();
  const { upsertNotification, closeNotification } = useSetBAINotification();
  const { generateFolderPath } = useFolderExplorerOpener();
  const [uploadRequests, setUploadRequests] = useAtom(uploadRequestAtom);
  const [uploadStatus, setUploadStatus] = useAtom(uploadStatusAtom);
  const [maxConcurrentUploads] = useBAISettingUserState(
    'max_concurrent_uploads',
  );
  const queueRef = useRef<PQueue | null>(null);
  // Before the enqueue effect, so the queue exists when it runs.
  useEffect(() => {
    if (!queueRef.current) queueRef.current = new PQueue();
    queueRef.current.concurrency = maxConcurrentUploads || 2;
  }, [maxConcurrentUploads]);

  const pendingDeltaBytesRef = useRef<Record<string, number>>({});
  // Tracks cycleKeys that have already been notified with their terminal
  // (resolved/rejected) state. The cycle-end effect runs on every uploadStatus
  // change and iterates over all folders, so without this guard a finished
  // cycle's notification would be re-fired whenever an unrelated folder
  // updates state.
  const notifiedCyclesRef = useRef<Set<string>>(new Set());

  const enqueueUploadRequests = useEffectEvent(() => {
    const queue = queueRef.current;
    if (uploadRequests.length === 0 || !baiClient || !queue) return;

    // Created inside the effect so its ref reads happen outside render.
    const throttledUploadRequests = _.throttle(
      (vFolderId: string, fileName: string) => {
        const accumulatedDelta = pendingDeltaBytesRef.current[vFolderId] || 0;
        pendingDeltaBytesRef.current[vFolderId] = 0;

        setUploadStatus((prev) => {
          const cycleKey = prev[vFolderId]?.cycleKey;
          if (!cycleKey) return prev;

          const uploadedFilesCount =
            prev[vFolderId]?.completedFiles?.length || 0;
          const totalUploadedFilesCount =
            (prev[vFolderId]?.completedFiles?.length || 0) +
            (prev[vFolderId]?.failedFiles?.length || 0) +
            (prev[vFolderId]?.pendingFiles?.length || 0);

          const totalExpectedSize = prev[vFolderId]?.totalExpectedSize || 0;
          const currentCompletedBytes =
            (prev[vFolderId]?.completedBytes || 0) + accumulatedDelta;

          upsertNotification({
            key: cycleKey,
            backgroundTask: {
              status: 'pending',
              percent:
                totalExpectedSize > 0
                  ? (currentCompletedBytes / totalExpectedSize) * 100
                  : 0,
              onChange: {
                pending: {
                  description: (
                    <VStack align="start">
                      <Text>
                        {t('explorer.UploadingFiles')} ( {uploadedFilesCount} /{' '}
                        {totalUploadedFilesCount} )
                      </Text>
                      <Text
                        maxLines={1}
                        type="supporting"
                        style={{ maxWidth: '300px' }}
                      >
                        {fileName}
                      </Text>
                    </VStack>
                  ),
                },
              },
            },
          });

          return {
            ...prev,
            [vFolderId]: {
              ...prev[vFolderId],
              completedBytes: currentCompletedBytes,
            },
          };
        });
      },
      200,
      { leading: true, trailing: true },
    );

    uploadRequests.forEach((uploadRequest) => {
      const { vFolderId, vFolderName, uploadFileInfo } = uploadRequest;
      const currUploadTotalSize = _.sumBy(
        uploadFileInfo,
        (info) => info.file.size,
      );

      setUploadStatus((prev) => {
        // A cycle is considered ended when no files are pending. On a new
        // upload that starts after the previous cycle ended, reset the
        // accumulated completed/failed/bytes/total so the new cycle starts
        // fresh. While a cycle is in progress, accumulate as before.
        const isPreviousCycleEnded = _.isEmpty(prev[vFolderId]?.pendingFiles);
        // Use a fresh notification key for each new cycle so that the previous
        // cycle's resolved/rejected notification is not overwritten when a new
        // upload starts.
        const cycleKey = isPreviousCycleEnded
          ? `upload:${vFolderId}:${dayjs().valueOf()}`
          : (prev[vFolderId]?.cycleKey ??
            `upload:${vFolderId}:${dayjs().valueOf()}`);
        const baseCompletedFiles = isPreviousCycleEnded
          ? []
          : prev[vFolderId]?.completedFiles || [];
        const baseFailedFiles = isPreviousCycleEnded
          ? []
          : prev[vFolderId]?.failedFiles || [];
        const baseCompletedBytes = isPreviousCycleEnded
          ? 0
          : prev[vFolderId]?.completedBytes || 0;
        const baseTotalExpectedSize = isPreviousCycleEnded
          ? 0
          : prev[vFolderId]?.totalExpectedSize || 0;

        const newTotalExpectedSize =
          baseTotalExpectedSize + currUploadTotalSize;
        const currPct =
          newTotalExpectedSize > 0
            ? (baseCompletedBytes / newTotalExpectedSize) * 100
            : 0;

        upsertNotification({
          key: cycleKey,
          open: true,
          message: (
            <span>
              {t('explorer.VFolder')}:&nbsp;
              <BAILink
                style={{
                  fontWeight: 'normal',
                }}
                to={generateFolderPath(vFolderId)}
                onClick={() => {
                  closeNotification(cycleKey);
                }}
              >{`${vFolderName}`}</BAILink>
            </span>
          ),
          // Clear stale extraDescription (e.g., failed file list) from a prior
          // cycle so it does not bleed into the new cycle's progress UI.
          extraDescription: null,
          backgroundTask: {
            status: 'pending',
            percent: currPct,
            onChange: {
              pending: t('explorer.ProcessingUpload'),
            },
          },
          duration: 0,
        });

        return {
          ...prev,
          [vFolderId]: {
            vFolderName,
            cycleKey,
            pendingFiles: [
              ...(prev[vFolderId]?.pendingFiles || []),
              ...uploadFileInfo.map(
                (info) => info.file.webkitRelativePath || info.file.name,
              ),
            ],
            completedFiles: baseCompletedFiles,
            failedFiles: baseFailedFiles,
            completedBytes: baseCompletedBytes,
            totalExpectedSize: newTotalExpectedSize,
          },
        };
      });

      uploadFileInfo.forEach(({ file, startFunction }) => {
        queue.add(async () => {
          // Capture fileName before any async operations
          const fileName = file.webkitRelativePath || file.name;
          let previousBytesUploaded = 0;

          try {
            await startFunction({
              onProgress: (bytesUploaded, _bytesTotal, fileName) => {
                // Since bytesUploaded is cumulative, calculate delta from previous value
                const deltaBytes = bytesUploaded - previousBytesUploaded;
                previousBytesUploaded = bytesUploaded;
                pendingDeltaBytesRef.current[vFolderId] =
                  (pendingDeltaBytesRef.current[vFolderId] || 0) + deltaBytes;

                throttledUploadRequests(vFolderId, fileName);
              },
            });

            // Success case
            throttledUploadRequests.flush();
            delete pendingDeltaBytesRef.current[vFolderId];

            setUploadStatus((prev) => ({
              ...prev,
              [vFolderId]: {
                ...prev[vFolderId],
                pendingFiles: prev[vFolderId].pendingFiles.filter(
                  (f: string) => f !== fileName,
                ),
                completedFiles: [
                  ...(prev[vFolderId]?.completedFiles || []),
                  fileName,
                ],
              },
            }));
          } catch {
            // Error case - use the captured fileName regardless of error structure
            throttledUploadRequests.flush();
            delete pendingDeltaBytesRef.current[vFolderId];

            setUploadStatus((prev) => ({
              ...prev,
              [vFolderId]: {
                ...prev[vFolderId],
                pendingFiles: prev[vFolderId].pendingFiles.filter(
                  (f: string) => f !== fileName,
                ),
                failedFiles: [
                  ...(prev[vFolderId]?.failedFiles || []),
                  fileName,
                ],
              },
            }));
          }
        });
      });
    });
    setUploadRequests([]);
  });
  useEffect(() => {
    enqueueUploadRequests();
  }, [uploadRequests]);

  const notifyEndedCycles = useEffectEvent(() => {
    Object.entries(uploadStatus).forEach(([vFolderId, status]) => {
      if (!_.isEmpty(status?.pendingFiles)) return;
      if (!status?.cycleKey) return;
      const cycleKey = status.cycleKey;
      // Avoid re-firing the terminal notification when this effect runs again
      // for unrelated reasons (e.g., another folder's upload updates state).
      if (notifiedCyclesRef.current.has(cycleKey)) return;

      if (!_.isEmpty(status?.failedFiles)) {
        upsertNotification({
          key: cycleKey,
          open: true,
          message: t('explorer.UploadFailed', {
            folderName: status?.vFolderName,
          }),
          backgroundTask: {
            status: 'rejected',
            percent: 0,
            onChange: {
              rejected: t('explorer.FileUploadFailed', {
                folderName: status?.vFolderName,
              }),
            },
          },
          extraDescription: _.join(status?.failedFiles, ', '),
        });
        notifiedCyclesRef.current.add(cycleKey);
      } else if (!_.isEmpty(status?.completedFiles)) {
        upsertNotification({
          key: cycleKey,
          open: true,
          message: (
            <span>
              {t('explorer.VFolder')}:&nbsp;
              <BAILink
                style={{
                  fontWeight: 'normal',
                }}
                to={generateFolderPath(vFolderId)}
                onClick={() => {
                  closeNotification(cycleKey);
                }}
              >{`${status?.vFolderName}`}</BAILink>
            </span>
          ),
          backgroundTask: {
            status: 'resolved',
            percent: 100,
            onChange: {
              resolved: t('explorer.SuccessfullyUploadedToFolder'),
            },
          },
          duration: 3,
        });
        notifiedCyclesRef.current.add(cycleKey);
      }
    });
  });
  useEffect(() => {
    notifyEndedCycles();
  }, [uploadStatus]);

  return null;
};

export default FileUploadManager;

const DEFAULT_CHUNK_SIZE_MIB = getDefaultLoginConfig().fileUploadChunkSize;

export const useFileUploadManager = (id?: string, folderName?: string) => {
  const baiClient = useConnectedBAIClient();
  const loginConfig = useEffectiveLoginConfig();
  const store = useStore();
  const { t } = useTranslation();
  const { upsertNotification } = useSetBAINotification();

  const setUploadRequests = useSetAtom(uploadRequestAtom);

  const [uploadStatus, setUploadStatus] = useUploadStatusAtomStatus(
    id ? id.replace(/-/g, '') : '', // since jotai atom doesn't use '-' in key, we need to replace it
  );

  const validateUploadRequest = (
    requestedFiles: Array<RcFile>,
    vfolderId: string,
  ) => {
    const maxPossibleFileSize = loginConfig.maxFileUploadSize;
    const maxRequestFileSize = _.map(
      requestedFiles,
      (file) => file.size,
    ).reduce((max, size) => Math.max(max, size), 0);

    if (maxPossibleFileSize > 0 && maxRequestFileSize > maxPossibleFileSize) {
      upsertNotification({
        open: true,
        key: 'upload:' + vfolderId,
        message: t('explorer.UploadFailed', {
          folderName: folderName ?? '',
        }),
        description: t('data.explorer.FileUploadSizeLimit'),
        duration: 3,
        toText: t('data.folders.OpenAFolder'),
        to: {
          search: new URLSearchParams({
            folder: vfolderId,
          }).toString(),
        },
      });
      return false;
    }
    return true;
  };

  const uploadFiles = async (
    files: RcFile[],
    vfolderId: string,
    currentPath: string,
  ) => {
    if (!validateUploadRequest(files, vfolderId)) return;

    const fileToUpload: Array<RcFile> = [];
    const startUploadFunctionMap = _.map(files, (file) => {
      fileToUpload.push(file);
      return async (callbacks?: {
        onProgress?: (
          bytesUploaded: number,
          bytesTotal: number,
          fileName: string,
        ) => void;
      }) => {
        const fileName = file.webkitRelativePath || file.name;

        try {
          const uploadPath = [currentPath, fileName].filter(Boolean).join('/');

          const uploadUrl: string =
            await baiClient.vfolder.create_upload_session(
              uploadPath,
              file,
              vfolderId,
            );

          return await new Promise<{ name: string; bytes: number }>(
            (resolve, reject) => {
              try {
                const upload = new tus.Upload(file, {
                  endpoint: uploadUrl,
                  uploadUrl: uploadUrl,
                  retryDelays: [0, 3000, 5000, 10000, 20000],
                  // Read when the queued upload starts, not when it was requested.
                  chunkSize: resolveUploadChunkSize(
                    store.get(loginConfigState)?.fileUploadChunkSize ??
                      DEFAULT_CHUNK_SIZE_MIB,
                    file.size,
                  ),
                  storeFingerprintForResuming: false, // Disable localStorage storage
                  metadata: {
                    filename: file.name,
                    filetype: file.type,
                  },
                  onProgress: (bytesUploaded, bytesTotal) => {
                    callbacks?.onProgress?.(
                      bytesUploaded,
                      bytesTotal,
                      fileName,
                    );
                  },
                  onSuccess: () => {
                    resolve({
                      name: fileName,
                      bytes: file.size,
                    });
                  },
                  onError: (_error) => {
                    // Always reject with consistent structure
                    reject(new Error(`Upload failed for ${fileName}`));
                  },
                });
                upload.start();
              } catch {
                // Handle synchronous errors from tus.Upload constructor or start()
                reject(
                  new Error(`Failed to initialize upload for ${fileName}`),
                );
              }
            },
          );
        } catch {
          // Handle API errors or any other errors
          // Always throw with a consistent error message
          throw new Error(`Failed to prepare upload for ${fileName}`);
        }
      };
    });

    const uploadRequestInfo: UploadRequest = {
      vFolderId: vfolderId,
      vFolderName: folderName ?? '',
      uploadFileInfo: _.zipWith(
        fileToUpload,
        startUploadFunctionMap,
        (file, startFunction) => ({
          file,
          startFunction,
        }),
      ),
    };
    setUploadRequests((prev) => [...prev, uploadRequestInfo]);
  };

  return {
    uploadStatus,
    setUploadStatus,
    uploadFiles,
  };
};
