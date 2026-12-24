/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import React, { useState } from 'react';

/**
 * `React.lazy` plus a `preload()` that starts the same download. A component
 * that mounts after `preload()` resolved renders the loaded module directly:
 * through `React.lazy` it would suspend once more and, in React 19, wait out
 * the Suspense reveal throttle (~300 ms) before painting.
 *
 * A failed import fails every later mount the same way, so a boundary never
 * retries it in a loop; the next `preload()` starts over.
 */
export function lazyWithPreload<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
): [React.FC<React.ComponentProps<T>>, () => Promise<{ default: T }>] {
  let loaded: T | undefined;
  let pending: Promise<{ default: T }> | undefined;
  let failed = false;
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
  let Lazy = React.lazy(load);
  const preload = () => {
    if (failed) {
      failed = false;
      Lazy = React.lazy(load);
    }
    return load();
  };
  const resolve = (): React.ComponentType<any> => loaded ?? Lazy;
  const Component: React.FC<React.ComponentProps<T>> = (props) => {
    'use memo';
    // Chosen once per mount, so a remount never swaps the element type.
    const [Resolved] = useState(resolve);
    return <Resolved {...props} />;
  };
  return [Component, preload];
}
