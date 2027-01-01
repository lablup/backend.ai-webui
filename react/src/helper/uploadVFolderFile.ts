/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Uploads to the `/v1/uploads` (tus 1.0) route of the Storage Proxy.
*/
import {
  normalizeVFolderPath,
  vfolderUploadMetadata,
  type VFolderFiles,
} from 'backend.ai-client';
import * as tus from 'tus-js-client';

type UploadFiles = Pick<
  VFolderFiles,
  'token' | 'discardToken' | 'request' | 'mkdir'
>;

// Well over the minute the server holds the lock of an append whose connection
// was lost (`defaultTransferIdleTimeout`).
const RETRY_DELAYS = [0, 3000, 5000, 10000, 20000, 30000, 30000];
const INVALID_ADDRESS = 'The Storage Proxy gave no valid upload address';

/** A failure this module found itself, and whether the request may go again. */
class UploadRefusal extends Error {
  constructor(
    readonly reason: unknown,
    readonly retry: boolean,
  ) {
    super('upload refused');
  }
}

/** A refusal of the Storage Proxy in the shape of a manager error. */
const problemOf = (status: number, body: string) => {
  let problem: { title?: string; msg?: string; error_code?: string } | null;
  try {
    problem = JSON.parse(body);
  } catch {
    problem = null;
  }
  const title = problem?.title ?? `HTTP ${status}`;
  return {
    statusCode: status,
    title,
    msg: problem?.msg,
    message: problem?.msg ?? title,
    error_code: problem?.error_code ?? '',
  };
};

/** Whether a failed token issue may succeed when asked again. */
const isTransient = (error: unknown) => {
  const { statusCode, type } = (error ?? {}) as {
    statusCode?: number;
    type?: string;
  };
  return (
    (statusCode ?? 0) >= 500 ||
    statusCode === 408 ||
    type === 'https://api.backend.ai/probs/client-request-error'
  );
};

const uploadsURL = (proxy: string) => `${proxy.replace(/\/+$/, '')}/v1/uploads`;

const isReadable = (file: File) =>
  file
    .slice(0, 1)
    .arrayBuffer()
    .then(
      () => true,
      () => false,
    );

/** The first token of an upload, asked for again as its requests are. */
const firstToken = async (files: UploadFiles, vfolderId: string) => {
  for (let attempt = 0; ; attempt++) {
    try {
      return await files.token(vfolderId, ['upload']);
    } catch (error) {
      if (!isTransient(error) || attempt >= RETRY_DELAYS.length) throw error;
      await new Promise((done) => setTimeout(done, RETRY_DELAYS[attempt]));
    }
  }
};

/**
 * What the caller may show. The error of tus names the request URL and the
 * whole answer, so none of its text is passed on.
 */
const toFailure = (error: Error | tus.DetailedError, endpoint: string) => {
  const { causingError, originalRequest, originalResponse } =
    error as Partial<tus.DetailedError>;
  if (causingError instanceof UploadRefusal) return causingError.reason;
  const status = originalResponse?.getStatus();
  if (status && status >= 300) {
    return problemOf(status, originalResponse!.getBody());
  }
  // A file the browser cannot read, among others.
  if (causingError instanceof Error) return causingError;
  if (originalRequest && !status) {
    const { origin } = new URL(endpoint);
    const message = `Cannot connect to the Storage Proxy at ${origin}`;
    return { type: 'storage-proxy-unreachable', message, origin };
  }
  return { message: 'The Storage Proxy gave an invalid answer' };
};

/**
 * Make the directories of the files of a folder pick below `currentPath`, each
 * once and its parent first. A file under a directory that cannot be made gets
 * that error.
 */
export function createUploadFolders(
  files: Pick<UploadFiles, 'mkdir'>,
  vfolderId: string,
  currentPath: string,
) {
  const made = new Map<string, Promise<void>>();
  const parentOf = (path: string) =>
    path.slice(0, Math.max(path.lastIndexOf('/'), 0));

  const make = (directory: string): Promise<void> => {
    if (!directory) return Promise.resolve();
    let pending = made.get(directory);
    if (!pending) {
      pending = make(parentOf(directory)).then(() =>
        files
          .mkdir(vfolderId, normalizeVFolderPath(`${currentPath}/${directory}`))
          .catch((error: unknown) => {
            // It exists already. A full volume is a 409 of another code.
            const { error_code } = error as { error_code?: string };
            if (error_code !== 'storage-proxy-file_create_conflict') {
              throw error;
            }
          }),
      );
      made.set(directory, pending);
    }
    return pending;
  };

  return (relativePath: string) => make(parentOf(relativePath));
}

