/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { toHandlerOptions, toHandlerOptionsFormValue } from './handlerOptions';

const stored = {
  default: { timeout: 30, max_retry_count: 3, note: 'kept' },
  by_handler: { prepare: { timeout: 10 }, 'other-handler': { timeout: 1 } },
};

describe('handlerOptions', () => {
  it('changes only the edited values and keeps the unknown keys', () => {
    const base = toHandlerOptionsFormValue(stored);
    const next = toHandlerOptions(stored, base, {
      ...base,
      default: { timeout: null, maxRetryCount: 3 },
      schedule: { timeout: 60, maxRetryCount: 0 },
    });

    expect(next).toEqual({
      default: { max_retry_count: 3, note: 'kept' },
      by_handler: {
        schedule: { timeout: 60, max_retry_count: 0 },
        prepare: { timeout: 10 },
        'other-handler': { timeout: 1 },
      },
    });
    expect(stored.default.timeout).toBe(30);
  });

  it('keeps an unchanged object as it is', () => {
    const base = toHandlerOptionsFormValue({});
    expect(toHandlerOptions({}, base, base)).toEqual({});
  });
});
