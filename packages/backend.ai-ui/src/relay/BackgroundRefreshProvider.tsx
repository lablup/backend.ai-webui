/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  BackgroundRefreshContext,
  type BackgroundRefreshEnvironment,
} from './BackgroundRefreshEnvironment';
import React from 'react';
import { RelayEnvironmentProvider } from 'react-relay';

/** `RelayEnvironmentProvider` whose failed refreshes the notices can show. */
export const BackgroundRefreshProvider: React.FC<{
  environment: BackgroundRefreshEnvironment;
  children?: React.ReactNode;
}> = ({ environment, children }) => (
  <BackgroundRefreshContext value={environment}>
    <RelayEnvironmentProvider environment={environment}>
      {children}
    </RelayEnvironmentProvider>
  </BackgroundRefreshContext>
);
