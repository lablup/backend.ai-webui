/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { MaintenanceSettingListNamespacesQuery } from '../../../__generated__/MaintenanceSettingListNamespacesQuery.graphql';
import type { MaintenanceSettingListScanNamespaceMutation } from '../../../__generated__/MaintenanceSettingListScanNamespaceMutation.graphql';
import type { MaintenanceSettingListScanStatesQuery } from '../../../__generated__/MaintenanceSettingListScanStatesQuery.graphql';
import SettingList, { SettingGroup } from '../../../components/SettingList';
import { useSetBAINotification } from '../../../hooks/useBAINotification';
import { Button } from '@lablup/ui-common/Button';
import { useErrorMessageResolver } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Redo2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  commitMutation,
  fetchQuery,
  graphql,
  useRelayEnvironment,
} from 'react-relay';
import type { IEnvironment } from 'relay-runtime';

const RESCAN_NOTIFICATION_KEY = 'image-rescan:all-namespaces';
const NAMESPACE_PAGE_SIZE = 100;
const NODES_PER_REQUEST = 100;
const TRANSITION_POLL_INTERVAL_MS = 2000;
const SCAN_REQUEST_CONCURRENCY = 5;
const MAX_CONSECUTIVE_READ_FAILURES = 5;

const namespacesQuery = graphql`
  query MaintenanceSettingListNamespacesQuery($limit: Int!, $offset: Int!) {
    adminContainerRegistryNamespaces(
      orderBy: [{ namespace: ASC }]
      limit: $limit
      offset: $offset
    ) {
      totalCount
      items {
        id
        entityId
      }
    }
  }
`;

const scanNamespaceMutation = graphql`
  mutation MaintenanceSettingListScanNamespaceMutation($id: UUID!) {
    scanContainerRegistryNamespace(id: $id) {
      id
      fieldId
      state
      scannedCount
      failedCount
    }
  }
`;

const scanStatesQuery = graphql`
  query MaintenanceSettingListScanStatesQuery($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on ContainerRegistryNamespaceScan {
        id
        state
        scannedCount
        failedCount
      }
    }
  }
`;

type ScanState =
  'PENDING' | 'RUNNING' | 'SUCCEEDED' | 'FAILED' | '%future added value';

const isFinished = (state: ScanState | undefined) =>
  state === 'SUCCEEDED' || state === 'FAILED';

const readAllNamespaceIds = async (
  environment: IEnvironment,
): Promise<Array<string>> => {
  const ids: Array<string> = [];
  let total = Infinity;
  while (ids.length < total) {
    const data = await fetchQuery<MaintenanceSettingListNamespacesQuery>(
      environment,
      namespacesQuery,
      { limit: NAMESPACE_PAGE_SIZE, offset: ids.length },
      { fetchPolicy: 'network-only' },
    ).toPromise();
    const page = data?.adminContainerRegistryNamespaces;
    if (!page || page.items.length === 0) break;
    total = page.totalCount;
    ids.push(..._.map(page.items, 'entityId'));
  }
  return ids;
};

/** The Relay id of the scan the request started; `null` when the request failed. */
const requestScan = (
  environment: IEnvironment,
  namespaceId: string,
): Promise<string | null> =>
  new Promise((resolve) => {
    commitMutation<MaintenanceSettingListScanNamespaceMutation>(environment, {
      mutation: scanNamespaceMutation,
      variables: { id: namespaceId },
      onCompleted: (response, errors) =>
        resolve(
          errors?.length ? null : response.scanContainerRegistryNamespace.id,
        ),
      onError: () => resolve(null),
    });
  });

/**
 * The state of each scan, in the order asked. A scan the server no longer
 * returns (`null`) ended without a result, so it counts as failed; a chunk
 * that could not be read leaves its scans `undefined`.
 */
const readScanStates = async (
  environment: IEnvironment,
  scanIds: ReadonlyArray<string>,
): Promise<Array<ScanState | undefined>> => {
  const chunks = await Promise.all(
    _.map(_.chunk(scanIds, NODES_PER_REQUEST), async (ids) => {
      const data = await fetchQuery<MaintenanceSettingListScanStatesQuery>(
        environment,
        scanStatesQuery,
        { ids },
        { fetchPolicy: 'network-only' },
      )
        .toPromise()
        .catch(() => undefined);
      return _.map(ids, (_id, index): ScanState | undefined =>
        data ? (data.nodes[index]?.state ?? 'FAILED') : undefined,
      );
    }),
  );
  return _.flatten(chunks);
};

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Resolves at once while the tab is visible, otherwise when it becomes visible. */
const untilTabVisible = () =>
  new Promise<void>((resolve) => {
    if (document.visibilityState !== 'hidden') {
      resolve();
      return;
    }
    const onChange = () => {
      if (document.visibilityState === 'hidden') return;
      document.removeEventListener('visibilitychange', onChange);
      resolve();
    };
    document.addEventListener('visibilitychange', onChange);
  });

