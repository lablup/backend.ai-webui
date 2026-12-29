/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { listenToBackgroundTask } from '../../helper';
import { useMultiStepNotification } from '../useMultiStepNotification';
import { renderHook, act } from '@testing-library/react';
import { StrictMode } from 'react';

const mockUpsertNotification = vi.fn();

vi.mock('../useBAINotification', () => ({
  useSetBAINotification: () => ({
    upsertNotification: mockUpsertNotification,
    deleteNotification: vi.fn(),
    updateNotification: vi.fn(),
  }),
  CLOSING_DURATION: 4,
}));

vi.mock('../../helper', () => ({
  listenToBackgroundTask: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) => {
      if (params) {
        return Object.entries(params).reduce(
          (str, [k, v]) => str.replace(`{{${k}}}`, String(v)),
          key,
        );
      }
      return key;
    },
  }),
}));

const mockedListenToBackgroundTask = vi.mocked(listenToBackgroundTask);

const baseConfig = {
  key: 'test-notification',
  message: 'Test Notification',
};

describe('useMultiStepNotification', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('sequential Promise flow', () => {
    it('transitions from idle -> running -> completed for 3 steps', async () => {
      const steps = [
        {
          label: 'Step 1',
          type: 'promise' as const,
          executor: vi.fn().mockResolvedValue('result1'),
        },
        {
          label: 'Step 2',
          type: 'promise' as const,
          executor: vi.fn().mockResolvedValue('result2'),
        },
        {
          label: 'Step 3',
          type: 'promise' as const,
          executor: vi.fn().mockResolvedValue('result3'),
        },
      ];

      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      expect(result.current.state.overallStatus).toBe('idle');

      await act(async () => {
        result.current.start();
      });

      expect(result.current.state.overallStatus).toBe('completed');
      expect(result.current.state.totalSteps).toBe(3);
      expect(steps[0].executor).toHaveBeenCalledTimes(1);
      expect(steps[1].executor).toHaveBeenCalledTimes(1);
      expect(steps[2].executor).toHaveBeenCalledTimes(1);
      expect(mockUpsertNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          backgroundTask: { status: 'resolved', percent: null },
        }),
      );
    });
  });

  describe('step failure and retry', () => {
    it('sets failed state when a step rejects, then retry resumes from that step', async () => {
      const error = new Error('Step 2 failed');
      const step2Executor = vi
        .fn()
        .mockRejectedValueOnce(error)
        .mockResolvedValueOnce('result2');

      const steps = [
        {
          label: 'Step 1',
          type: 'promise' as const,
          executor: vi.fn().mockResolvedValue('result1'),
        },
        {
          label: 'Step 2',
          type: 'promise' as const,
          executor: step2Executor,
        },
      ];

      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      await act(async () => {
        result.current.start();
      });

      expect(result.current.state.overallStatus).toBe('failed');
      expect(result.current.state.steps[1].status).toBe('rejected');

      await act(async () => {
        result.current.retry();
      });

      expect(result.current.state.overallStatus).toBe('completed');
      // Step 1 executor should only have been called once (not re-run on retry)
      expect(steps[0].executor).toHaveBeenCalledTimes(1);
      // Step 2 executor should have been called twice (once failed, once succeeded)
      expect(step2Executor).toHaveBeenCalledTimes(2);
    });
  });

  describe('data chaining', () => {
    it('passes step 1 result as prevResult to step 2', async () => {
      const step2Executor = vi.fn().mockResolvedValue('result2');
      const steps = [
        {
          label: 'Step 1',
          type: 'promise' as const,
          executor: vi.fn().mockResolvedValue('result-from-step1'),
        },
        {
          label: 'Step 2',
          type: 'promise' as const,
          executor: step2Executor,
        },
      ];

      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      await act(async () => {
        result.current.start();
      });

      expect(result.current.state.overallStatus).toBe('completed');
      expect(step2Executor).toHaveBeenCalledWith(
        'result-from-step1',
        expect.any(AbortSignal),
      );
    });
  });

  describe('eager execution (dependsOn: false)', () => {
    it('starts independent step immediately without waiting for previous step', async () => {
      const executionOrder: string[] = [];

      let resolveStep1!: (v: string) => void;
      const step1Promise = new Promise<string>((resolve) => {
        resolveStep1 = resolve;
      });

      const steps = [
        {
          label: 'Step 1',
          type: 'promise' as const,
          executor: vi.fn(() => {
            executionOrder.push('step1-started');
            return step1Promise;
          }),
        },
        {
          label: 'Step 2 (eager)',
          type: 'promise' as const,
          dependsOn: false,
          executor: vi.fn(() => {
            executionOrder.push('step2-started');
            return Promise.resolve('eager-result');
          }),
        },
      ];

      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      await act(async () => {
        result.current.start();
        // Both steps should have started before step 1 resolves
        resolveStep1('step1-done');
      });

      expect(result.current.state.overallStatus).toBe('completed');
      // Eager step starts immediately alongside step 1
      expect(executionOrder).toContain('step1-started');
      expect(executionOrder).toContain('step2-started');
    });
  });

  describe('cancel', () => {
    it('cancels while running and sets cancelled state', async () => {
      let resolveStep!: (v: string) => void;
      const pendingStep = new Promise<string>((resolve) => {
        resolveStep = resolve;
      });

      const steps = [
        {
          label: 'Long Step',
          type: 'promise' as const,
          executor: vi.fn(() => pendingStep),
        },
      ];

      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      // Start but don't resolve the pending promise
      act(() => {
        result.current.start();
      });

      // Cancel while running
      act(() => {
        result.current.cancel();
      });

      expect(result.current.state.overallStatus).toBe('cancelled');
      expect(mockUpsertNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          backgroundTask: { status: 'rejected', percent: null },
        }),
      );

      // Cleanup: resolve the pending promise
      resolveStep('done');
    });
  });

  describe('start() guard', () => {
    it('does nothing if already running', async () => {
      let resolveStep!: (v: string) => void;
      const pendingStep = new Promise<string>((resolve) => {
        resolveStep = resolve;
      });

      const steps = [
        {
          label: 'Step 1',
          type: 'promise' as const,
          executor: vi.fn(() => pendingStep),
        },
      ];

      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      act(() => {
        result.current.start();
      });

      expect(result.current.state.overallStatus).toBe('running');

      // Try to start again while running - should be a no-op
      act(() => {
        result.current.start();
      });

      // Executor should only have been called once
      expect(steps[0].executor).toHaveBeenCalledTimes(1);

      // Cleanup
      await act(async () => {
        resolveStep('done');
      });
    });
  });

  describe('retry() guard', () => {
    it('does nothing if not in failed state', async () => {
      const steps = [
        {
          label: 'Step 1',
          type: 'promise' as const,
          executor: vi.fn().mockResolvedValue('result1'),
        },
      ];

      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      // Do not call start(), so status remains 'idle'
      expect(result.current.state.overallStatus).toBe('idle');

      act(() => {
        result.current.retry();
      });

      // Executor should not have been called
      expect(steps[0].executor).not.toHaveBeenCalled();
    });

    it('does nothing after successful completion', async () => {
      const steps = [
        {
          label: 'Step 1',
          type: 'promise' as const,
          executor: vi.fn().mockResolvedValue('result1'),
        },
      ];

      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      await act(async () => {
        result.current.start();
      });

      expect(result.current.state.overallStatus).toBe('completed');

      const callCount = steps[0].executor.mock.calls.length;

      act(() => {
        result.current.retry();
      });

      // Executor should not have been called again
      expect(steps[0].executor).toHaveBeenCalledTimes(callCount);
    });
  });

  describe('SSE step', () => {
    it('listens to background task and resolves on done', async () => {
      let onDoneCallback!: () => void;

      mockedListenToBackgroundTask.mockImplementation((_taskId, handlers) => {
        onDoneCallback = handlers.onDone as () => void;
        return vi.fn(); // cleanup function
      });

      const steps = [
        {
          label: 'SSE Step',
          type: 'sse' as const,
          executor: vi.fn().mockReturnValue({ taskId: 'task-123' }),
        },
      ];

      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      act(() => {
        result.current.start();
      });

      expect(mockedListenToBackgroundTask).toHaveBeenCalledWith(
        'task-123',
        expect.any(Object),
      );

      await act(async () => {
        onDoneCallback();
      });

      expect(result.current.state.overallStatus).toBe('completed');
    });

    it('transitions to failed state on SSE task failure', async () => {
      let onTaskFailedCallback!: (data: unknown) => void;

      mockedListenToBackgroundTask.mockImplementation((_taskId, handlers) => {
        onTaskFailedCallback = handlers.onTaskFailed as (data: unknown) => void;
        return vi.fn();
      });

      const steps = [
        {
          label: 'SSE Step',
          type: 'sse' as const,
          executor: vi.fn().mockReturnValue({ taskId: 'task-456' }),
        },
      ];

      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      act(() => {
        result.current.start();
      });

      await act(async () => {
        onTaskFailedCallback({ message: 'Task failed' });
      });

      expect(result.current.state.overallStatus).toBe('failed');
    });
  });

  describe('desktop notification', () => {
    it('skips desktop notification for intermediate steps but not for the final step', async () => {
      const steps = [
        {
          label: 'Step 1',
          type: 'promise' as const,
          executor: vi.fn().mockResolvedValue('result1'),
        },
        {
          label: 'Step 2',
          type: 'promise' as const,
          executor: vi.fn().mockResolvedValue('result2'),
        },
      ];

      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      await act(async () => {
        result.current.start();
      });

      // Find calls with skipDesktopNotification
      const callsWithSkip = mockUpsertNotification.mock.calls.filter(
        (call) => call[0].skipDesktopNotification === true,
      );
      const callsWithoutSkip = mockUpsertNotification.mock.calls.filter(
        (call) =>
          call[0].skipDesktopNotification === false ||
          call[0].skipDesktopNotification === undefined,
      );

      // Intermediate steps should skip desktop notifications
      expect(callsWithSkip.length).toBeGreaterThan(0);
      // Final resolved notification should NOT skip desktop notification
      const finalResolvedCall = mockUpsertNotification.mock.calls.find(
        (call) => call[0].backgroundTask?.status === 'resolved',
      );
      expect(finalResolvedCall).toBeDefined();
      expect(finalResolvedCall?.[0].skipDesktopNotification).toBeFalsy();

      // Suppress unused variable warning
      void callsWithoutSkip;
    });
  });

  describe('interrupted and overlapping runs', () => {
    const deferred = <T = unknown,>() => {
      let resolve!: (value: T) => void;
      let reject!: (error: Error) => void;
      const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    };
    const promiseStep = (
      label: string,
      executor = vi.fn(async () => label),
    ) => ({
      label,
      type: 'promise' as const,
      executor,
    });
    const lastNotice = () => mockUpsertNotification.mock.lastCall?.[0];

    it('tracks the run under StrictMode', async () => {
      const { result } = renderHook(
        () =>
          useMultiStepNotification({
            ...baseConfig,
            steps: [promiseStep('Step 1')],
          }),
        { wrapper: StrictMode },
      );

      await act(async () => result.current.start());

      expect(result.current.state.overallStatus).toBe('completed');
    });

    it('stays cancelled when cancelled while onResolved runs', async () => {
      const refetch = deferred<void>();
      const callback = vi.fn();
      const steps = [
        { ...promiseStep('Step 1'), onResolved: () => refetch.promise },
      ];
      const { result } = renderHook(() =>
        useMultiStepNotification({
          ...baseConfig,
          steps,
          onAllCompleted: { message: 'Done', callback },
        }),
      );

      await act(async () => result.current.start());
      act(() => result.current.cancel());
      await act(async () => refetch.resolve());

      expect(result.current.state.overallStatus).toBe('cancelled');
      expect(lastNotice().multiStep.overallStatus).toBe('cancelled');
      expect(callback).not.toHaveBeenCalled();
    });

    it('cancels and retries through the controls of the first render', async () => {
      const executor = vi
        .fn()
        .mockRejectedValueOnce(new Error('failed'))
        .mockReturnValue(new Promise(() => {}));
      const { result } = renderHook(() =>
        useMultiStepNotification({
          ...baseConfig,
          steps: [promiseStep('Step 1', executor)],
        }),
      );
      const firstControls = result.current;

      await act(async () => firstControls.start());
      expect(result.current.state.overallStatus).toBe('failed');
      await act(async () => firstControls.retry());
      expect(result.current.state.overallStatus).toBe('running');
      act(() => firstControls.cancel());

      expect(result.current.state.overallStatus).toBe('cancelled');
    });

    it('records an independent step after a failure and does not run it again on retry', async () => {
      const independent = deferred<string>();
      const executor = vi.fn(() => independent.promise);
      const steps = [
        promiseStep(
          'Step 1',
          vi
            .fn()
            .mockRejectedValueOnce(new Error('failed'))
            .mockResolvedValue('ok'),
        ),
        { ...promiseStep('Step 2', executor), dependsOn: false },
      ];
      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      await act(async () => result.current.start());
      expect(result.current.state.overallStatus).toBe('failed');
      expect(lastNotice().multiStep.steps[1].status).toBe('idle');
      const upsertCount = mockUpsertNotification.mock.calls.length;
      await act(async () => independent.resolve('independent'));
      expect(result.current.state.overallStatus).toBe('failed');
      expect(result.current.state.steps[1].status).toBe('resolved');
      // The notice may be cleared or closing by now, so it is not written.
      expect(mockUpsertNotification).toHaveBeenCalledTimes(upsertCount);

      await act(async () => result.current.retry());
      expect(result.current.state.overallStatus).toBe('completed');
      expect(executor).toHaveBeenCalledTimes(1);
    });

    it('runs a failed independent step again on retry', async () => {
      const executor = vi
        .fn()
        .mockRejectedValueOnce(new Error('failed'))
        .mockResolvedValue('ok');
      const steps = [
        promiseStep('Step 1'),
        { ...promiseStep('Step 2', executor), dependsOn: false },
      ];
      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      await act(async () => result.current.start());
      expect(result.current.state.steps[1].status).toBe('rejected');
      await act(async () => result.current.retry());

      expect(result.current.state.overallStatus).toBe('completed');
      expect(executor).toHaveBeenCalledTimes(2);
    });

    it('completes a retry pressed after the component unmounted', async () => {
      const executor = vi
        .fn()
        .mockRejectedValueOnce(new Error('failed'))
        .mockResolvedValue('ok');
      const { result, unmount } = renderHook(() =>
        useMultiStepNotification({
          ...baseConfig,
          steps: [promiseStep('Step 1', executor)],
        }),
      );

      await act(async () => result.current.start());
      unmount();
      await act(async () => result.current.retry());

      expect(lastNotice().multiStep.overallStatus).toBe('completed');
    });

    it('stays cancelled when an independent step cancels while it starts', async () => {
      const firstExecutor = vi.fn(async () => 'ok');
      const { result } = renderHook(() => {
        const controls = useMultiStepNotification({
          ...baseConfig,
          steps: [
            promiseStep('Step 1', firstExecutor),
            {
              ...promiseStep(
                'Step 2',
                vi.fn(async () => {
                  controls.cancel();
                  return 'ok';
                }),
              ),
              dependsOn: false,
            },
          ],
        });
        return controls;
      });

      await act(async () => result.current.start());

      expect(result.current.state.overallStatus).toBe('cancelled');
      expect(firstExecutor).not.toHaveBeenCalled();
    });

    it('marks the notification cancelled on unmount', async () => {
      const { result, unmount } = renderHook(() =>
        useMultiStepNotification({
          ...baseConfig,
          steps: [
            promiseStep(
              'Step 1',
              vi.fn(() => new Promise(() => {})),
            ),
          ],
        }),
      );

      await act(async () => result.current.start());
      unmount();

      expect(lastNotice()).toMatchObject({
        backgroundTask: { status: 'rejected' },
        duration: 4,
        multiStep: { overallStatus: 'cancelled' },
      });
    });

    it('clears the button and the description of the previous step', async () => {
      const secondStep = deferred<string>();
      const actionButton = { label: 'Open', onClick: vi.fn() };
      const steps = [
        { ...promiseStep('Step 1'), actionButtons: { pending: actionButton } },
        promiseStep(
          'Step 2',
          vi.fn(() => secondStep.promise),
        ),
      ];
      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      await act(async () => result.current.start());
      expect(mockUpsertNotification.mock.calls[0][0].extraData).toEqual({
        actionButton,
      });
      expect(lastNotice().extraData).toEqual({ actionButton: null });

      await act(async () => secondStep.resolve('ok'));
      expect(lastNotice()).toMatchObject({
        extraData: { actionButton: null },
        description: null,
      });
    });

    it('follows the task of an async SSE executor and drops its progress afterwards', async () => {
      let handlers!: Parameters<typeof listenToBackgroundTask>[1];
      mockedListenToBackgroundTask.mockImplementation((_taskId, given) => {
        handlers = given;
        return vi.fn();
      });
      const steps = [
        {
          label: 'SSE Step',
          type: 'sse' as const,
          executor: async () => ({ taskId: 'task-789' }),
        },
        promiseStep(
          'Step 2',
          vi.fn(() => new Promise(() => {})),
        ),
      ];
      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      await act(async () => result.current.start());
      expect(mockedListenToBackgroundTask).toHaveBeenCalledWith(
        'task-789',
        expect.any(Object),
      );
      act(() =>
        handlers.onUpdated?.({ current_progress: 8, total_progress: 10 }),
      );
      expect(lastNotice().backgroundTask.percent).toBe(80);
      // A notice the user closed must not open again on progress.
      expect(lastNotice()).not.toHaveProperty('open');

      await act(async () => handlers.onDone?.({}));
      expect(result.current.state.currentStep).toBe(1);
      expect(lastNotice().backgroundTask.percent).toBeNull();
      expect(lastNotice().multiStep.steps[1].progress).toBeNull();
    });

    it('fails an SSE step that lost its connection, and retry runs it again', async () => {
      let handlers!: Parameters<typeof listenToBackgroundTask>[1];
      mockedListenToBackgroundTask.mockImplementation((_taskId, given) => {
        handlers = given;
        return vi.fn();
      });
      const executor = vi.fn(async () => ({ taskId: 'task-790' }));
      const steps = [{ label: 'SSE Step', type: 'sse' as const, executor }];
      const { result } = renderHook(() =>
        useMultiStepNotification({ ...baseConfig, steps }),
      );

      await act(async () => result.current.start());
      await act(async () => handlers.onConnectionLost?.());
      expect(result.current.state.overallStatus).toBe('failed');
      expect(lastNotice()).toMatchObject({
        description: 'notification.TaskConnectionLost',
        backgroundTask: { status: 'rejected' },
      });

      await act(async () => result.current.retry());
      expect(executor).toHaveBeenCalledTimes(2);
      await act(async () => handlers.onDone?.({}));
      expect(result.current.state.overallStatus).toBe('completed');
    });
  });
});
