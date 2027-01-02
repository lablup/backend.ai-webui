/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { getErrorCode } from '../../helper/forbiddenError';
import {
  fetchSessionLogs,
  sessionLogRowCount,
  sessionLogText,
} from './fetchSessionLogs';
import { createMockEnvironment } from 'relay-test-utils';
import { describe, expect, it } from 'vitest';

const SESSION_ID = '11111111-2222-3333-4444-555555555555';
const KERNEL_ID = '01a08403-eacd-704d-9b18-068bc0fc7642';
const TIME = '2027-01-02T03:04:05.123456789Z';

const variables = {
  scope: { sessionId: SESSION_ID },
  kernelIds: [KERNEL_ID],
  order: 'NEWEST_FIRST',
  first: 500,
} as const;

const node = (body: string, time: string | null) => ({
  time,
  sessionId: SESSION_ID,
  kernelId: KERNEL_ID,
  replicaId: null,
  stream: time ? ('STDOUT' as const) : null,
  body,
});

describe('fetchSessionLogs', () => {
  it('sends the arguments and keeps the time to the nanosecond', async () => {
    const environment = createMockEnvironment();
    const result = fetchSessionLogs(environment, variables);

    const operation = environment.mock.getMostRecentOperation();
    expect(operation.request.node.params.name).toBe('fetchSessionLogsQuery');
    expect(operation.request.variables).toEqual({
      ...variables,
      replicaIds: null,
      since: null,
      until: null,
      stream: null,
      contains: null,
      after: null,
    });
    environment.mock.resolve(operation, {
      data: {
        scopedSessionLogConnection: {
          edges: [
            { cursor: 'c2', node: node('timed', TIME) },
            { cursor: null, node: node('stored', null) },
          ],
          pageInfo: { hasNextPage: true },
        },
      },
    });

    const page = await result;
    expect(page).toEqual({
      lines: [
        { ...node('timed', TIME), cursor: 'c2' },
        { ...node('stored', null), cursor: null },
      ],
      hasNextPage: true,
    });
    expect(sessionLogText(page.lines)).toBe(`${TIME} timed\nstored`);
  });

  it('rejects with the error code of the server', async () => {
    const environment = createMockEnvironment();
    const result = fetchSessionLogs(environment, variables);

    environment.mock.resolveMostRecentOperation({
      data: null as never,
      errors: [
        {
          message: 'unavailable',
          extensions: { code: 'log-store_read_unavailable' },
        } as { message: string },
      ],
    });

    const error = await result.catch((e) => e);
    expect(getErrorCode(error)).toBe('log-store_read_unavailable');
  });
});

describe('sessionLogRowCount', () => {
  const rows = (...bodies: Array<string>) =>
    sessionLogRowCount(
      bodies.map((body) => ({ ...node(body, null), cursor: null })),
    );

  it.each([
    [[], 0],
    [['a', 'b'], 2],
    [['10%\r50%\r100%'], 3],
    [['a\r\nb', 'c'], 3],
    // A trailing `\r` joins the newline after it into one break.
    [['a\r', 'b'], 2],
    [['a\n', ''], 3],
  ])('counts %j as %i rows', (bodies, count) => {
    expect(rows(...bodies)).toBe(count);
  });
});