interface ScanProgress {
  total: number;
  finished: number;
  failed: number;
}

/**
 * Requests a scan of every namespace, then polls the scans until each one
 * ends. Resolves with the final counts; `onProgress` runs on every poll.
 */
const scanAllNamespaces = async (
  environment: IEnvironment,
  onProgress: (progress: ScanProgress) => void,
): Promise<ScanProgress> => {
  const namespaceIds = await readAllNamespaceIds(environment);
  const scanIds: Array<string | null> = [];
  for (const ids of _.chunk(namespaceIds, SCAN_REQUEST_CONCURRENCY)) {
    scanIds.push(
      ...(await Promise.all(_.map(ids, (id) => requestScan(environment, id)))),
    );
  }
  const states: Record<string, ScanState | undefined> = {};
  const requestFailed = _.filter(scanIds, _.isNull).length;
  const pendingIds = _.compact(scanIds);

  const progressOf = (): ScanProgress => ({
    total: namespaceIds.length,
    finished:
      requestFailed +
      _.filter(pendingIds, (id) => isFinished(states[id])).length,
    failed:
      requestFailed +
      _.filter(pendingIds, (id) => states[id] === 'FAILED').length,
  });

  let remaining = pendingIds;
  let readFailures = 0;
  while (remaining.length > 0) {
    onProgress(progressOf());
    await sleep(TRANSITION_POLL_INTERVAL_MS);
    await untilTabVisible();
    const latest = await readScanStates(environment, remaining);
    _.forEach(remaining, (id, index) => {
      states[id] = latest[index];
    });
    // A read that keeps failing ends the scans it covers as failed.
    readFailures = _.some(latest, _.isUndefined) ? readFailures + 1 : 0;
    if (readFailures >= MAX_CONSECUTIVE_READ_FAILURES) {
      _.forEach(remaining, (id) => {
        if (!isFinished(states[id])) states[id] = 'FAILED';
      });
    }
    remaining = _.filter(remaining, (id) => !isFinished(states[id]));
  }
  const result = progressOf();
  onProgress(result);
  return result;
};

const MaintenanceSettingList = () => {
  'use memo';
  const [isRescanning, setIsRescanning] = useState(false);

  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { upsertNotification } = useSetBAINotification();
  const environment = useRelayEnvironment();

  const rescanImages = () => {
    setIsRescanning(true);
    upsertNotification({
      key: RESCAN_NOTIFICATION_KEY,
      message: t('maintenance.RescanImages'),
      open: true,
      backgroundTask: {
        status: 'pending',
        promise: scanAllNamespaces(environment, (progress) => {
          upsertNotification({
            key: RESCAN_NOTIFICATION_KEY,
            skipDesktopNotification: true,
            backgroundTask: {
              status: 'pending',
              percent:
                progress.total > 0
                  ? (progress.finished / progress.total) * 100
                  : 0,
              onChange: {
                pending: t('maintenance.RescanNamespaceProgress', {
                  finished: progress.finished,
                  total: progress.total,
                }),
              },
            },
          });
        }).finally(() => setIsRescanning(false)),
        onChange: {
          pending: t('maintenance.RescanImageScanning'),
          resolved: (data) => {
            const result = data as ScanProgress;
            return result.failed > 0
              ? t('maintenance.RescanNamespaceFinishedWithFailures', {
                  failed: result.failed,
                  total: result.total,
                })
              : t('maintenance.RescanImageFinished');
          },
          rejected: (data) =>
            getErrorMessage(data, t('maintenance.RescanFailed')),
        },
      },
    });
  };

  const settingGroupList: Array<SettingGroup> = [
    {
      'data-testid': 'maintenance-images',
      title: t('maintenance.ImagesEnvironment'),
      settingItems: [
        {
          type: 'custom',
          title: t('maintenance.RescanImageList'),
          description: t('maintenance.DescRescanImageList'),
          children: (
            <Button
              icon={<Redo2 size="1em" />}
              onClick={rescanImages}
              isLoading={isRescanning}
              label={
                isRescanning
                  ? t('maintenance.RescanImageScanning')
                  : t('maintenance.RescanImages')
              }
            />
          ),
          showResetButton: false,
        },
      ],
    },
  ];

  return <SettingList settingGroups={settingGroupList} showSearchBar />;
};

export default MaintenanceSettingList;
