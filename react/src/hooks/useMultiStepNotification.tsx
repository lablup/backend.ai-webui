/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { listenToBackgroundTask } from '../helper';
import {
  CLOSING_DURATION,
  type NotificationState,
  useSetBAINotification,
} from './useBAINotification';
import * as _ from 'lodash-es';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

// Outside the hook: the React Compiler skips a body with a dynamic `import()`.
const preloadMultiStepNotificationItem = () => {
  import('../components/BAIMultiStepNotificationItem').catch(() => {});
};

/**
 * Lifecycle states for a single step in a multi-step notification sequence.
 * - `idle`: Step has not started yet
 * - `pending`: Step is currently executing
 * - `resolved`: Step completed successfully
 * - `rejected`: Step failed with an error
 * - `cancelled`: Step was cancelled before completion
 */
type StepStatus =
  'idle' | 'pending' | 'resolved' | 'rejected' | 'warned' | 'cancelled';

/**
 * A non-fatal error that stops the step sequence but is displayed as a
 * warning (amber) instead of an error (red). Throw this from a step executor
 * when the situation is recoverable or informational (e.g. missing optional
 * definition files that the user can provide via a different path).
 */
class StepWarning extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StepWarning';
  }
}

/**
 * Type of async work a step performs.
 * - `promise`: Step wraps a standard Promise
 * - `sse`: Step uses Server-Sent Events (SSE) via a background task ID
 */
type StepType = 'promise' | 'sse';

/**
 * Configuration for the action button displayed alongside a notification step.
 */
interface StepActionButton {
  label: string;
  onClick: () => void;
}

/**
 * Per-status action button overrides for a step.
 * Each key corresponds to a `StepStatus` value that may show a button.
 */
interface StepActionButtons {
  pending?: StepActionButton;
  resolved?: StepActionButton;
  rejected?: StepActionButton;
  cancelled?: StepActionButton;
}

/**
 * Per-status notification message overrides for a step.
 * Matches the existing `backgroundTask.onChange` pattern in `useBAINotification`.
 */
interface StepOnChange {
  pending?: string;
  resolved?: string;
  rejected?: string;
}

/**
 * Configuration for a single step in a multi-step notification sequence.
 *
 * @template T - The resolved value type of this step's executor
 * @template P - The resolved value type of the previous step (passed as `prevResult`)
 */
interface StepDefinition<T = unknown, P = unknown> {
  /**
   * Human-readable label displayed in the notification step counter.
   */
  label: string;

  /**
   * The type of async work this step performs.
   */
  type: StepType;

  /**
   * The async work to execute for this step.
   *
   * For `type: 'promise'`, return a `Promise<T>`.
   * For `type: 'sse'`, return an object with a `taskId` string that identifies
   * the background task to listen to via SSE, or a `Promise` of one.
   *
   * @param prevResult - The resolved result of the previous step, or `undefined`
   *   if this is the first step or `dependsOn` is `false`.
   * @param signal - An `AbortSignal` that is aborted when `cancel()` is called.
   */
  executor: (
    prevResult: P | undefined,
    signal: AbortSignal,
  ) => Promise<T> | { taskId: string };

  /**
   * Whether this step depends on the previous step's result.
   * When `false`, the step starts immediately after the previous step begins
   * (eager execution). Defaults to `true`.
   */
  dependsOn?: boolean;

  /**
   * Notification message overrides for each status transition of this step.
   * Follows the same pattern as `backgroundTask.onChange` in `useBAINotification`.
   */
  onChange?: StepOnChange;

  /**
   * Per-status action button configurations for this step's notification.
   */
  actionButtons?: StepActionButtons;

  /**
   * Called when this step resolves successfully. Receives the step result.
   * If it returns a Promise, the next step will wait for it to complete.
   */
  onResolved?: (result: T) => void | Promise<void>;

  /**
   * Called when this step fails. Receives the error.
   * If it returns a Promise, the failure handling will wait for it to complete.
   */
  onRejected?: (error: Error) => void | Promise<void>;
}

/**
 * Runtime state of a single step during execution.
 *
 * @template T - The resolved value type of this step
 */
