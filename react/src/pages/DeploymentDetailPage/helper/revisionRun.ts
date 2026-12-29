/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
/** The command a revision starts with; `null` when it sets none. */
export const startCommandOf = (
  revision: { startupCommand?: string | null } | null | undefined,
): string | null => revision?.startupCommand || null;
