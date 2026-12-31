/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { matchStartupHints, type StartupHintId } from './startupHints';

const fromLog = (...lines: string[]) => matchStartupHints({ lines });

describe('matchStartupHints (#12030)', () => {
  it.each<[StartupHintId, string]>([
    [
      'gpuOutOfMemory',
      'torch.OutOfMemoryError: CUDA out of memory. Tried to allocate 2.00 GiB.',
    ],
    [
      'gpuOutOfMemory',
      'torch.cuda.OutOfMemoryError: HIP out of memory. Tried to allocate 1.00 GiB',
    ],
    ['gpuOutOfMemory', 'RuntimeError: CUDA error: out of memory'],
    [
      'gpuOutOfMemory',
      'ValueError: No available memory for the cache blocks. Try increasing `gpu_memory_utilization` when initializing the engine.',
    ],
    [
      'gpuOutOfMemory',
      "ValueError: The model's max seq len (32768) is larger than the maximum number of tokens that can be stored in KV cache (12000).",
    ],
    ['outOfMemory', 'Killed'],
    [
      'outOfMemory',
      '/home/work/start.sh: line 3:    57 Killed                  vllm serve /models/llama',
    ],
    ['outOfMemory', 'MemoryError'],
    ['outOfMemory', 'OSError: [Errno 12] Cannot allocate memory'],
    [
      'portInUse',
      "ERROR: [Errno 98] error while attempting to bind on address ('0.0.0.0', 8000): address already in use",
    ],
    ['portInUse', 'Error: listen EADDRINUSE: address already in use :::8000'],
    [
      'fileNotFound',
      "FileNotFoundError: [Errno 2] No such file or directory: '/models/config.json'",
    ],
    ['fileNotFound', 'bash: /models/start.sh: No such file or directory'],
    ['missingPackage', "ModuleNotFoundError: No module named 'vllm'"],
    ['missingPackage', 'bash: vllm: command not found'],
    ['missingPackage', '/bin/sh: 1: tgi-launcher: not found'],
    [
      'invalidArguments',
      'vllm serve: error: unrecognized arguments: --max-model-length 4096',
    ],
    [
      'invalidArguments',
      "api_server.py: error: argument --max-model-len: invalid int value: '4k'",
    ],
    [
      'huggingFaceAccess',
      'huggingface_hub.errors.GatedRepoError: 403 Client Error. Cannot access gated repo for url https://huggingface.co/meta-llama/Llama-3.1-8B/resolve/main/config.json.',
    ],
    [
      'huggingFaceAccess',
      'requests.exceptions.HTTPError: 401 Client Error: Unauthorized for url: https://huggingface.co/api/models/org/model',
    ],
    [
      'huggingFaceAccess',
      'huggingface_hub.errors.RepositoryNotFoundError: 404 Client Error. Repository Not Found for url: https://huggingface.co/api/models/org/typo',
    ],
  ])('finds %s in %j', (hint, line) => {
    expect(fromLog('INFO starting server', line)).toEqual([hint]);
  });

  it('finds nothing in a log that names no known cause', () => {
    expect(
      fromLog(
        'INFO:     Started server process [57]',
        'INFO:     Waiting for application startup.',
        'WARNING: the model was killed by nobody, it is just a word',
        'INFO 12-21 03:00:00 Avoid OOM by lowering the batch size.',
      ),
    ).toEqual([]);
  });

  it('does not take a CUDA OutOfMemoryError for a host memory error', () => {
    expect(fromLog('torch.OutOfMemoryError: CUDA out of memory.')).toEqual([
      'gpuOutOfMemory',
    ]);
  });

  it('lists each cause once, in the table order', () => {
    expect(
      fromLog(
        "ModuleNotFoundError: No module named 'flash_attn'",
        'torch.OutOfMemoryError: CUDA out of memory.',
        'torch.OutOfMemoryError: CUDA out of memory.',
      ),
    ).toEqual(['gpuOutOfMemory', 'missingPackage']);
  });

  it('reads the recorded error message and code without a log', () => {
    expect(
      matchStartupHints({
        lines: [],
        message:
          'Failed to start the kernel: [Errno 2] No such file or directory',
        errorCode: null,
      }),
    ).toEqual(['fileNotFound']);
    expect(
      matchStartupHints({
        lines: [],
        message: null,
        errorCode: 'route-session-gone',
      }),
    ).toEqual([]);
  });
});