interface StepState<T = unknown> {
  /**
   * Current lifecycle status of the step.
   */
  status: StepStatus;

  /**
   * The resolved value from the step's executor, available when `status` is `'resolved'`.
   */
  result?: T;

  /**
   * The error thrown by the step's executor, available when `status` is `'rejected'`.
   */
  error?: Error;

  /**
   * Progress percentage (0–100) for SSE-type steps.
   * Updated as SSE progress events are received.
   */
  progress?: number;
}

/**
 * Action button configuration for the final notification state
 * (e.g., shown when all steps complete or the sequence is cancelled).
 */
interface FinalStateActionButtons {
  primary?: StepActionButton;
}

/**
 * Top-level configuration object passed to `useMultiStepNotification`.
 */
interface MultiStepNotificationConfig {
  /**
   * Notification key used for upsert operations. Must be unique per notification instance.
   */
  key: string;

  /**
   * Title displayed in the notification.
   */
  message: string;

  /**
   * Ordered list of steps to execute in sequence.
   */
  steps: StepDefinition[];

  /**
   * Configuration for the final notification state shown after all steps complete successfully.
   */
  onAllCompleted?: {
    message: string;
    actionButtons?: FinalStateActionButtons;
    /**
     * Called after all steps complete successfully. Receives all step results.
     */
    callback?: (stepResults: unknown[]) => void;
  };

  /**
   * Configuration for the notification state shown when the sequence is cancelled.
   */
  onCancelled?: {
    message: string;
    /**
     * Called when the sequence is cancelled.
     */
    callback?: () => void;
  };

  /**
   * Configuration for the notification state shown when a step fails.
   */
  onFailed?: {
    /**
     * Called when a step fails. Receives the error and the failing step index.
     */
    callback?: (error: Error, failedStepIndex: number) => void;
  };
}

/**
 * Overall status of the multi-step notification sequence.
 */
type OverallStatus =
  'idle' | 'running' | 'completed' | 'failed' | 'warned' | 'cancelled';

/**
 * Aggregated runtime state of the multi-step notification sequence.
 */
interface MultiStepState {
  /**
   * Zero-based index of the currently executing step.
   */
  currentStep: number;

  /**
   * Total number of steps in the sequence.
   */
  totalSteps: number;

  /**
   * Individual runtime states for each step, indexed in the same order as
   * `MultiStepNotificationConfig.steps`.
   */
  steps: StepState[];

  /**
   * Aggregate status of the entire step sequence.
   */
  overallStatus: OverallStatus;
}

/**
 * Controls and state returned by the `useMultiStepNotification` hook.
 */
interface MultiStepControls {
  /**
   * Starts the step sequence from the beginning.
   * Has no effect if the sequence is already running.
   */
  start: () => void;

  /**
   * Retries the sequence from the first failed step.
   * Has no effect if the sequence is not in a failed state.
   */
  retry: () => void;

  /**
   * Cancels the currently running sequence.
   * Aborts the active step's signal and transitions the sequence to `'cancelled'`.
   * Has no effect if the sequence is not running.
   */
  cancel: () => void;

  /**
   * Current runtime state of the multi-step sequence.
   */
  state: MultiStepState;
}

function createInitialStepStates(count: number): StepState[] {
  return Array.from({ length: count }, () => ({
    status: 'idle' as StepStatus,
  }));
}

function buildMultiStepData(
  steps: StepDefinition[],
  stepStates: StepState[],
  currentStep: number,
  overallStatus: OverallStatus,
) {
  return {
    currentStep,
    totalSteps: steps.length,
    steps: steps.map((step, idx) => ({
      label: step.label,
      status: stepStates[idx]?.status ?? 'idle',
      // `null`, not `undefined`: `upsertNotification` merges and skips undefined.
      progress: stepStates[idx]?.progress ?? null,
    })),
    overallStatus,
  };
}

const WARNING_DURATION = 10; // seconds, longer than CLOSING_DURATION to read

const toStepFailure = (err: unknown): StepState => ({
  status: err instanceof StepWarning ? 'warned' : 'rejected',
  error: err instanceof Error ? err : new Error(String(err)),
});

/**
 * Runs a step's executor. An `sse` step settles when its background task ends.
 */
