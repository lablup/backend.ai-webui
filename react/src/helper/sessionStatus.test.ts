/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  getSessionKernelBreakdown,
  getSessionKernelProgress,
  getEffectiveSessionState,
  isTerminationPending,
  isSessionTerminable,
  isForceTerminateOnly,
  isTransitionalSessionStatus,
} from './sessionStatus';
import { describe, expect, it } from 'vitest';

describe('termination pending', () => {
  it('reads a terminate request on a live session as pending', () => {
    expect(isTerminationPending('RUNNING', 'TERMINATED')).toBe(true);
    expect(getEffectiveSessionState('RUNNING', 'TERMINATED')).toBe(
      'TERMINATING',
    );
  });

  it('keeps an ended or unrequested session as it is', () => {
    expect(isTerminationPending('TERMINATED', 'TERMINATED')).toBe(false);
    expect(isTerminationPending('RUNNING', 'RUNNING')).toBe(false);
    expect(getEffectiveSessionState('CANCELLED', 'TERMINATED')).toBe(
      'CANCELLED',
    );
    expect(getEffectiveSessionState('STOPPING', 'TERMINATED')).toBe('STOPPING');
  });
});

describe('isSessionTerminable', () => {
  it.each([
    'PENDING',
    'CREATING',
    'RUNNING',
    'STOPPING',
    'STOPPED',
    'TERMINATING',
  ])('lets a %s session be terminated', (state) => {
    expect(isSessionTerminable(state)).toBe(true);
  });

  it.each(['TERMINATED', 'CANCELLED'])('refuses a %s session', (state) => {
    expect(isSessionTerminable(state)).toBe(false);
  });
});

describe('isForceTerminateOnly', () => {
  it.each([
    // state, desiredState, force only
    ['RUNNING', 'RUNNING', false],
    ['RUNNING', 'STOPPED', false],
    ['STOPPING', 'STOPPED', false],
    ['PENDING', 'TERMINATED', true],
    ['RUNNING', 'TERMINATED', true],
    ['TERMINATING', 'RUNNING', true],
    ['TERMINATING', 'TERMINATED', true],
    ['TERMINATED', 'TERMINATED', false],
    ['CANCELLED', 'TERMINATED', false],
  ])('reads %s with desired %s as %s', (state, desiredState, forceOnly) => {
    expect(isForceTerminateOnly(state, desiredState)).toBe(forceOnly);
  });
});

describe('isTransitionalSessionStatus', () => {
  it.each([
    'PENDING',
    'RESERVED',
    'PREPARING',
    'CREATING',
    'STOPPING',
    'TERMINATING',
  ])('treats %s as transitional', (status) => {
    expect(isTransitionalSessionStatus(status)).toBe(true);
  });

  it.each(['RUNNING', 'STOPPED', 'TERMINATED', 'CANCELLED'])(
    'treats %s as settled',
    (status) => {
      expect(isTransitionalSessionStatus(status)).toBe(false);
    },
  );

  it('treats a missing status as settled', () => {
    expect(isTransitionalSessionStatus(null)).toBe(false);
    expect(isTransitionalSessionStatus(undefined)).toBe(false);
    expect(isTransitionalSessionStatus('')).toBe(false);
  });
});

const kernels = (...statuses: Array<string>) => ({
  edges: statuses.map((status) => ({ node: { status } })),
});

const repeat = (status: string, count: number) =>
  Array.from({ length: count }, () => status);

