/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useAutoDiagnostics } from '../hooks/useAutoDiagnostics';

const AutoDiagnosticsRunner = () => {
  'use memo';
  useAutoDiagnostics();
  return null;
};

export default AutoDiagnosticsRunner;