const executeStep = async (
  step: StepDefinition,
  prevResult: unknown,
  signal: AbortSignal,
  connectionLostMessage: string,
  onProgress?: (percent: number) => void,
): Promise<unknown> => {
  const returned = step.executor(prevResult, signal);
  const output = returned instanceof Promise ? await returned : returned;
  if (step.type !== 'sse') return output;
  if (signal.aborted) throw new Error('Cancelled');

  return new Promise<unknown>((resolve, reject) => {
    const fail = (data: any) =>
      reject(new Error(data?.message || 'Background task failed'));
    const stopListening = listenToBackgroundTask(
      (output as { taskId: string }).taskId,
      {
        onUpdated: _.throttle(
          (data: any) => {
            onProgress?.(
              data.total_progress > 0
                ? (data.current_progress / data.total_progress) * 100
                : 0,
            );
          },
          100,
          { leading: true, trailing: false },
        ),
        onDone: () => resolve(output),
        onTaskFailed: fail,
        onFailed: fail,
        onTaskCancelled: () => reject(new Error('Background task cancelled')),
        onConnectionLost: () => reject(new Error(connectionLostMessage)),
      },
    );
    signal.addEventListener(
      'abort',
      () => {
        stopListening();
        reject(new Error('Cancelled'));
      },
      { once: true },
    );
  });
};

/** An independent step (`dependsOn: false`) started ahead of its turn. */
interface EagerRun {
  promise: Promise<unknown>;
  hasFailed: boolean;
}

/**
 * Hook for managing multi-step async notification sequences.
 *
 * No app code calls it yet; kept on purpose for later use, see #12453.
 *
 * Each step can be a `Promise`-based or SSE-based task. Steps are executed
 * sequentially, with optional eager execution via `dependsOn: false`.
 * The notification is updated at each step transition.
 *
 * @param config - Configuration for the multi-step notification sequence.
 * @returns Controls and state for managing the sequence.
 *
 * @example
 * ```tsx
 * const { start, cancel, state } = useMultiStepNotification({
 *   key: 'my-workflow',
 *   message: 'Running workflow…',
 *   steps: [
 *     {
 *       label: 'Upload',
 *       type: 'promise',
 *       executor: async (_prev, signal) => uploadFile(signal),
 *     },
 *     {
 *       label: 'Process',
 *       type: 'sse',
 *       executor: (prevResult) => ({ taskId: prevResult.taskId }),
 *     },
 *   ],
 *   onAllCompleted: { message: 'Workflow complete' },
 * });
 * ```
 */
