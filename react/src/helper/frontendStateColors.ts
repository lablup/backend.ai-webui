/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { SemanticColor } from 'backend.ai-ui';

/** The badge color of each `IngressFrontendState`. */
export const FRONTEND_STATE_COLORS: Record<string, SemanticColor> = {
  PENDING: 'info',
  APPLIED: 'success',
  FAILED: 'error',
  RELEASING: 'warning',
};
