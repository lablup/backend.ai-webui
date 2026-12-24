/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { createContext, use } from 'react';

/** The card shows the result of its last visit until the current one loads. */
export const LastRangeContext = createContext(false);

/**
 * The fetch policy of a query whose variables hold the card's time range. The
 * last range is only shown again, never requested again.
 */
export const useRangeFetchPolicy = () =>
  use(LastRangeContext) ? 'store-or-network' : 'store-and-network';
