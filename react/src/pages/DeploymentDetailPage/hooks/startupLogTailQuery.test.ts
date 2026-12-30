/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { BackendAIClient } from '../../../hooks';
import { startupLogTailQueryOptions } from './startupLogTailQuery';
import { describe, expect, it, vi } from 'vitest';

const tailOf = async (logs: string) => {
  const baiClient = {
    get_logs: vi.fn().mockResolvedValue({ result: { logs } }),
  } as unknown as BackendAIClient;
  const { queryFn } = startupLogTailQueryOptions(baiClient, {
    sessionId: 'session-1',
    ownerAccessKey: 'AKIAOWNER',
    fetchKey: 'first',
  });
  const tail = await (queryFn as () => Promise<unknown>)();
  return (tail as { lines: string[] }).lines;
};

describe('startupLogTailQueryOptions', () => {
  it('keeps the last 20 lines', async () => {
    const lines = await tailOf(
      Array.from({ length: 30 }, (_, index) => `line ${index + 1}`).join('\n') +
        '\n',
    );
    expect(lines).toHaveLength(20);
    expect(lines[0]).toBe('line 11');
    expect(lines.at(-1)).toBe('line 30');
  });

  it('shows a progress bar redrawn with carriage returns as its last state', async () => {
    const redraws = Array.from(
      { length: 500 },
      (_, index) => `Loading weights: ${index / 5}%`,
    ).join('\r');
    const lines = await tailOf(`starting\n${redraws}\r\nready\n`);
    expect(lines).toEqual(['starting', 'Loading weights: 99.8%', 'ready']);
  });

  it('reads only the end of a very long log', async () => {
    const lines = await tailOf(`${'x'.repeat(200_000)}\nlast line\n`);
    expect(lines.at(-1)).toBe('last line');
    expect(lines.join('\n').length).toBeLessThanOrEqual(64 * 1024);
  });
});
