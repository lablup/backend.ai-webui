/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  toKernelExecutionSpecInput,
  toSessionExecutionSpecFormValue,
} from './ResourceGroupSessionExecutionSpecFields';

const kernel = {
  imageId: 'image-1',
  sharedMemory: null,
  resources: [{ slotName: 'cpu', quantity: '1' }],
  startupCommand: null,
  bootstrapScript: 'pip install -r requirements.txt',
  batchTimeoutSeconds: null,
};

describe('bootstrap script outside the batch session toggle', () => {
  it('does not open the batch box for a kernel with only a bootstrap script', () => {
    expect(toSessionExecutionSpecFormValue(kernel).isBatchSession).toBe(false);
  });

  it.each([
    { startupCommand: 'python train.py' },
    { batchTimeoutSeconds: 3600 },
  ])('opens the batch box for a stored batch field (%o)', (batchField) => {
    expect(
      toSessionExecutionSpecFormValue({ ...kernel, ...batchField })
        .isBatchSession,
    ).toBe(true);
  });

  it('keeps the bootstrap script when the batch box is unticked', () => {
    const value = toSessionExecutionSpecFormValue({
      ...kernel,
      startupCommand: 'python train.py',
    });
    const input = toKernelExecutionSpecInput({
      ...value,
      isBatchSession: false,
    });
    expect(input.bootstrapScript).toBe('pip install -r requirements.txt');
    expect(input.startupCommand).toBeNull();
  });
});

describe('kernel input of the session profile', () => {
  it('sends the slots, the shared memory in bytes and the batch timeout in seconds', () => {
    const value = toSessionExecutionSpecFormValue({
      ...kernel,
      sharedMemory: 64 * 1024 ** 2,
      resources: [
        { slotName: 'cpu', quantity: '2' },
        { slotName: 'mem', quantity: String(4 * 1024 ** 3) },
        { slotName: 'cuda.device', quantity: '1' },
      ],
      batchTimeoutSeconds: 7200,
    });
    expect(value).toMatchObject({
      cpu: 2,
      mem: '4g',
      shmem: '64m',
      batchTimeout: 2,
      batchTimeoutUnit: 'h',
    });
    expect(toKernelExecutionSpecInput(value)).toEqual({
      imageId: 'image-1',
      sharedMemory: 64 * 1024 ** 2,
      resources: [
        { slotName: 'cpu', quantity: '2' },
        { slotName: 'mem', quantity: String(4 * 1024 ** 3) },
        { slotName: 'cuda.device', quantity: '1' },
      ],
      startupCommand: null,
      bootstrapScript: 'pip install -r requirements.txt',
      batchTimeoutSeconds: 7200,
    });
  });
});

describe('stored sizes through the form and back', () => {
  it.each([1077000000, 100000000, 110000000, 1073741825, 1, 512 * 1024 ** 2])(
    'sends %d bytes as stored',
    (bytes) => {
      const input = toKernelExecutionSpecInput(
        toSessionExecutionSpecFormValue({
          ...kernel,
          sharedMemory: bytes,
          resources: [{ slotName: 'mem', quantity: String(bytes) }],
        }),
      );
      expect(input.sharedMemory).toBe(bytes);
      expect(input.resources).toEqual([
        { slotName: 'mem', quantity: String(bytes) },
      ]);
    },
  );
});
