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
 * the Suspense reveal throttle (~300 ms) before painting. A failed import
 * reaches the render as a `LazyLoadError`.
 */
export function lazyWithPreload<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
): [React.FC<React.ComponentProps<T>>, () => Promise<{ default: T }>] {
  let loaded: T | undefined;
  let pending: Promise<{ default: T }> | undefined;
  const preload = () =>
    (pending ??= factory().then(
      (module) => {
        loaded = module.default;
        return module;
      },
      (error: unknown) => {
        // React.lazy keeps a rejection; the next mount gets a fresh one.
        pending = undefined;
        Lazy = lazy();
        throw error;
      },
    ));
  const lazy = () =>
    React.lazy(() =>
      preload().catch((error: unknown) => {
        throw new LazyLoadError(error);
      }),
    );
  let Lazy = lazy();
  const resolve = (): React.ComponentType<any> => loaded ?? Lazy;
  const Component: React.FC<React.ComponentProps<T>> = (props) => {
    'use memo';
    // Chosen once per mount, so a remount never swaps the element type.
    const [Resolved] = useState(resolve);
    return <Resolved {...props} />;
  };
  return [Component, preload];
}