/**
 * Upload one file. Every request takes the file token of that moment, so that a
 * long upload goes on with a new one.
 */
export async function uploadVFolderFile({
  files,
  vfolderId,
  path,
  file,
  overwrite = false,
  chunkSize,
  onProgress,
}: {
  files: UploadFiles;
  vfolderId: string;
  path: string;
  file: File;
  overwrite?: boolean;
  chunkSize: number;
  onProgress?: (bytesUploaded: number, bytesTotal: number) => void;
}): Promise<void> {
  const endpoint = uploadsURL((await firstToken(files, vfolderId)).url);
  let sent: ReturnType<UploadFiles['token']> | undefined;
  let wasUnauthorized = false;
  /** The HEAD after a refused append has no body to tell the reason. */
  let appendProblem: ReturnType<typeof problemOf> | undefined;

  return new Promise((resolve, reject) => {
    const upload: tus.Upload = new tus.Upload(file, {
      endpoint,
      retryDelays: RETRY_DELAYS,
      chunkSize,
      storeFingerprintForResuming: false,
      metadata: vfolderUploadMetadata(path, overwrite),
      onProgress,
      onBeforeRequest: async (req) => {
        const issued = files.token(vfolderId, ['upload']);
        const grant = await issued.catch((error: unknown) => {
          throw new UploadRefusal(error, isTransient(error));
        });
        // `Location` is the server's word: the token stays below the uploads
        // of its own Storage Proxy.
        const uploads = new URL(uploadsURL(grant.url)).href;
        const target = new URL(req.getURL()).href;
        if (target !== uploads && !target.startsWith(`${uploads}/`)) {
          throw new UploadRefusal({ message: INVALID_ADDRESS }, false);
        }
        sent = issued;
        req.setHeader('Authorization', `Bearer ${grant.token}`);
      },
      onAfterResponse: (req, res) => {
        const status = res.getStatus();
        const method = req.getMethod();
        if (status < 300) {
          // A HEAD that passes does not show that the token can write.
          if (method !== 'HEAD') wasUnauthorized = false;
          return;
        }
        const problem = problemOf(status, res.getBody());
        if (method === 'PATCH') appendProblem = problem;
        if (status === 401) {
          if (sent) files.discardToken(vfolderId, ['upload'], sent);
          const retry = !wasUnauthorized;
          wasUnauthorized = true;
          throw new UploadRefusal(problem, retry);
        }
        // tus would upload anew after any refused HEAD but a locked one.
        if (method === 'HEAD' && status !== 404 && status !== 423) {
          throw new UploadRefusal(
            appendProblem?.statusCode === status ? appendProblem : problem,
            status >= 500,
          );
        }
      },
      onShouldRetry: (error) => {
        if (error.causingError instanceof UploadRefusal) {
          return error.causingError.retry;
        }
        const status = error.originalResponse?.getStatus() ?? 0;
        // A 409 of an append is an offset to read again.
        if (status === 409) {
          return error.originalRequest.getMethod() !== 'POST';
        }
        if (status === 423 || status >= 500) return true;
        // No answer. Offline too: the network may be back before the delays end.
        return status === 0;
      },
      onSuccess: () => resolve(),
      onError: async (error) => {
        const failure = toFailure(error, endpoint);
        // Remove what the server keeps of the upload.
        if (upload.url?.startsWith(`${endpoint}/`)) {
          files
            .request(
              vfolderId,
              ['upload'],
              `/v1/uploads/${upload.url.slice(endpoint.length + 1)}`,
              { method: 'DELETE', headers: { 'Tus-Resumable': '1.0.0' } },
            )
            .catch(() => {});
        }
        // The browser also fails a request whose file was removed or changed.
        if (
          (failure as { type?: string }).type === 'storage-proxy-unreachable' &&
          !(await isReadable(file))
        ) {
          return reject({
            message: 'The file cannot be read. It was moved or changed.',
          });
        }
        reject(failure);
      },
    });
    upload.start();
  });
}
