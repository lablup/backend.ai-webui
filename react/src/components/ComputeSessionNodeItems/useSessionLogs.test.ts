/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SessionLogPage } from './fetchSessionLogs';
import { useSessionLogs, type SessionLogSource } from './useSessionLogs';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-relay', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-relay')>()),
  useRelayEnvironment: () => 'relay-environment',
}));

const getLogs = vi.fn();
vi.mock('./fetchSessionLogs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./fetchSessionLogs')>()),
  fetchSessionLogs: (_: unknown, variables: unknown) => getLogs(variables),
}));

const SOURCE: SessionLogSource = {
  scope: { sessionId: 'session' },
  kernelIds: ['kernel-1'],
};
const T1 = '2027-01-02T03:04:05.000000001Z';
const T2 = '2027-01-02T03:04:05.000000002Z';

const line = (body: string, time: string | null, cursor = body) => ({
  time,
  sessionId: 'session',
  kernelId: 'kernel-1',
  stream: 'STDOUT' as const,
  body,
  cursor,
});
const page = (
  lines: SessionLogPage['lines'],
  hasNextPage = false,
): SessionLogPage => ({ lines, hasNextPage });

const conflict = () =>
  Object.assign(new Error('conflict'), {
    source: {
      errors: [{ extensions: { code: 'log-store_read_conflict' } }],
    },
  });

const render = async (endedAt?: string) => {
  const hook = renderHook(({ source }) => useSessionLogs(source, endedAt), {
    initialProps: { source: SOURCE },
  });
  await waitFor(() => expect(hook.result.current.isRefreshing).toBe(false));
  return hook;
};
const bodies = (hook: Awaited<ReturnType<typeof render>>) =>
  hook.result.current.lines?.map((l) => l.body);
const refresh = (hook: Awaited<ReturnType<typeof render>>, isAuto = true) =>
  act(() => hook.result.current.refresh({ isAuto }));

afterEach(() => {
  vi.resetAllMocks();
});

describe('useSessionLogs', () => {
  it('skips the lines it has at `since` by count, then reads on by cursor', async () => {
    getLogs.mockResolvedValueOnce(
      page([line('same', T2), line('same', T2), line('a', T1)]),
    );
    const hook = await render();

    getLogs.mockResolvedValueOnce(
      page([line('same', T2), line('same', T2), line('same', T2, 'c1')]),
    );
    await refresh(hook);
    expect(getLogs).toHaveBeenLastCalledWith({
      ...SOURCE,
      since: T2,
      order: 'OLDEST_FIRST',
      first: 500,
      after: null,
    });
    expect(bodies(hook)).toEqual(['a', 'same', 'same', 'same']);
    expect(hook.result.current.addedCount).toBe(1);

    // No line: the cursor stays.
    getLogs.mockResolvedValue(page([]));
    await refresh(hook);
    await refresh(hook);
    expect(getLogs).toHaveBeenLastCalledWith(
      expect.objectContaining({ since: T2, after: 'c1' }),
    );
    expect(bodies(hook)).toHaveLength(4);
  });

  it('reads without `since` after an empty first page', async () => {
    getLogs.mockResolvedValueOnce(page([]));
    const hook = await render();

    getLogs.mockResolvedValueOnce(page([line('first', T1, 'c1')]));
    await refresh(hook);
    expect(getLogs).toHaveBeenLastCalledWith(
      expect.objectContaining({ since: null, after: null }),
    );

    getLogs.mockResolvedValueOnce(page([line('second', T2, 'c2')]));
    await refresh(hook);
    expect(getLogs).toHaveBeenLastCalledWith(
      expect.objectContaining({ since: null, after: 'c1' }),
    );
    expect(bodies(hook)).toEqual(['first', 'second']);
  });

  it('reads at most five pages of new lines in one refresh', async () => {
    getLogs.mockResolvedValueOnce(page([]));
    const hook = await render();

    let n = 0;
    getLogs.mockImplementation(async () => page([line(`${++n}`, T1)], true));
    await refresh(hook);
    expect(bodies(hook)).toEqual(['1', '2', '3', '4', '5']);
  });

  it('puts older lines in front while a refresh adds new ones', async () => {
    getLogs.mockResolvedValueOnce(
      page([line('c', T2, 'newest-c'), line('b', T1, 'newest-b')], true),
    );
    const hook = await render();

    let resolveOlder!: (value: SessionLogPage) => void;
    getLogs.mockReturnValueOnce(
      new Promise<SessionLogPage>((resolve) => {
        resolveOlder = resolve;
      }),
    );
    getLogs.mockResolvedValueOnce(page([line('c', T2), line('d', T2)]));
    let older!: Promise<void>;
    act(() => {
      older = hook.result.current.loadOlder();
    });
    await refresh(hook);
    await act(async () => {
      resolveOlder(page([line('a', T1)]));
      await older;
    });

    expect(getLogs.mock.calls[1][0]).toEqual({
      ...SOURCE,
      order: 'NEWEST_FIRST',
      first: 500,
      after: 'newest-b',
    });
    expect(bodies(hook)).toEqual(['a', 'b', 'c', 'd']);
    expect(hook.result.current.olderCount).toBe(1);
    expect(hook.result.current.hasOlder).toBe(false);
  });

  it('starts over on a conflict, and shows it when it repeats', async () => {
    getLogs.mockResolvedValueOnce(page([line('old', T1)]));
    const hook = await render();

    getLogs.mockRejectedValueOnce(conflict());
    getLogs.mockResolvedValueOnce(page([line('again', T2)]));
    await refresh(hook);
    expect(getLogs.mock.calls[2][0]).toMatchObject({ order: 'NEWEST_FIRST' });
    expect(bodies(hook)).toEqual(['again']);
    expect(hook.result.current.error).toBeNull();

    getLogs.mockRejectedValueOnce(conflict());
    await refresh(hook);
    expect(getLogs).toHaveBeenCalledTimes(4);
    expect(hook.result.current.error).toBeTruthy();
    expect(bodies(hook)).toEqual(['again']);
  });

  it('drops a response of the previous source', async () => {
    let resolveFirst!: (value: SessionLogPage) => void;
    getLogs.mockReturnValueOnce(
      new Promise<SessionLogPage>((resolve) => {
        resolveFirst = resolve;
      }),
    );
    getLogs.mockResolvedValueOnce(page([line('of kernel 2', T2)]));
    const hook = renderHook(({ source }) => useSessionLogs(source), {
      initialProps: { source: SOURCE },
    });
    hook.rerender({ source: { ...SOURCE, kernelIds: ['kernel-2'] } });
    await act(async () => resolveFirst(page([line('of kernel 1', T1)])));

    expect(hook.result.current.lines?.map((l) => l.body)).toEqual([
      'of kernel 2',
    ]);
  });

  it('is complete for a stored output, and reads no more', async () => {
    getLogs.mockResolvedValueOnce(page([line('stored', null)]));
    const hook = await render();

    expect(hook.result.current.isComplete).toBe(true);
    await refresh(hook, false);
    expect(getLogs).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['5 minutes 10 seconds ago', 310_000, true],
    ['a minute ago', 60_000, false],
  ])('of a session ended %s: complete is %s', async (_, ago, isComplete) => {
    getLogs.mockResolvedValueOnce(page([line('a', T1)]));
    const hook = await render(new Date(Date.now() - ago).toISOString());

    expect(hook.result.current.isComplete).toBe(isComplete);
  });
});
