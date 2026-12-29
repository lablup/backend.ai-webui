/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { EnvVarFormListValue } from './envVar';
import type { ImageEnvironmentFormInput } from './image';
import type { ResourceAllocationFormValue } from './resourceAllocation';
import type { VFolderMountConfigValue } from 'backend.ai-ui';

interface SessionLauncherValue {
  sessionType: 'interactive' | 'batch';
  batch: {
    enabled: boolean;
    scheduleDate?: string;
    command?: string;
    timeoutEnabled?: boolean;
    timeout?: string;
    timeoutUnit?: string;
  };
  allocationPreset: string;
  envvars: EnvVarFormListValue[];
  hpcOptimization: {
    autoEnabled: boolean;
    OMP_NUM_THREADS?: string;
    OPENBLAS_NUM_THREADS?: string;
  };
  bootstrap_script?: string;
  reuseIfExists?: boolean;
}

export interface PortSelectFormValues {
  ports: string[];
}

export interface SessionNameFormItemValue {
  sessionName: string;
}

export interface SessionLauncherVFolderMountValues {
  vfolderMounts?: VFolderMountConfigValue[];
  /**
   * Deprecated mount-by-name field. Only `SessionLauncherFormIncompatibleValueChecker`
   * still reads it, to warn about and clear a stale `?formValues=` param.
   */
  mounts?: string[];
}

export type SessionLauncherFormValue = SessionLauncherValue &
  SessionNameFormItemValue &
  ImageEnvironmentFormInput &
  ResourceAllocationFormValue &
  SessionLauncherVFolderMountValues &
  PortSelectFormValues;
