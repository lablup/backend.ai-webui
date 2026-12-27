/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { convertToBinaryUnit } from 'backend.ai-ui';
import Big from 'big.js';

// The server takes only a whole number of bytes, so a prefill must not round:
// GiB when two decimals hold the size, MiB with every decimal otherwise.
export const toExactSizeInput = (size: string): string => {
  const bytes = new Big(convertToBinaryUnit(size, '')?.number ?? 0);
  const gib = bytes.div(1024 ** 3);
  return gib.eq(gib.round(2))
    ? `${gib.toFixed()}g`
    : `${bytes.div(1024 ** 2).toFixed()}m`;
};
