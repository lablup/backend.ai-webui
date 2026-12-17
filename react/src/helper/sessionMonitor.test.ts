import {
  buildSessionMonitorDefaultCondition,
  getNearestIdleCheck,
  isOwnerCondition,
  isReadableSessionMonitorCondition,
  parseSessionMonitorCondition,
  pickDueAlerts,
  rankSessions,
  readAlertedRecords,
  summarizeSessions,
  sumOccupiedSlots,
  toSessionMonitorEntry,
  type SessionMonitorEntry,
} from './sessionMonitor';
import { describe, expect, it } from 'vitest';

const NOW = 1_700_000_000_000;

const entry = (
  overrides: Partial<SessionMonitorEntry> & { id: string },
): SessionMonitorEntry => ({
  name: overrides.id,
  userId: null,
  status: 'RUNNING',
  createdAt: '2026-01-01T00:00:00Z',
  nearest: null,
  deadline: null,
  ...overrides,
});

const checker = (type: string, name = type) => ({ type, name });
const at = (seconds: number) => new Date(NOW + seconds * 1000).toISOString();

describe('getNearestIdleCheck', () => {
  it('picks the check that expires first', () => {
    expect(
      getNearestIdleCheck(
        [
          { expireAt: at(7200), idleChecker: checker('session_lifetime') },
          { expireAt: at(540), idleChecker: checker('utilization', 'Util') },
        ],
        NOW,
      ),
    ).toEqual({ key: 'utilization', name: 'Util', remaining: 540 });
  });

  it('ignores checks without a deadline or a checker', () => {
    expect(
      getNearestIdleCheck(
        [
          { expireAt: null, idleChecker: checker('utilization') },
          { expireAt: at(60), idleChecker: null },
        ],
        NOW,
      ),
    ).toBeNull();
    expect(getNearestIdleCheck(undefined, NOW)).toBeNull();
  });

  it('ignores a check that already expired', () => {
    expect(
      getNearestIdleCheck(
        [{ expireAt: at(-5), idleChecker: checker('utilization') }],
        NOW,
      ),
    ).toBeNull();
  });
});

describe('toSessionMonitorEntry', () => {
  it('anchors the deadline to the fetch time', () => {
    const result = toSessionMonitorEntry(
      {
        entityId: 's1',
        name: 'train',
        state: 'RUNNING',
        user: { entityId: 'u1' },
      },
      [{ expireAt: at(60), idleChecker: checker('utilization') }],
      NOW,
    );
    expect(result.deadline).toBe(NOW + 60_000);
    expect(result.nearest?.key).toBe('utilization');
    expect(result.userId).toBe('u1');
    expect(result.id).toBe('s1');
  });
});

describe('rankSessions', () => {
  it('orders by soonest deadline, then newest session', () => {
    const ranked = rankSessions([
      entry({ id: 'old', createdAt: '2026-01-01T00:00:00Z' }),
      entry({ id: 'later', deadline: NOW + 5000 }),
      entry({ id: 'new', createdAt: '2026-02-01T00:00:00Z' }),
      entry({ id: 'soon', deadline: NOW + 1000 }),
    ]);
    expect(ranked.map((e) => e.id)).toEqual(['soon', 'later', 'new', 'old']);
  });
});

describe('summarizeSessions', () => {
  it('finds the nearest deadline and the sessions needing attention', () => {
    const summary = summarizeSessions(
      [
        entry({ id: 'a', deadline: NOW + 5 * 60_000 }),
        entry({ id: 'b', deadline: NOW + 5 * 3600_000 }),
        entry({ id: 'c', status: 'PENDING' }),
      ],
      120,
      NOW,
    );
    expect(summary.total).toBe(120);
    expect(summary.attentionCount).toBe(1);
    expect(summary.nearest?.id).toBe('a');
    expect(summary.allocated).toBeNull();
    expect(summary.starting).toBeNull();
    expect(summary.errors).toBeNull();
  });

  it('carries the server-side counts the chip asked for', () => {
    const summary = summarizeSessions([], 7, NOW, null, {
      starting: 2,
      errors: 1,
    });
    expect(summary.starting).toBe(2);
    expect(summary.errors).toBe(1);
  });
});

describe('buildSessionMonitorDefaultCondition', () => {
  it('starts an admin from their own unfinished sessions', () => {
    expect(
      JSON.parse(
        buildSessionMonitorDefaultCondition({
          userId: 'u1',
          isDomainAdmin: true,
        }),
      ),
    ).toEqual({
      AND: [
        { userId: { equals: 'u1' } },
        { state: { notIn: ['TERMINATED', 'CANCELLED'] } },
      ],
    });
  });

  it('leaves the owner out where the user scope already holds it', () => {
    expect(
      JSON.parse(
        buildSessionMonitorDefaultCondition({
          userId: 'u1',
          isDomainAdmin: false,
        }),
      ),
    ).toEqual({ state: { notIn: ['TERMINATED', 'CANCELLED'] } });
  });
});

