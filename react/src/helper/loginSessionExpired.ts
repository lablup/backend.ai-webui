/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { atom } from 'jotai';

/** Set when the client reports an expired session; only a reload clears it (ADR 0075). */
export const isRequestSessionExpiredState = atom(false);

const isClockSessionExpiredState = atom(false);

/** A write is the header countdown's reading and never clears the request's. */
export const isLoginSessionExpiredState = atom(
  (get) => get(isRequestSessionExpiredState) || get(isClockSessionExpiredState),
  (_get, set, isExpired: boolean) => set(isClockSessionExpiredState, isExpired),
);
