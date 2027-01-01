import { normalizeVFolderPath, type VFolderFiles } from './vfolder-files';

const TUS_HEADERS = { 'Tus-Resumable': '1.0.0' };

/** The values of `Upload-Metadata` that name the target of an upload. */
export function vfolderUploadMetadata(
  path: string,
  overwrite = false,
): Record<string, string> {
  return {
    path: normalizeVFolderPath(path),
    ...(overwrite ? { overwrite: 'true' } : {}),
  };
}

/** tus `key base64` pairs, each value as the base64 of its UTF-8 bytes. */
const encodeMetadata = (values: Record<string, string>) =>
  Object.entries(values)
    .map(([key, value]) => {
      const bytes = new TextEncoder().encode(value);
      return `${key} ${btoa(String.fromCharCode(...bytes))}`;
    })
    .join(',');

/** The route of the created upload, on the Storage Proxy of the token only. */
async function uploadRoute(
  files: VFolderFiles,
  vfolderId: string,
  location: string | null,
): Promise<string> {
  const { url } = await files.token(vfolderId, ['upload']);
  const uploads = new URL(`${url.replace(/\/+$/, '')}/v1/uploads`);
  // `Location` is relative to `/v1/uploads`.
  const target = location ? new URL(location, uploads).href : '';
  const id = target.startsWith(`${uploads.href}/`)
    ? target.slice(uploads.href.length + 1)
    : '';
  if (!/^[^/?#]+$/.test(id)) {
    const message = 'The Storage Proxy gave no valid upload address';
    throw { isError: true, title: message, message };
  }
  return `/v1/uploads/${id}`;
}

/**
 * Save a small content as one file of the folder: one tus creation and, unless
 * it is empty, one append. An existing file is replaced only with `overwrite`.
 */
export async function saveVFolderContent(
  files: VFolderFiles,
  vfolderId: string,
  path: string,
  content: Blob,
  overwrite = false,
): Promise<void> {
  const created = await files.request(vfolderId, ['upload'], '/v1/uploads', {
    method: 'POST',
    headers: {
      ...TUS_HEADERS,
      'Upload-Length': String(content.size),
      'Upload-Metadata': encodeMetadata(vfolderUploadMetadata(path, overwrite)),
    },
  });
  // The server completes a file of length 0 at its creation.
  if (content.size === 0) return;

  const route = await uploadRoute(
    files,
    vfolderId,
    created.headers.get('Location'),
  );
  try {
    await files.request(vfolderId, ['upload'], route, {
      method: 'PATCH',
      headers: {
        ...TUS_HEADERS,
        'Upload-Offset': '0',
        'Content-Type': 'application/offset+octet-stream',
      },
      body: content,
    });
  } catch (error) {
    await files
      .request(vfolderId, ['upload'], route, {
        method: 'DELETE',
        headers: TUS_HEADERS,
      })
      .catch(() => {});
    throw error;
  }
}
