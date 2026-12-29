/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useScanImageMutation } from '../__generated__/useScanImageMutation.graphql';
import { useScanImageNamespaceMutation } from '../__generated__/useScanImageNamespaceMutation.graphql';
import {
  useScanImageStateQuery,
  type ContainerRegistryNamespaceScanState,
} from '../__generated__/useScanImageStateQuery.graphql';
import { usePainKiller } from './usePainKiller';
import { thrownPermissionDeniedCode } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useMutation,
  useRelayEnvironment,
} from 'react-relay';
import type { IEnvironment, PayloadError } from 'relay-runtime';

/** How often a scan that is not finished is read again. */
const SCAN_POLL_INTERVAL_MS = 2000;
/** The scan keeps running on the server after the wait is given up. */
const SCAN_POLL_TIMEOUT_MS = 10 * 60 * 1000;

/** A scan that reached a final state. */
export interface FinishedScan {
  id: string;
  state: Extract<ContainerRegistryNamespaceScanState, 'SUCCEEDED' | 'FAILED'>;
  scannedCount: number;
  skippedCount: number;
  failedCount: number;
}

/** A GraphQL error as the manager sends it; Relay's type drops `extensions`. */
type ManagerPayloadError = PayloadError & {
  extensions?: { code?: string };
};

/**
 * What a scan rejects with: `error_code` and `title` for a GraphQL error,
 * `scanState: 'FAILED'` for a scan that ended `FAILED`, `isTimeout` when the
 * wait ran out, or the transport error as the client raised it.
 */
export interface ScanError {
  error_code?: string;
  title?: string;
  scanState?: 'FAILED';
  failedCount?: number;
  isTimeout?: boolean;
  /** The caller's `AbortSignal` fired; the scan itself keeps running on the server. */
  isAborted?: boolean;
  /**
   * A scan of one reference that ended `SUCCEEDED` with no image written:
   * `skipped` when the name did not match the namespace or the registry has no
   * such tag, `failed` when the registry answered but the image could not be read.
   */
  noImage?: 'skipped' | 'failed';
}

/**
 * Waits `ms`; with `pauseWhenHidden`, while the tab is hidden waits until it is
 * shown again. Rejects with `isAborted` when `signal` fires.
 */
const sleep = (
  ms: number,
  {
    signal,
    pauseWhenHidden,
  }: { signal?: AbortSignal; pauseWhenHidden?: boolean },
) =>
  new Promise<void>((resolve, reject) => {
    const abort = () => {
      cleanup();
      reject({ isAborted: true } satisfies ScanError);
    };
    const timer = setTimeout(() => {
      if (pauseWhenHidden && document.hidden) return;
      cleanup();
      resolve();
    }, ms);
    const onVisible = () => {
      if (!document.hidden) {
        cleanup();
        resolve();
      }
    };
    const cleanup = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
      document.removeEventListener('visibilitychange', onVisible);
    };
    if (signal?.aborted) return abort();
    signal?.addEventListener('abort', abort);
    if (pauseWhenHidden) {
      document.addEventListener('visibilitychange', onVisible);
    }
  });

const isFinished = (
  state: ContainerRegistryNamespaceScanState,
): state is FinishedScan['state'] =>
  state === 'SUCCEEDED' || state === 'FAILED';

type RequestedScan = {
  id: string;
  state: ContainerRegistryNamespaceScanState;
  scannedCount: number;
  skippedCount: number;
  failedCount: number;
};

/** How a wait for a scan ends early or pauses. */
export interface ScanWaitOptions {
  /** Stops the polling, e.g. when the screen unmounts. */
  signal?: AbortSignal;
  /** Holds the polling while the tab is hidden. Independent of `signal`. */
  pauseWhenHidden?: boolean;
}

/**
 * Reads the scan with `node(id)` until it is `SUCCEEDED` or `FAILED`. v2 has
 * no subscription, so the state is polled.
 */
const waitForScan = async (
  environment: IEnvironment,
  requested: RequestedScan,
  { signal, pauseWhenHidden }: ScanWaitOptions = {},
): Promise<FinishedScan> => {
  const deadline = Date.now() + SCAN_POLL_TIMEOUT_MS;
  let scan: RequestedScan = requested;
  while (!isFinished(scan.state)) {
    if (Date.now() > deadline) {
      throw { isTimeout: true } satisfies ScanError;
    }
    await sleep(SCAN_POLL_INTERVAL_MS, { signal, pauseWhenHidden });
    if (signal?.aborted) throw { isAborted: true } satisfies ScanError;
    const data = await fetchQuery<useScanImageStateQuery>(
      environment,
      graphql`
        query useScanImageStateQuery($id: ID!) {
          node(id: $id) {
            ... on ContainerRegistryNamespaceScan {
              id
              state
              scannedCount
              skippedCount
              failedCount
            }
          }
        }
      `,
      { id: requested.id },
      { fetchPolicy: 'network-only' },
    ).toPromise();
    const node = data?.node;
    if (!node?.id || !node.state) {
      throw { scanState: 'FAILED' } satisfies ScanError;
    }
    scan = {
      id: node.id,
      state: node.state,
      scannedCount: node.scannedCount ?? 0,
      skippedCount: node.skippedCount ?? 0,
      failedCount: node.failedCount ?? 0,
    };
  }
  if (scan.state === 'FAILED') {
    throw {
      scanState: 'FAILED',
      failedCount: scan.failedCount,
    } satisfies ScanError;
  }
  return { ...scan, state: 'SUCCEEDED' };
};

