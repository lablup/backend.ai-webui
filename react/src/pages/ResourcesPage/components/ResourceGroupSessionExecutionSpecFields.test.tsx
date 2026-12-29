/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  toKernelExecutionSpecInput,
  toSessionExecutionSpecFormValue,
  type SessionExecutionSpecFormValue,
} from './ResourceGroupSessionExecutionSpecFields';

const slots = {
  'cuda.mem': { display_unit: 'GiB', number_format: { binary: true } },
  'cuda.shares': { display_unit: 'fGPU', number_format: { binary: false } },
};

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
    expect(toSessionExecutionSpecFormValue(kernel, slots).isBatchSession).toBe(
      false,
    );
  });

  it.each([
    { startupCommand: 'python train.py' },
    { batchTimeoutSeconds: 3600 },
  ])('opens the batch box for a stored batch field (%o)', (batchField) => {
    expect(
      toSessionExecutionSpecFormValue({ ...kernel, ...batchField }, slots)
        .isBatchSession,
    ).toBe(true);
  });

  it('keeps the bootstrap script when the batch box is unticked', () => {
    const value = toSessionExecutionSpecFormValue(
      {
        ...kernel,
        startupCommand: 'python train.py',
      },
      slots,
    );
    const input = toKernelExecutionSpecInput(
      { ...value, isBatchSession: false },
      slots,
    );
    expect(input.bootstrapScript).toBe('pip install -r requirements.txt');
    expect(input.startupCommand).toBeNull();
  });
});

describe('kernel input of the session profile', () => {
  it('sends the slots, the shared memory in bytes and the batch timeout in seconds', () => {
    const value = toSessionExecutionSpecFormValue(
      {
        ...kernel,
        sharedMemory: 64 * 1024 ** 2,
        resources: [
          { slotName: 'cpu', quantity: '2' },
          { slotName: 'mem', quantity: String(4 * 1024 ** 3) },
          { slotName: 'cuda.device', quantity: '1' },
        ],
        batchTimeoutSeconds: 7200,
      },
      slots,
    );
    expect(value).toMatchObject({
      cpu: 2,
      mem: '4g',
      shmem: '64m',
      batchTimeout: 2,
      batchTimeoutUnit: 'h',
    });
    expect(toKernelExecutionSpecInput(value, slots)).toEqual({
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
        toSessionExecutionSpecFormValue(
          {
            ...kernel,
            sharedMemory: bytes,
            resources: [{ slotName: 'mem', quantity: String(bytes) }],
          },
          slots,
        ),
        slots,
      );
      expect(input.sharedMemory).toBe(bytes);
      expect(input.resources).toEqual([
        { slotName: 'mem', quantity: String(bytes) },
      ]);
    },
  );
});

describe('accelerator slots through the form and back', () => {
  it.each([
    ['cuda.mem', '17179869184', '16'],
    ['cuda.shares', '0.5', '0.5'],
  ])('shows %s %s as %s and sends it as stored', (slotName, stored, shown) => {
    const value = toSessionExecutionSpecFormValue(
      { ...kernel, resources: [{ slotName, quantity: stored }] },
      slots,
    );
    expect(value.resources).toEqual([
      { resourceType: slotName, quantity: shown },
    ]);
    expect(toKernelExecutionSpecInput(value, slots).resources).toEqual([
      { slotName, quantity: stored },
    ]);
  });
});

describe('rows and empty values of the kernel input', () => {
  const inputOf = (
    resources: Array<{ slotName: string; quantity: string }>,
    edited: Partial<SessionExecutionSpecFormValue> = {},
  ) =>
    toKernelExecutionSpecInput(
      {
        ...toSessionExecutionSpecFormValue({ ...kernel, resources }, slots),
        ...edited,
      },
      slots,
    );

  it('keeps a row whose quantity is not a number, as typed', () => {
    expect(
      inputOf([], {
        resources: [{ resourceType: 'cuda.shares', quantity: ' abc ' }],
      }).resources,
    ).toEqual([{ slotName: 'cuda.shares', quantity: 'abc' }]);
  });

  it('sends a quantity of 0 as 0', () => {
    const zeros = [
      { slotName: 'cpu', quantity: '0' },
      { slotName: 'cuda.mem', quantity: '0' },
      { slotName: 'cuda.shares', quantity: '0' },
    ];
    expect(inputOf(zeros).resources).toEqual(zeros);
  });

  it('sends nothing for an absent cpu, mem and shared memory', () => {
    const input = inputOf([]);
    expect(input.resources).toEqual([]);
    expect(input.sharedMemory).toBeNull();
    expect(inputOf([], { mem: '', shmem: '' })).toMatchObject({
      resources: [],
      sharedMemory: null,
    });
  });
});
