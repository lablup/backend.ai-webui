/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { lazyWithPreload } from '../helper/lazyWithPreload';

// Rendered by `UserSettingsModalOpener`; `UserDropdownMenu` preloads it.
export const [LazyUserSettingsModal, preloadUserSettingsModal] =
  lazyWithPreload(() => import('./UserSettingsModal'));
