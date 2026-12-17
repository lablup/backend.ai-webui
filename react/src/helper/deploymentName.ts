/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */

// Route sessions are named `{deployment name}-{route UUID}` (+37 chars) and the
// manager stores session names in VARCHAR(128): 128 - 37 = 91.
export const DEPLOYMENT_NAME_MAX_LENGTH = 91;

const RANDOM_SUFFIX_LENGTH = 4;
const RADIX_36 = 36;

/**
 * `<base>-<short random text>`, cut so the whole name fits
 * `DEPLOYMENT_NAME_MAX_LENGTH` characters.
 */
export const buildDeploymentNameWithSuffix = (base: string): string => {
  const suffix = Math.random()
    .toString(RADIX_36)
    .slice(2, 2 + RANDOM_SUFFIX_LENGTH)
    .padEnd(RANDOM_SUFFIX_LENGTH, '0');
  const room = DEPLOYMENT_NAME_MAX_LENGTH - suffix.length - 1;
  return `${[...base].slice(0, room).join('')}-${suffix}`;
};
