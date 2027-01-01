/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
// The v2 server does not read X-BackendAI-Act-As, so an act-as tab would run as
// the admin. Turn on once it does (BAI-3974).
export const isActAsSupported = (): boolean => false;
