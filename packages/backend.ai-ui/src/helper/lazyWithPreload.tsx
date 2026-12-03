/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import React, { useState } from 'react';

/** A lazy component's module failed to load; `cause` is the import error. */
export class LazyLoadError extends Error {
  constructor(cause: unknown) {
    super('Failed to load a lazy component', { cause });
    this.name = 'LazyLoadError';
  }
}

/**
 * `React.lazy` plus a `preload()` that starts the same download. A component
 * that mounts after `preload()` resolved renders the loaded module directly:
 * through `React.lazy` it would suspend once more and, in React 19, wait out
 * the Suspense reveal throttle (~300 ms) before painting.
 *
 * A failed import reaches the render as a `LazyLoadError`, and every later
 * mount fails the same way until `reset()` or the next `preload()` call starts
 * over. Starting over on its own would loop: React re-runs a never-mounted
 * component's state initializer on each retry.
 */
export function lazyWithPreload<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
): [
  React.FC<React.ComponentProps<T>>,
  () => Promise<{ default: T }>,
  () => void,
] {
  let loaded: T | undefined;
  let pending: Promise<{ default: T }> | undefined;
  let failed = false;
  const lazy = () =>
    React.lazy(() =>
      load().catch((error: unknown) => {
        throw new LazyLoadError(error);
      }),
    );
  let Lazy = lazy();
  const reset = () => {
    if (!failed) return;
    failed = false;
    Lazy = lazy();
  };
  const load = () =>
    (pending ??= factory().then(
      (module) => {
        loaded = module.default;
        return module;
      },
      (error: unknown) => {
        pending = undefined;
        failed = true;
        throw error;
      },
    ));
  const preload = () => {
    reset();
    return load();
  };
  const resolve = (): React.ComponentType<any> => loaded ?? Lazy;
  const Component: React.FC<React.ComponentProps<T>> = (props) => {
    'use memo';
    // Chosen once per mount, so a remount never swaps the element type.
    const [Resolved] = useState(resolve);
    return <Resolved {...props} />;
  };
  return [Component, preload, reset];
}
