/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { atom, useAtomValue } from 'jotai';

export type BadgeSeverity = 'critical' | 'warning' | null;

/**
 * Atom that holds the highest severity level from auto-diagnostics results.
 * - `null` means no issues detected or diagnostics haven't run yet.
 * - `'warning'` means at least one warning was found.
 * - `'critical'` means at least one critical issue was found.
 */
export const diagnosticsBadgeSeverityAtom = atom<BadgeSeverity>(null);

/**
 * Hook to read the current diagnostics badge severity from the sidebar.
 */
export function useDiagnosticsBadgeSeverity(): BadgeSeverity {
  'use memo';
  return useAtomValue(diagnosticsBadgeSeverityAtom);
}
