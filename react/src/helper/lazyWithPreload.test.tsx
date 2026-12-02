/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { lazyWithPreload } from './lazyWithPreload';
import { act, render, screen } from '@testing-library/react';
import React, { Suspense } from 'react';
import { describe, expect, it, vi } from 'vitest';

const Hello: React.FC<{ name: string }> = ({ name }) => <p>hello {name}</p>;

describe('lazyWithPreload', () => {
  it('renders without suspending once preload resolved', async () => {
    const factory = vi.fn(() => Promise.resolve({ default: Hello }));
    const [Lazy, preload] = lazyWithPreload(factory);
    await preload();
    render(
      <Suspense fallback={<p>loading</p>}>
        <Lazy name="a" />
      </Suspense>,
    );
    expect(screen.getByText('hello a')).toBeInTheDocument();
    expect(screen.queryByText('loading')).toBeNull();
    expect(factory).toHaveBeenCalledTimes(1);
  });

  it('suspends and loads once when rendered before preload', async () => {
    const factory = vi.fn(() => Promise.resolve({ default: Hello }));
    const [Lazy, preload] = lazyWithPreload(factory);
    await act(async () => {
      render(
        <Suspense fallback={<p>loading</p>}>
          <Lazy name="b" />
        </Suspense>,
      );
    });
    expect(await screen.findByText('hello b')).toBeInTheDocument();
    await preload();
    expect(factory).toHaveBeenCalledTimes(1);
  });

  it('retries the import after a failed preload', async () => {
    const factory = vi
      .fn<() => Promise<{ default: typeof Hello }>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ default: Hello });
    const [, preload] = lazyWithPreload(factory);
    await expect(preload()).rejects.toThrow('offline');
    await expect(preload()).resolves.toEqual({ default: Hello });
    expect(factory).toHaveBeenCalledTimes(2);
  });
});
