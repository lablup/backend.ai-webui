/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { BackendAIClient } from '../../../hooks';
import { queryOptions } from '@tanstack/react-query';

const LOG_TAIL_LINES = 20;
// The tail is cut from the end of the log before any of it is cleaned, so a long
// log is not copied whole. Enough for 20 lines; a longer line loses its start.
const LOG_TAIL_MAX_CHARS = 64 * 1024;
const LOG_TIMEOUT_MS = 15_000;
// Model servers colour their output; the code block would print the escapes.
const ANSI_ESCAPE = new RegExp(
  `${String.fromCharCode(27)}\\[[0-9;?]*[A-Za-z]`,
  'g',
);

type StartupLogTail = { lines: string[] } | { error: unknown };

/** The one query for a session's last log lines, shared by the tail and the hints read from it. */
export const startupLogTailQueryOptions = (
  baiClient: BackendAIClient,
  {
    sessionId,
    ownerAccessKey,
    fetchKey,
  }: {
    /** Session UUID. */
    sessionId: string;
    /** The session's access key, so a log of another user's session loads. */
    ownerAccessKey: string;
    fetchKey: string;
  },
) =>
  queryOptions<StartupLogTail>({
    queryKey: ['deploymentStartupLogTail', sessionId, ownerAccessKey, fetchKey],
    // A session without a container, or one the user cannot read, answers
    // with an error the card explains instead of failing. Only the tail is cached.
    queryFn: () =>
      baiClient.get_logs(sessionId, ownerAccessKey, null, LOG_TIMEOUT_MS).then(
        (response: { result?: { logs?: string } }) => ({
          lines: (response?.result?.logs ?? '')
            .slice(-LOG_TAIL_MAX_CHARS)
            .replace(ANSI_ESCAPE, '')
            .trimEnd()
            .split('\n')
            .slice(-LOG_TAIL_LINES)
            // A progress bar redraws its line with carriage returns: show what
            // a terminal would, the text after the last one.
            .map((line) => line.replace(/\r+$/, '').split('\r').at(-1) ?? ''),
        }),
        (error: unknown) => ({ error }),
      ),
  });