export function useMultiStepNotification(
  config: MultiStepNotificationConfig,
): MultiStepControls {
  const { t } = useTranslation();
  const { upsertNotification } = useSetBAINotification();

  const stepStatesRef = useRef<StepState[]>(
    createInitialStepStates(config.steps.length),
  );
  const abortControllerRef = useRef<AbortController | null>(null);
  /** Eager runs by step index; an entry is removed when its turn completes. */
  const eagerRunsRef = useRef<Map<number, EagerRun>>(new Map());
  // The controls may be called from a notification button that holds the
  // closures of an earlier render, so they read the progress from a ref.
  const progressRef = useRef<{
    overallStatus: OverallStatus;
    currentStep: number;
  }>({ overallStatus: 'idle', currentStep: 0 });

  // The stack renders the item lazily; fetch it before the first notice, so
  // that notice does not paint empty.
  useEffect(() => {
    preloadMultiStepNotificationItem();
  }, []);

  const [multiStepState, setMultiStepState] = useState<MultiStepState>({
    currentStep: 0,
    totalSteps: config.steps.length,
    steps: createInitialStepStates(config.steps.length),
    overallStatus: 'idle',
  });

  const syncState = (overallStatus: OverallStatus, currentStep: number) => {
    progressRef.current = { overallStatus, currentStep };
    setMultiStepState({
      currentStep,
      totalSteps: config.steps.length,
      steps: _.cloneDeep(stepStatesRef.current),
      overallStatus,
    });
  };

  /**
   * Writes the whole notification for the current step. `upsertNotification`
   * merges into the previous one, so absent values are cleared with `null`.
   */
  const notify = (
    overallStatus: OverallStatus,
    currentStep: number,
    {
      message,
      description,
      actionButton,
      percent,
      ...rest
    }: Pick<
      Partial<NotificationState>,
      'open' | 'duration' | 'skipDesktopNotification'
    > & {
      message?: string;
      description?: string;
      actionButton?: StepActionButton;
      percent?: number;
    },
  ) => {
    upsertNotification({
      key: config.key,
      message: message ?? config.message,
      description: description ?? null,
      backgroundTask: {
        status:
          overallStatus === 'completed'
            ? 'resolved'
            : overallStatus === 'failed' || overallStatus === 'cancelled'
              ? 'rejected'
              : 'pending',
        percent: percent ?? null,
      },
      extraData: { actionButton: actionButton ?? null },
      multiStep: buildMultiStepData(
        config.steps,
        // Independent steps left running by a failure must not show a spinner
        // that no later update ends.
        overallStatus === 'failed' || overallStatus === 'warned'
          ? stepStatesRef.current.map((stepState) =>
              stepState.status === 'pending' ? { status: 'idle' } : stepState,
            )
          : stepStatesRef.current,
        currentStep,
        overallStatus,
      ),
      ...rest,
    });
  };

  const startEagerStep = (index: number, signal: AbortSignal) => {
    stepStatesRef.current[index] = { status: 'pending' };
    const run: EagerRun = {
      promise: executeStep(
        config.steps[index],
        undefined,
        signal,
        t('notification.TaskConnectionLost'),
      ),
      hasFailed: false,
    };
    eagerRunsRef.current.set(index, run);

    const settle = (stepState: StepState) => {
      if (signal.aborted) return;
      stepStatesRef.current[index] = stepState;
      const { overallStatus, currentStep } = progressRef.current;
      // The notice shows it with its next full update: it may have been
      // cleared by now, and a partial upsert would bring it back untitled.
      syncState(overallStatus, currentStep);
    };
    run.promise.then(
      (result) => settle({ status: 'resolved', result }),
      (err) => {
        run.hasFailed = true;
        settle(toStepFailure(err));
      },
    );
  };

  const runFromStep = async (startIndex: number, signal: AbortSignal) => {
    const { steps, onAllCompleted } = config;
    const total = steps.length;

    // Guard: empty steps
    if (total === 0) {
      syncState('completed', 0);
      return;
    }

    const defaultStepDescription = (idx: number) =>
      t('notification.StepProgress', {
        current: idx + 1,
        total,
        label: steps[idx]?.label ?? '',
      });

    // Result of the last completed step before startIndex
    let prevResult: unknown =
      startIndex > 0
        ? stepStatesRef.current[startIndex - 1]?.result
        : undefined;

    syncState('running', startIndex);

    // Independent steps do not need a previous result, so they start right
    // away. On retry, one that is still running or done is kept.
    for (let i = startIndex; i < total; i++) {
      // An executor may call cancel() before it returns
      if (signal.aborted) return;
      if (steps[i].dependsOn === false && !eagerRunsRef.current.has(i)) {
        startEagerStep(i, signal);
      }
    }

    for (const i of _.range(startIndex, total)) {
      if (signal.aborted) return;
      const step = steps[i];

      stepStatesRef.current[i] = { status: 'pending' };
      syncState('running', i);

      const pendingNotice = {
        description: step.onChange?.pending ?? defaultStepDescription(i),
        actionButton: step.actionButtons?.pending,
        duration: 0,
      };
      notify('running', i, { ...pendingNotice, open: true });

      try {
        const result = await (eagerRunsRef.current.get(i)?.promise ??
          executeStep(
            step,
            prevResult,
            signal,
            t('notification.TaskConnectionLost'),
            (percent) => {
              if (signal.aborted) return;
              stepStatesRef.current[i] = {
                status: 'pending',
                progress: percent,
              };
              syncState('running', i);
              // No `open`: a notice the user closed stays closed.
              notify('running', i, {
                ...pendingNotice,
                percent,
                skipDesktopNotification: true,
              });
            },
          ));
        if (signal.aborted) return;

        eagerRunsRef.current.delete(i);
        stepStatesRef.current[i] = { status: 'resolved', result };
        prevResult = result;
        await step.onResolved?.(result as never);
        // cancel() may have been called while onResolved ran
        if (signal.aborted) return;

        // Intermediate steps skip the desktop notification
        notify('running', i, {
          description: step.onChange?.resolved ?? defaultStepDescription(i),
          actionButton: step.actionButtons?.resolved,
          open: true,
          duration: 0,
          skipDesktopNotification: i < total - 1,
        });
        syncState('running', i);
      } catch (err) {
        // cancel() handles the state transition
        if (signal.aborted) return;

        const failure = toStepFailure(err);
        const error = failure.error as Error;
        const isWarning = failure.status === 'warned';
        const overallStatus: OverallStatus = isWarning ? 'warned' : 'failed';

        stepStatesRef.current[i] = failure;
        // Drop the eager run of this step so retry executes it again
        eagerRunsRef.current.delete(i);

        notify(overallStatus, i, {
          description: step.onChange?.rejected ?? error.message,
          actionButton: isWarning ? undefined : step.actionButtons?.rejected,
          open: true,
          duration: isWarning ? WARNING_DURATION : CLOSING_DURATION,
        });
        syncState(overallStatus, i);
        // Call onRejected after notification so it can override (e.g. remove action button)
        await step.onRejected?.(error);
        config.onFailed?.callback?.(error, i);
        return;
      }
    }

    // All steps completed
    notify('completed', total - 1, {
      message: onAllCompleted?.message,
      actionButton: onAllCompleted?.actionButtons?.primary,
      open: true,
      duration: CLOSING_DURATION,
    });
    syncState('completed', total - 1);
    onAllCompleted?.callback?.(stepStatesRef.current.map((s) => s.result));
  };

  const start = () => {
    if (progressRef.current.overallStatus === 'running') return;

    // Stop independent steps a failed run left behind
    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();
    stepStatesRef.current = createInitialStepStates(config.steps.length);
    eagerRunsRef.current.clear();

    runFromStep(0, abortControllerRef.current.signal);
  };

  const retry = () => {
    // Retry is valid from failed or warned states; cancelled sequences must use start()
    const { overallStatus, currentStep } = progressRef.current;
    if (overallStatus !== 'failed' && overallStatus !== 'warned') return;

    // Aborted when the component unmounted after the failure
    if (
      !abortControllerRef.current ||
      abortControllerRef.current.signal.aborted
    ) {
      abortControllerRef.current = new AbortController();
    }

    // Keep the independent steps that are running or done, reset the rest.
    for (let i = currentStep; i < stepStatesRef.current.length; i++) {
      if (eagerRunsRef.current.get(i)?.hasFailed) {
        eagerRunsRef.current.delete(i);
      }
      if (!eagerRunsRef.current.has(i)) {
        stepStatesRef.current[i] = { status: 'idle' };
      }
    }

    // Kept steps listen to the same signal, so cancel() stops them too.
    runFromStep(currentStep, abortControllerRef.current.signal);
  };

  /** Stops a running sequence; returns whether there was one. */
  const stop = () => {
    const { overallStatus, currentStep } = progressRef.current;
    if (overallStatus !== 'running') return false;

    abortControllerRef.current?.abort();
    eagerRunsRef.current.clear();
    stepStatesRef.current = stepStatesRef.current.map((stepState) =>
      stepState.status === 'pending' ? { status: 'cancelled' } : stepState,
    );

    const message = config.onCancelled?.message ?? config.message;
    notify('cancelled', currentStep, {
      message,
      description: message,
      actionButton: config.steps[currentStep]?.actionButtons?.cancelled,
      open: true,
      duration: CLOSING_DURATION,
    });
    syncState('cancelled', currentStep);
    return true;
  };

  const cancel = () => {
    if (stop()) config.onCancelled?.callback?.();
  };

  // Unmounting ends the sequence, so its notice must not stay "running".
  const stopOnUnmount = useEffectEvent(() => {
    stop();
    // A failed run may have left independent steps behind
    abortControllerRef.current?.abort();
  });
  useEffect(() => () => stopOnUnmount(), []);

  return {
    start,
    retry,
    cancel,
    state: multiStepState,
  };
}
