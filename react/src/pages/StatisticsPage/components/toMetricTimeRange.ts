/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import dayjs from 'dayjs';

/** The longest range the manager answers a metric query over. */
const MAX_RANGE_MS = 90 * 24 * 60 * 60 * 1000;
const FORMAT = 'YYYY-MM-DD HH:mm:ss';

/**
 * The period the screen shows and queries for a pair of URL values: today for a value
 * that is not a date, the two days in order when they are reversed, and the start moved
 * up to the whole days before the end that fit in the manager's limit.
 */
export const toMetricTimeRange = (
  startValue: string,
  endValue: string,
): { start: string; end: string } => {
  const parsedStart = dayjs(startValue);
  const parsedEnd = dayjs(endValue);
  let start = parsedStart.isValid() ? parsedStart : dayjs().startOf('day');
  let end = parsedEnd.isValid() ? parsedEnd : dayjs().endOf('day');
  if (end.isBefore(start)) {
    [start, end] = [end.startOf('day'), start.endOf('day')];
  }
  if (end.diff(start) > MAX_RANGE_MS) {
    start = end.subtract(89, 'day').startOf('day');
    // A clock change can make the 90 calendar days an hour longer.
    if (end.diff(start) > MAX_RANGE_MS) start = start.add(1, 'day');
  }
  return { start: start.format(FORMAT), end: end.format(FORMAT) };
};
