import { useTheme } from '@lablup/ui-common/theme';
import * as _ from 'lodash-es';

export * from './astryxTagVariant';
export * from './combineFilters';
export { detectCodeLanguage } from './codeLanguage';
export * from './durationFormatter';
export * from './formatNumber';
export * from './resourceSlot';
export * from './inputValidationError';
export * from './lazyWithPreload';
export * from './permissionDenied';
export * from './runtimeVariantPresetUI';
export * from './unitConversion';
export * from './updateInput';
export * from './usePartialBulkFailures';
export * from './vfolderHostPermission';

/*
 to-astryx TICKET 30-D — `transformSorterToOrderString` was removed here.

 It adapted the `sorter` argument of antd `Table.onChange` into the Backend.AI
 `-field` order string, and the antd `BAITable` was its only caller. With that
 engine deleted the function had no consumer left (the Astryx engine builds
 the order string directly from `TableSortState` in `BAITable`), and its
 `SorterResult` parameter was the SOLE antd import in this module — which the
 import-graph gate ranks as a 606-file taint hub. Dropping it makes
 `helper/index.ts` antd-free.
*/

/** The manager's "no limit" sentinel for count fields; rendered as ∞. */
export const SIGNED_32BIT_MAX_INT = 2147483647;

export const localeCompare = (a?: string | null, b?: string | null) => {
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  return a.localeCompare(b);
};

type KnownGlobalIdType =
  | 'VirtualFolderNode'
  | 'VFolder'
  | 'ComputeSessionNode'
  | 'GroupNode'
  | 'UserNode'
  | 'ProjectNode'
  | 'ModelDeployment'
  | 'ModelRevision'
  | 'ImageV2'
  | 'ContainerRegistryNode';

/**
 * @deprecated Pass the `entityId` (UUID) field to URLs, select values and
 * request variables. Relay `id` is a store key only.
 */
export const toGlobalId = (type: KnownGlobalIdType, id: string): string => {
  return btoa(`${type}:${id}`);
};

/**
 * @deprecated Select the `entityId` (UUID) field instead of decoding the
 * Relay `id`.
 */
export const toLocalId = (globalId: string): string => {
  return atob(globalId).split(':')?.[1];
};

/**
 * Filters out empty values from an array. An item is considered "empty" if it is:
 * - `undefined`
 * - `null`
 * - an empty string (`''`)
 * - `false`
 * - `true`
 * - any numbers
 * - an empty array (`[]`)
 * - an empty object (`{}`)
 *
 * Uses lodash's `isEmpty` function for the check.
 * Array-like values such as arguments objects, arrays, buffers, strings, or jQuery-like collections are considered empty if they have a length of 0. Similarly, maps and sets are considered empty if they have a
 *
 * @typeParam T - The type of the array elements to retain.
 * @param arr - The array to filter, which may contain empty values.
 * @returns A new array containing only the non-empty values of type `T`.
 */
export const filterOutEmpty = <T>(
  arr: Array<T | undefined | null | '' | false | any[] | object>,
): Array<T> => _.filter(arr, (item) => !_.isEmpty(item)) as Array<T>;

/**
 * Start-cases a string while preserving dot (`.`) separators, so version-like
 * tokens (e.g. `py3.9`) keep their dots instead of being split into words.
 *
 * Mirrors the v1 `preserveDotStartCase` helper used by the image metadata
 * tag aliasing logic.
 */
export function preserveDotStartCase(str: string = '') {
  // Temporarily replace periods with a unique placeholder
  const placeholder = '<<<DOT>>>';
  const tempStr = str.replace(/\./g, placeholder);

  const startCased = _.startCase(tempStr);

  // Replace the placeholder back with periods
  return startCased.replace(new RegExp(placeholder, 'g'), '.');
}

/**
 * Filters out `null` and `undefined` values from an array of objects.
 *
 * @template T - The type of objects in the array.
 * @param arr - The array to filter, which may contain `null` or `undefined` values, or be itself `null` or `undefined`.
 * @returns A new array containing only the non-null and non-undefined objects from the input array.
 */
export function filterOutNullAndUndefined<T extends { [key: string]: any }>(
  arr: ReadonlyArray<T | null | undefined> | null | undefined,
): T[] {
  if (arr === null || arr === undefined) {
    return [];
  }
  return arr.filter((item) => item !== null && item !== undefined);
}

/**
 * Returns a shallow copy of the input object with all properties whose values are `null` or `undefined` omitted.
 *
 * @typeParam T - The type of the input object.
 * @param input - The object to omit `null` and `undefined` values from.
 * @returns A new object with the same properties as `input`, except those with `null` or `undefined` values.
 */
export const omitNullAndUndefinedFields = <T extends Record<string, any>>(
  input: T,
): Partial<T> => {
  return Object.fromEntries(
    Object.entries(input).filter(
      ([, value]) => value !== null && value !== undefined,
    ),
  ) as Partial<T>;
};

/**
 * Generates a random string of alphabetic characters.
 *
 * @param n - The length of the random string to generate. Defaults to 3.
 * @returns A random string containing uppercase and lowercase letters of the specified length.
 *
 * @example
 * ```typescript
 * generateRandomString(); // Returns a 3-character string like "AbC"
 * generateRandomString(5); // Returns a 5-character string like "XyZaB"
 * ```
 *
 * @remarks
 * The function uses a base-52 number system where:
 * - Characters 0-25 map to uppercase letters A-Z
 * - Characters 26-51 map to lowercase letters a-z
 */