describe('getSessionKernelProgress', () => {
  it.each(['PREPARING', 'PREPARED', 'PULLING', 'CREATING'])(
    'counts RUNNING kernels while the session is %s',
    (status) => {
      expect(
        getSessionKernelProgress({
          status,
          cluster_size: 4,
          kernel_nodes: kernels('RUNNING', 'RUNNING', 'PULLING', 'PREPARING'),
        }),
      ).toEqual({ phase: 'creating', done: 2, total: 4, percent: 50 });
    },
  );

  it('counts TERMINATED kernels while the session is TERMINATING', () => {
    expect(
      getSessionKernelProgress({
        status: 'TERMINATING',
        cluster_size: 120,
        kernel_nodes: kernels(...repeat('TERMINATED', 119), 'RUNNING'),
      }),
    ).toEqual({ phase: 'terminating', done: 119, total: 120, percent: 99 });
  });

  it.each(['RUNNING', 'TERMINATED', 'PENDING', 'ERROR'])(
    'reports no phase and no percent for %s',
    (status) => {
      expect(
        getSessionKernelProgress({
          status,
          cluster_size: 4,
          kernel_nodes: kernels('RUNNING', 'RUNNING', 'RUNNING', 'RUNNING'),
        }).phase,
      ).toBeNull();
      expect(
        getSessionKernelProgress({
          status,
          cluster_size: 4,
          kernel_nodes: kernels('RUNNING', 'RUNNING', 'RUNNING', 'RUNNING'),
        }).percent,
      ).toBeUndefined();
    },
  );

  it('falls back to the kernel count when cluster_size is missing', () => {
    expect(
      getSessionKernelProgress({
        status: 'TERMINATING',
        cluster_size: null,
        kernel_nodes: kernels('TERMINATED', 'TERMINATED', 'RUNNING'),
      }),
    ).toEqual({ phase: 'terminating', done: 2, total: 3, percent: 67 });
  });

  it('ignores a non-positive cluster_size', () => {
    expect(
      getSessionKernelProgress({
        status: 'TERMINATING',
        cluster_size: 0,
        kernel_nodes: kernels('TERMINATED', 'RUNNING'),
      }).total,
    ).toBe(2);
  });

  it('is indeterminate for a single-node session', () => {
    expect(
      getSessionKernelProgress({
        status: 'TERMINATING',
        cluster_size: 1,
        kernel_nodes: kernels('RUNNING'),
      }).percent,
    ).toBeUndefined();
  });

  it('is indeterminate when no kernels were selected', () => {
    expect(
      getSessionKernelProgress({
        status: 'TERMINATING',
        cluster_size: 120,
        kernel_nodes: { edges: [] },
      }).percent,
    ).toBeUndefined();
    expect(
      getSessionKernelProgress({ status: 'TERMINATING' }).percent,
    ).toBeUndefined();
  });

  it('clamps to 100 when more kernels finish than cluster_size claims', () => {
    expect(
      getSessionKernelProgress({
        status: 'TERMINATING',
        cluster_size: 2,
        kernel_nodes: kernels('TERMINATED', 'TERMINATED', 'TERMINATED'),
      }).percent,
    ).toBe(100);
  });

  it('survives null edges and null nodes', () => {
    expect(
      getSessionKernelProgress({
        status: 'TERMINATING',
        cluster_size: 4,
        kernel_nodes: {
          edges: [null, { node: null }, { node: { status: 'TERMINATED' } }],
        },
      }),
    ).toEqual({ phase: 'terminating', done: 1, total: 4, percent: 25 });
  });
});

describe('getSessionKernelBreakdown', () => {
  it('has nothing to group for a settled session', () => {
    expect(
      getSessionKernelBreakdown({
        status: 'RUNNING',
        cluster_size: 3,
        kernel_nodes: kernels(...repeat('RUNNING', 3)),
      }),
    ).toEqual([]);
  });

  it('orders a teardown as TERMINATED, TERMINATING, RUNNING', () => {
    expect(
      getSessionKernelBreakdown({
        status: 'TERMINATING',
        cluster_size: 120,
        kernel_nodes: kernels(...repeat('TERMINATED', 119), 'TERMINATING'),
      }),
    ).toEqual([
      { status: 'TERMINATED', count: 119 },
      { status: 'TERMINATING', count: 1 },
      { status: 'RUNNING', count: 0 },
    ]);
  });

  it('collapses PREPARING / PREPARED / CREATING into one CREATING bucket', () => {
    expect(
      getSessionKernelBreakdown({
        status: 'PREPARING',
        cluster_size: 8,
        kernel_nodes: kernels(
          'RUNNING',
          'PREPARING',
          'PREPARED',
          'CREATING',
          'PULLING',
          'PENDING',
          'SCHEDULED',
        ),
      }),
    ).toEqual([
      { status: 'RUNNING', count: 1 },
      { status: 'CREATING', count: 3 },
      { status: 'PULLING', count: 1 },
      { status: 'PENDING', count: 2 },
    ]);
  });

  it('keeps a status the phase does not name under its own label, last', () => {
    expect(
      getSessionKernelBreakdown({
        status: 'TERMINATING',
        cluster_size: 4,
        kernel_nodes: kernels('TERMINATED', 'ERROR', 'CANCELLED', 'ERROR'),
      }),
    ).toEqual([
      { status: 'TERMINATED', count: 1 },
      { status: 'TERMINATING', count: 0 },
      { status: 'RUNNING', count: 0 },
      { status: 'ERROR', count: 2 },
      { status: 'CANCELLED', count: 1 },
    ]);
  });

  it('survives null edges, null nodes and a missing connection', () => {
    expect(
      getSessionKernelBreakdown({
        status: 'TERMINATING',
        cluster_size: 4,
        kernel_nodes: {
          edges: [null, { node: null }, { node: { status: 'TERMINATED' } }],
        },
      }),
    ).toEqual([
      { status: 'TERMINATED', count: 1 },
      { status: 'TERMINATING', count: 0 },
      { status: 'RUNNING', count: 0 },
    ]);
    expect(getSessionKernelBreakdown({ status: 'CREATING' })).toEqual([
      { status: 'RUNNING', count: 0 },
      { status: 'CREATING', count: 0 },
      { status: 'PULLING', count: 0 },
      { status: 'PENDING', count: 0 },
    ]);
  });
});
