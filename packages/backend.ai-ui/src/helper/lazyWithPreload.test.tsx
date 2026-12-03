/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { LazyLoadError, lazyWithPreload } from './lazyWithPreload';
import { act, render, screen } from '@testing-library/react';
import React, { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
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

  it('fails a mount once, without retrying the import, until asked to', async () => {
    const factory = vi.fn(() =>
      Promise.reject<{ default: typeof Hello }>(new Error('offline')),
    );
    const [Lazy, , reset] = lazyWithPreload(factory);
    const renderInBoundary = (name: string) =>
      act(async () => {
        render(
          <ErrorBoundary
            fallbackRender={({ error }) => (
              <p>
                {error instanceof LazyLoadError ? 'load error' : 'other'} {name}
              </p>
            )}
          >
            <Suspense fallback={null}>
              <Lazy name={name} />
            </Suspense>
          </ErrorBoundary>,
        );
      });
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await renderInBoundary('a');
    expect(await screen.findByText('load error a')).toBeInTheDocument();
    expect(factory).toHaveBeenCalledTimes(1);

    await renderInBoundary('b');
    expect(await screen.findByText('load error b')).toBeInTheDocument();
    expect(factory).toHaveBeenCalledTimes(1);

    reset();
    await renderInBoundary('c');
    expect(await screen.findByText('load error c')).toBeInTheDocument();
    expect(factory).toHaveBeenCalledTimes(2);
    vi.restoreAllMocks();
  });

  it('lets a mount after a failure wait for a preload still in flight', async () => {
    let finish!: (module: { default: typeof Hello }) => void;
    const factory = vi
      .fn<() => Promise<{ default: typeof Hello }>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockReturnValueOnce(
        new Promise((resolve) => {
          finish = resolve;
        }),
      );
    const [Lazy, preload] = lazyWithPreload(factory);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const renderInBoundary = (name: string) =>
      act(async () => {
        render(
          <ErrorBoundary fallbackRender={() => <p>error {name}</p>}>
            <Suspense fallback={<p>loading {name}</p>}>
              <Lazy name={name} />
            </Suspense>
          </ErrorBoundary>,
        );
      });

    await renderInBoundary('a');
    expect(await screen.findByText('error a')).toBeInTheDocument();

    const retry = preload();
    await renderInBoundary('b');
    expect(screen.getByText('loading b')).toBeInTheDocument();
    await act(async () => {
      finish({ default: Hello });
      await retry;
    });
    expect(await screen.findByText('hello b')).toBeInTheDocument();
    expect(factory).toHaveBeenCalledTimes(2);
    vi.restoreAllMocks();
  });
});
