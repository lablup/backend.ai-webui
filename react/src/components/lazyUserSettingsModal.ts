/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { lazyWithPreload } from 'backend.ai-ui';

// Rendered by `UserSettingsModalOpener`; `UserDropdownMenu` preloads it.
export const [LazyUserSettingsModal, preloadUserSettingsModal] =
  lazyWithPreload(() => import('./UserSettingsModal'));
