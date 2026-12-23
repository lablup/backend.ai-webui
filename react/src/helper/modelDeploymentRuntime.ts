/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

/**
 * The runtime variants that run a command of the user's own. They belong to
 * general deployments, so a new model deployment does not offer them.
 */
export const NON_MODEL_RUNTIME_NAMES: ReadonlyArray<string> = ['custom', 'cmd'];

/** `RuntimeVariantFilter` of the runtimes a new model deployment offers. */
export const MODEL_RUNTIME_FILTER = {
  name: { notIn: [...NON_MODEL_RUNTIME_NAMES] },
};