export const generateRandomString = (n = 3) => {
  let randNum = Math.floor(Math.random() * 52 * 52 * 52);

  const parseNum = (num: number) => {
    if (num < 26) return String.fromCharCode(65 + num);
    else return String.fromCharCode(97 + num - 26);
  };

  let randStr = '';

  for (let i = 0; i < n; i++) {
    randStr += parseNum(randNum % 52);
    randNum = Math.floor(randNum / 52);
  }

  return randStr;
};

export const isValidUUID = (uuid: string) => {
  const regex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  return regex.test(uuid);
};

/**
 * Resolve a UUID from either a raw UUID or a Strawberry global id like
 * `ImageV2:<uuid>`. Useful for mutation inputs that are declared as `ID!`
 * but parsed as `UUID!` server-side — callers can pass either form and get
 * a clean UUID back. `toLocalId` calls `atob`, which throws on non-base64
 * input, so we guard with try/catch and verify the decoded value is a UUID.
 */
export const safeDecodeUuid = (idOrGlobalId: string): string | undefined => {
  if (isValidUUID(idOrGlobalId)) return idOrGlobalId;
  try {
    const decoded = toLocalId(idOrGlobalId);
    return decoded && isValidUUID(decoded) ? decoded : undefined;
  } catch {
    return undefined;
  }
};

export const convertToUUID = (id: string): string => {
  if (isValidUUID(id)) {
    return id;
  }
  return id.replace(
    /([0-9a-fA-F]{8})([0-9a-fA-F]{4})([0-9a-fA-F]{4})([0-9a-fA-F]{4})([0-9a-fA-F]{12})/,
    '$1-$2-$3-$4-$5',
  );
};

export * from './newLineToBrElement';

export type SemanticColor =
  'success' | 'info' | 'warning' | 'error' | 'default';

export const useSemanticColorMap = (): Record<SemanticColor, string> => {
  const { token } = useTheme();
  return {
    success: token('--color-success'),
    info: token('--color-info'),
    warning: token('--color-warning'),
    error: token('--color-error'),
    default: token('--color-border-emphasized'),
  };
};

export type DownloadFailureReason =
  'unreachable' | 'rejected' | 'popup-blocked';

/**
 * Thrown when a download never reached the browser's download manager.
 *
 * Handing a URL to `<a download>` (or `window.open`) tells the caller nothing
 * about what the browser did with it, so without this the UI reports success
 * for a file that never arrives — FR-3927.
 */
export class DownloadFailedError extends Error {
  readonly reason: DownloadFailureReason;
  readonly origin: string;
  readonly status?: number;
  readonly originalError?: unknown;

  constructor(
    downloadURL: string,
    reason: DownloadFailureReason,
    {
      status,
      originalError,
    }: { status?: number; originalError?: unknown } = {},
  ) {
    super(`Download failed (${reason}${status ? ` ${status}` : ''})`);
    this.name = 'DownloadFailedError';
    this.reason = reason;
    this.origin = originOf(downloadURL);
    this.status = status;
    this.originalError = originalError;
  }
}

const originOf = (url: string): string => {
  try {
    return new URL(url, globalThis.location?.href).origin;
  } catch {
    return url;
  }
};

// A proxy that never answers (a firewalled or wrong port) would otherwise hold
// the button's pending state for the browser's own connect timeout.
export const DOWNLOAD_PROBE_TIMEOUT_MS = 15_000;

/**
 * Ask the storage proxy for the download before the browser is told to save
 * it, so an unreachable proxy, a blocked insecure download or a refused token
 * surfaces as an error instead of a silent no-op.
 *
 * The storage proxy has allowed cross-origin GETs on `/download` and
 * `/download-archive` since 22.03.0, and its download token is a stateless JWT
 * valid until `exp` — so this costs one extra request whose body is dropped as
 * soon as the status line arrives, and the token still works for the real
 * transfer. It does not support `HEAD` (405).
 */
const verifyDownloadURL = async (downloadURL: string): Promise<void> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DOWNLOAD_PROBE_TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(downloadURL, { signal: controller.signal });
  } catch (error) {
    throw new DownloadFailedError(downloadURL, 'unreachable', {
      originalError: error,
    });
  } finally {
    clearTimeout(timer);
  }
  // Only the status line was wanted; cancelling ends the probe transfer rather
  // than streaming the whole file a second time.
  void response.body?.cancel().catch(() => {});
  if (!response.ok) {
    throw new DownloadFailedError(downloadURL, 'rejected', {
      status: response.status,
    });
  }
};

/**
 * Initiate a file download from a URL with a custom filename.
 * Handles iOS Safari separately by opening a new window.
 *
 * Rejects with a {@link DownloadFailedError} when the download did not start.
 */
export const initiateDownload = async (
  downloadURL: string,
  fileName: string,
): Promise<void> => {
  await verifyDownloadURL(downloadURL);

  // @ts-ignore - iOS Safari (set by manifest/app.js)
  if (globalThis.iOSSafari) {
    if (!window.open(downloadURL, '_blank')) {
      throw new DownloadFailedError(downloadURL, 'popup-blocked');
    }
    return;
  }

  const downloadLink = document.createElement('a');
  downloadLink.style.display = 'none';
  downloadLink.href = downloadURL;
  downloadLink.download = fileName;
  downloadLink.addEventListener('click', (e) => {
    e.stopPropagation();
  });
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
};

/**
 * A CSS length token (`'8px'`, `'0.5rem'`) as a pixel number, for props that
 * take numbers. Astryx 0.7 declares `--spacing-*` in rem.
 */
export const cssLengthToPx = (length: string): number => {
  const value = parseFloat(length);
  if (!length.trim().endsWith('rem')) return value;
  const rootFontSize =
    typeof document === 'undefined'
      ? NaN
      : parseFloat(getComputedStyle(document.documentElement).fontSize);
  return value * (Number.isFinite(rootFontSize) ? rootFontSize : 16);
};
