/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { buildPath } from '../../../helper/pathBuilder';
import { useSetBAINotification } from '../../../hooks/useBAINotification';
import {
  waitForArtifactRegistryScan,
  waitForArtifactRevision,
  type ArtifactRevisionTaskResult,
} from '../helper/ArtifactTasks';
import { useTranslation } from 'react-i18next';
import { useRelayEnvironment } from 'react-relay';

export interface ArtifactRevisionTask {
  /** Relay `id` of the revision. */
  revisionId: string;
  version: string;
  artifact: {
    /** `entityId` of the artifact. */
    id: string;
    name: string;
  };
}

/**
 * Notifications that follow an artifact request to its end by polling, since
 * the v2 API has no subscription and answers a request before the worker runs.
 */
export const useArtifactTaskNotifications = () => {
  const { t } = useTranslation();
  const environment = useRelayEnvironment();
  const { upsertNotification } = useSetBAINotification();

  const notifyRevisionTasks = (
    tasks: ReadonlyArray<ArtifactRevisionTask>,
    keys: {
      pending: string;
      succeeded: string;
      failed: string;
    },
    /** Where the notification leads once the import is done. */
    getTarget: (task: ArtifactRevisionTask) => {
      toText: string;
      to: string | { search: string };
    },
  ) => {
    tasks.forEach((task) => {
      const values = { name: task.artifact.name, version: task.version };
      upsertNotification<ArtifactRevisionTaskResult>({
        message: t(keys.pending, values),
        type: 'info',
        open: true,
        duration: 0,
        backgroundTask: {
          status: 'pending',
          promise: waitForArtifactRevision(environment, task.revisionId),
          percent: 0,
          onChange: {
            resolved: (result) => ({
              type: result === 'AVAILABLE' ? 'success' : 'warning',
              message:
                result === 'AVAILABLE'
                  ? t(keys.succeeded, values)
                  : t('reservoirPage.PulledArtifactNeedsApproval', values),
              showIcon: true,
              ...getTarget(task),
            }),
            rejected: () => t(keys.failed, values),
          },
        },
      });
    });
  };

  /** Pulling revisions into the model store of the registry. */
  const notifyPullingRevisions = (tasks: ReadonlyArray<ArtifactRevisionTask>) =>
    notifyRevisionTasks(
      tasks,
      {
        pending: 'reservoirPage.PullingArtifact',
        succeeded: 'reservoirPage.SuccessFullyPulledArtifact',
        failed: 'reservoirPage.FailedToPullArtifact',
      },
      (task) => ({
        toText: t('reservoirPage.GoToArtifact'),
        to: buildPath('admin', `reservoir/${task.artifact.id}`),
      }),
    );

  /** Importing revisions into a folder. */
  const notifyImportingRevisionsToFolder = (
    tasks: ReadonlyArray<ArtifactRevisionTask>,
    vfolderId: string | undefined,
  ) =>
    notifyRevisionTasks(
      tasks,
      {
        pending: 'importArtifactRevisionToFolderModal.ImportingArtifact',
        succeeded:
          'importArtifactRevisionToFolderModal.SuccessfullyImportedArtifact',
        failed: 'importArtifactRevisionToFolderModal.FailedToImportArtifact',
      },
      (task) =>
        vfolderId
          ? {
              toText: t('data.folders.OpenAFolder'),
              to: {
                search: new URLSearchParams({ folder: vfolderId }).toString(),
              },
            }
          : {
              toText: t('reservoirPage.GoToArtifact'),
              to: `/reservoir/${task.artifact.id}`,
            },
    );

  /**
   * A scan of a registry for the models named: the notification ends with the
   * scan, and `onSettled` runs then so the list can be read again.
   */
  const notifyModelScan = (
    scan: { id: string; modelId: string },
    onSettled: () => void,
  ) => {
    const values = { modelId: scan.modelId };
    upsertNotification<'SUCCEEDED'>({
      message: t(
        'scanArtifactModelsFromHuggingFaceModal.ScanningModel',
        values,
      ),
      type: 'info',
      open: true,
      duration: 0,
      backgroundTask: {
        status: 'pending',
        promise: waitForArtifactRegistryScan(environment, scan.id).finally(
          onSettled,
        ),
        percent: 0,
        onChange: {
          resolved: () => ({
            type: 'success',
            message: t(
              'scanArtifactModelsFromHuggingFaceModal.ScannedModel',
              values,
            ),
            showIcon: true,
          }),
          rejected: () =>
            t(
              'scanArtifactModelsFromHuggingFaceModal.FailedToScanModelFromHuggingFace',
            ),
        },
      },
    });
  };

  return {
    notifyPullingRevisions,
    notifyImportingRevisionsToFolder,
    notifyModelScan,
  };
};