describe('parseSessionMonitorCondition', () => {
  it('reads a stored filter', () => {
    expect(
      parseSessionMonitorCondition('{"state":{"equals":"RUNNING"}}'),
    ).toEqual({ state: { equals: 'RUNNING' } });
  });

  it('falls back to the default for a condition in the earlier query-string form', () => {
    expect(parseSessionMonitorCondition('status == "RUNNING"')).toEqual({
      state: { notIn: ['TERMINATED', 'CANCELLED'] },
    });
  });

  it('reads an empty condition as no filter', () => {
    expect(parseSessionMonitorCondition('')).toEqual({});
  });
});

describe('isReadableSessionMonitorCondition', () => {
  it('accepts a JSON filter and a cleared condition', () => {
    expect(
      isReadableSessionMonitorCondition('{"state":{"equals":"RUNNING"}}'),
    ).toBe(true);
    expect(isReadableSessionMonitorCondition('')).toBe(true);
  });

  it('rejects the earlier query-string form and a missing value', () => {
    expect(isReadableSessionMonitorCondition('status == "RUNNING"')).toBe(
      false,
    );
    expect(isReadableSessionMonitorCondition(null)).toBe(false);
  });
});

describe('isOwnerCondition', () => {
  it('finds the own-sessions filter inside a stored condition', () => {
    const condition = buildSessionMonitorDefaultCondition({
      userId: 'u1',
      isDomainAdmin: true,
    });
    expect(isOwnerCondition(condition, 'u1')).toBe(true);
    expect(isOwnerCondition(condition, 'u2')).toBe(false);
  });
});

describe('sumOccupiedSlots', () => {
  it('adds slots across sessions and skips unreadable quantities', () => {
    expect(
      sumOccupiedSlots([
        [
          { slotName: 'cpu', quantity: '4' },
          { slotName: 'mem', quantity: '1073741824' },
          { slotName: 'cuda.shares', quantity: '0.5' },
        ],
        [
          { slotName: 'cpu', quantity: 2 },
          { slotName: 'cuda.shares', quantity: '1' },
          { slotName: 'bad', quantity: 'x' },
        ],
        null,
      ]),
    ).toEqual({ cpu: 6, mem: 1073741824, 'cuda.shares': 1.5 });
  });
});

describe('pickDueAlerts', () => {
  it('raises the tightest crossed threshold once and records every crossed one', () => {
    const entries = [entry({ id: 's1', deadline: NOW + 5 * 60_000 })];
    const first = pickDueAlerts(entries, {}, NOW);
    expect(first.due).toEqual([{ entry: entries[0], thresholdSec: 600 }]);
    expect(Object.keys(first.alerted).sort()).toEqual(['s1:1800', 's1:600']);

    const second = pickDueAlerts(entries, first.alerted, NOW + 1000);
    expect(second.due).toEqual([]);
  });

  it('raises the looser threshold first, then the tighter one later', () => {
    const far = [entry({ id: 's1', deadline: NOW + 20 * 60_000 })];
    const first = pickDueAlerts(far, {}, NOW);
    expect(first.due.map((d) => d.thresholdSec)).toEqual([1800]);

    const near = [entry({ id: 's1', deadline: NOW + 20 * 60_000 })];
    const later = pickDueAlerts(near, first.alerted, NOW + 12 * 60_000);
    expect(later.due.map((d) => d.thresholdSec)).toEqual([600]);
  });

  it('skips sessions that are not running or have no deadline', () => {
    const result = pickDueAlerts(
      [
        entry({ id: 'pending', status: 'PENDING', deadline: NOW + 1000 }),
        entry({ id: 'free' }),
      ],
      {},
      NOW,
    );
    expect(result.due).toEqual([]);
  });
});

describe('readAlertedRecords', () => {
  it('drops records older than a day and tolerates bad storage', () => {
    const storage = {
      getItem: () =>
        JSON.stringify({
          fresh: NOW - 1000,
          stale: NOW - 2 * 24 * 3600_000,
          bogus: 'x',
        }),
    };
    expect(readAlertedRecords(storage, NOW)).toEqual({ fresh: NOW - 1000 });
    expect(readAlertedRecords({ getItem: () => '{not json' }, NOW)).toEqual({});
    expect(readAlertedRecords(undefined, NOW)).toEqual({});
  });
});