/**
 * A scan of one reference that wrote no image did not register it, whatever
 * the state says.
 */
const requireImage = (scan: FinishedScan): FinishedScan => {
  if (scan.scannedCount === 0) {
    throw {
      noImage: scan.failedCount > 0 ? 'failed' : 'skipped',
      failedCount: scan.failedCount,
    } satisfies ScanError;
  }
  return scan;
};

const toScanError = (errors: ReadonlyArray<PayloadError>): ScanError => {
  const error = _.first(errors) as ManagerPayloadError | undefined;
  return { error_code: error?.extensions?.code, title: error?.message };
};

export interface ScanNamespaceVariables extends ScanWaitOptions {
  /** The container registry namespace `entityId`. */
  namespaceId: string;
  /** One image and tag of the namespace (`python:3.9`). Left out, the whole namespace is scanned. */
  reference?: string;
}

/**
 * `scanContainerRegistryNamespace`, resolved when the scan is `SUCCEEDED`.
 * Rejects with a `ScanError`, or with the transport error as the client
 * raised it.
 */
export const useScanContainerRegistryNamespace = () => {
  'use memo';
  const environment = useRelayEnvironment();
  const [commitScan] = useMutation<useScanImageNamespaceMutation>(graphql`
    mutation useScanImageNamespaceMutation(
      $id: UUID!
      $input: ScanContainerRegistryNamespaceInput
    ) {
      scanContainerRegistryNamespace(id: $id, input: $input) {
        id
        state
        scannedCount
        skippedCount
        failedCount
      }
    }
  `);

  return ({
    namespaceId,
    reference,
    signal,
    pauseWhenHidden,
  }: ScanNamespaceVariables) =>
    new Promise<RequestedScan>((resolve, reject) => {
      commitScan({
        variables: {
          id: namespaceId,
          input: reference ? { reference } : null,
        },
        onCompleted: (response, errors) => {
          if (errors && errors.length > 0) {
            reject(toScanError(errors));
          } else if (!response.scanContainerRegistryNamespace) {
            reject({});
          } else {
            resolve(response.scanContainerRegistryNamespace);
          }
        },
        onError: reject,
      });
    })
      .then((requested) =>
        waitForScan(environment, requested, { signal, pauseWhenHidden }),
      )
      .then((scan) => (reference ? requireImage(scan) : scan));
};

export interface ScanImageVariables extends ScanWaitOptions {
  /** The image `entityId`. */
  imageId: string;
}

/**
 * `scanImage` for one image, the Images row action, resolved when the scan is
 * `SUCCEEDED`. Rejects as `useScanContainerRegistryNamespace` does.
 */
export const useScanImage = () => {
  'use memo';
  const environment = useRelayEnvironment();
  const [commitScanImage] = useMutation<useScanImageMutation>(graphql`
    mutation useScanImageMutation($id: UUID!) {
      scanImage(id: $id) {
        id
        state
        scannedCount
        skippedCount
        failedCount
      }
    }
  `);

  return ({ imageId, signal, pauseWhenHidden }: ScanImageVariables) =>
    new Promise<RequestedScan>((resolve, reject) => {
      commitScanImage({
        variables: { id: imageId },
        onCompleted: (response, errors) => {
          if (errors && errors.length > 0) {
            reject(toScanError(errors));
          } else if (!response.scanImage) {
            reject({});
          } else {
            resolve(response.scanImage);
          }
        },
        onError: reject,
      });
    })
      .then((requested) =>
        waitForScan(environment, requested, { signal, pauseWhenHidden }),
      )
      .then(requireImage);
};

/** The copy only this caller can word: the same failure means different things. */
export interface ScanImageErrorMessages {
  /** The scan wrote no image because the registry has no such name and tag. */
  notFound: string;
  /** 403 — naming the operation the caller was actually attempting. */
  forbidden: string;
}

/**
 * Every caller invokes this from a `catch`, so it must never throw and must
 * always return something the reader can act on. The caller words the
 * not-found and 403 copy.
 */
export const useDescribeScanImageError = () => {
  'use memo';
  const { t } = useTranslation();
  const painKiller = usePainKiller();

  return (error: any, messages: ScanImageErrorMessages) => {
    if (error?.noImage === 'skipped') {
      return messages.notFound;
    }
    if (error?.noImage === 'failed') {
      return t('environment.ImageScanReadFailed');
    }
    if (error?.scanState === 'FAILED') {
      return t('environment.ImportImageScanFailedOnServer');
    }
    if (error?.isTimeout) {
      return t('environment.ImportImageScanTimedOut');
    }
    if (thrownPermissionDeniedCode(error)) {
      return messages.forbidden;
    }
    const statusCode = error?.statusCode;
    // `client.ts` stamps 408 on both its own 30s deadline and a user abort;
    // the manager keeps scanning either way, so a retry is safe.
    if (statusCode === 408) {
      return t('environment.ImportImageScanTimedOut');
    }
    if (_.isNumber(statusCode) && statusCode >= 500 && statusCode <= 599) {
      return t('environment.ImportImageScanFailedOnServer');
    }
    const title = _.isString(error?.title) ? error.title : undefined;
    const relieved = title ? painKiller.relieve(title) : undefined;
    return (
      relieved ||
      title ||
      (error?.isError ? error?.message : undefined) ||
      t('error.UnexpectedError')
    );
  };
};
