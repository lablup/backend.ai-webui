/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

export type StartupHintId =
  | 'gpuOutOfMemory'
  | 'outOfMemory'
  | 'portInUse'
  | 'fileNotFound'
  | 'missingPackage'
  | 'invalidArguments'
  | 'huggingFaceAccess';

// TODO: let a connected AI model suggest the causes instead of this fixed table (#12030).
// In the order the card lists them.
const STARTUP_HINT_PATTERNS: ReadonlyArray<{
  id: StartupHintId;
  pattern: RegExp;
}> = [
  {
    id: 'gpuOutOfMemory',
    pattern:
      /(?:CUDA|HIP) out of memory|CUDA error: out of memory|torch\.(?:cuda\.)?OutOfMemoryError|No available memory for the cache blocks|than the maximum number of tokens that can be stored in KV cache/i,
  },
  {
    // A shell reports a child the kernel's OOM killer stopped as "Killed".
    id: 'outOfMemory',
    pattern:
      /^\s*Killed\s*$|\s\d+\s+Killed\b|[Oo]ut of memory: Killed process|OOMKilled|\bMemoryError\b|Cannot allocate memory/m,
  },
  {
    id: 'portInUse',
    pattern: /Address already in use|EADDRINUSE/i,
  },
  {
    id: 'fileNotFound',
    pattern:
      /No such file or directory|FileNotFoundError|is not a local folder|model definition file not found/i,
  },
  {
    id: 'missingPackage',
    pattern:
      /ModuleNotFoundError|No module named|command not found|executable file not found|\bsh: \d+: \S+: not found/i,
  },
  {
    id: 'invalidArguments',
    pattern:
      /error: unrecognized arguments|error: argument -|error: the following arguments are required|No such option: -/i,
  },
  {
    id: 'huggingFaceAccess',
    pattern:
      /GatedRepoError|gated repo|RepositoryNotFoundError|Repository Not Found for url|is not a valid model identifier|401 Client Error.*huggingface\.co/i,
  },
];

export interface StartupHintInput {
  /** The loaded container log lines; empty until the user loads them. */
  lines: ReadonlyArray<string>;
  /** The message and error code the scheduling history recorded. */
  message?: string | null;
  errorCode?: string | null;
}

/** The known startup failure causes the log and the recorded error mention. */
export const matchStartupHints = ({
  lines,
  message,
  errorCode,
}: StartupHintInput): StartupHintId[] => {
  const text = [...lines, message ?? '', errorCode ?? ''].join('\n');
  return STARTUP_HINT_PATTERNS.filter(({ pattern }) => pattern.test(text)).map(
    ({ id }) => id,
  );
};
