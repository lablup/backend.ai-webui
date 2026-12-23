import { toMetricTimeRange } from './toMetricTimeRange';
import dayjs from 'dayjs';

const DAY_MS = 24 * 60 * 60 * 1000;
const length = ({ start, end }: { start: string; end: string }) =>
  dayjs(end).diff(dayjs(start));

describe('toMetricTimeRange', () => {
  it('keeps a range of 90 calendar days', () => {
    const range = toMetricTimeRange(
      '2026-01-01 00:00:00',
      '2026-03-31 23:59:59',
    );

    expect(range).toEqual({
      start: '2026-01-01 00:00:00',
      end: '2026-03-31 23:59:59',
    });
    expect(length(range)).toBeLessThanOrEqual(90 * DAY_MS);
  });

  it('moves the start of a longer range up, from the end', () => {
    const range = toMetricTimeRange(
      '2025-01-01 00:00:00',
      '2026-03-31 23:59:59',
    );

    expect(range).toEqual({
      start: '2026-01-01 00:00:00',
      end: '2026-03-31 23:59:59',
    });
  });

  it('counts the times of both ends', () => {
    const range = toMetricTimeRange(
      '2026-01-01 00:00:00',
      '2026-04-01 00:00:01',
    );

    expect(length(range)).toBeLessThanOrEqual(90 * DAY_MS);
  });

  it('orders a reversed range by whole days', () => {
    expect(
      toMetricTimeRange('2026-03-05 00:00:00', '2026-03-01 23:59:59'),
    ).toEqual({ start: '2026-03-01 00:00:00', end: '2026-03-05 23:59:59' });
  });

  it('reads a value that is not a date as today', () => {
    const range = toMetricTimeRange('abc', 'def');

    expect(range.start).toBe(dayjs().format('YYYY-MM-DD 00:00:00'));
    expect(range.end).toBe(dayjs().format('YYYY-MM-DD 23:59:59'));
  });
});
