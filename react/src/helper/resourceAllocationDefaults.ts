/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ResourceAllocationFormValue } from '../types/resourceAllocation';

export const AUTOMATIC_DEFAULT_SHMEM = '64m';

export const RESOURCE_ALLOCATION_INITIAL_FORM_VALUES: DeepPartial<ResourceAllocationFormValue> =
  {
    resource: {
      cpu: 0,
      mem: '0g',
      shmem: '0g',
      accelerator: 0,
    },
    num_of_sessions: 1,
    cluster_mode: 'multi-node',
    cluster_size: 1,
    enabledAutomaticShmem: true,
    agent: ['auto'],
  };
