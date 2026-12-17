import * as _ from 'lodash-es';

export type ArtifactRevisionStateValue =
  | 'SCANNED'
  | 'PULLING'
  | 'VERIFYING'
  | 'NEEDS_APPROVAL'
  | 'AVAILABLE'
  | 'FAILED'
  | 'REJECTED'
  | 'CLEANING';

export const ARTIFACT_REVISION_STATES = [
  'SCANNED',
  'PULLING',
  'VERIFYING',
  'NEEDS_APPROVAL',
  'AVAILABLE',
  'FAILED',
  'REJECTED',
  'CLEANING',
] as const satisfies ReadonlyArray<ArtifactRevisionStateValue>;

const CLEANABLE_STATES: ReadonlyArray<string> = [
  'NEEDS_APPROVAL',
  'AVAILABLE',
  'FAILED',
  'REJECTED',
];

type RevisionStateInput = {
  state: string;
  desiredState: string | null | undefined;
};

/** Whether `cleanupArtifactRevision` accepts the revision: a cleanable state with no request pending. */
export const isArtifactRevisionCleanable = ({
  state,
  desiredState,
}: RevisionStateInput): boolean =>
  CLEANABLE_STATES.includes(state) && _.isNil(desiredState);

/** Whether an import can start from the revision: `SCANNED` with no request pending. */
export const isArtifactRevisionImportable = ({
  state,
  desiredState,
}: RevisionStateInput): boolean => state === 'SCANNED' && _.isNil(desiredState);

const WORKING_STATES: ReadonlyArray<string> = [
  'PULLING',
  'VERIFYING',
  'CLEANING',
];

/**
 * Whether the worker still has something to do with the revision: it is
 * working, or a request (`desiredState`) has not been carried out yet.
 */
export const isArtifactRevisionInTransition = ({
  state,
  desiredState,
}: RevisionStateInput): boolean => {
  if (WORKING_STATES.includes(state)) return true;
  return !_.isNil(desiredState) && desiredState !== state;
};

type RevisionProgressInput = {
  totalBytes: number;
  downloadedBytes: number;
} | null;

/** The downloaded share of a revision in whole percent, or `null` without a size. */
export const getArtifactRevisionProgressPercent = (
  progress: RevisionProgressInput | undefined,
): number | null => {
  if (!progress || progress.totalBytes <= 0) return null;
  return Math.min(
    100,
    Math.floor((progress.downloadedBytes / progress.totalBytes) * 100),
  );
};

/**
 * The badge text of a revision: its `state`, the percent while it downloads,
 * and the target (`desiredState`) while a request is not carried out yet.
 * The import target of a revision that is already on its way is not shown.
 */
export const getArtifactRevisionStatusLabel = ({
  state,
  desiredState,
  progress,
}: RevisionStateInput & { progress?: RevisionProgressInput }): string => {
  const percent =
    state === 'PULLING' ? getArtifactRevisionProgressPercent(progress) : null;
  const base = percent === null ? state : `${state} ${percent}%`;
  const isOnItsWay =
    desiredState === 'AVAILABLE' &&
    (state === 'PULLING' || state === 'VERIFYING');
  if (!desiredState || desiredState === state || isOnItsWay) return base;
  return `${base} → ${desiredState}`;
};

type ArtifactSourceInput = {
  sourceRegistryType?: string | null;
  registry?: { type: string; url: string } | null;
};

/**
 * The source of an artifact: the registry type it was first found in, or the
 * type of its own registry. Only an artifact of its own registry has a URL.
 */
export const getArtifactSource = ({
  sourceRegistryType,
  registry,
}: ArtifactSourceInput): { name: string | null; url: string | null } => {
  if (sourceRegistryType) return { name: sourceRegistryType, url: null };
  return { name: registry?.type ?? null, url: registry?.url ?? null };
};
