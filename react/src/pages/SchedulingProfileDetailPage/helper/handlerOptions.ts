/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 `handlerOptions` of a scheduling profile: `default` and, per step, `by_handler`,
 each `{ timeout, max_retry_count }`. The server replaces the whole object, so the
 keys the form does not edit are carried over.
*/
import * as _ from 'lodash-es';

export const HANDLER_STEPS = [
  'default',
  'schedule',
  'prepare',
  'create',
  'terminate',
] as const;

export type HandlerStep = (typeof HANDLER_STEPS)[number];

export type HandlerOptionsFormValue = Record<
  HandlerStep,
  { timeout?: number | null; maxRetryCount?: number | null }
>;

const FIELD_KEYS = {
  timeout: 'timeout',
  maxRetryCount: 'max_retry_count',
} as const;

const pathOf = (step: HandlerStep) =>
  step === 'default' ? ['default'] : ['by_handler', step];

export const toHandlerOptionsFormValue = (
  options: unknown,
): HandlerOptionsFormValue =>
  _.fromPairs(
    HANDLER_STEPS.map((step) => [
      step,
      _.mapValues(FIELD_KEYS, (key) => {
        const value = _.get(options, [...pathOf(step), key]);
        return _.isNumber(value) ? value : null;
      }),
    ]),
  ) as HandlerOptionsFormValue;

export const toHandlerOptions = (
  options: unknown,
  base: HandlerOptionsFormValue,
  values: HandlerOptionsFormValue,
) => {
  const next = _.cloneDeep((options ?? {}) as Record<string, unknown>);
  HANDLER_STEPS.forEach((step) => {
    _.forEach(FIELD_KEYS, (key, field) => {
      const name = field as keyof typeof FIELD_KEYS;
      const value = values[step]?.[name] ?? null;
      if (value === (base[step]?.[name] ?? null)) return;
      const path = [...pathOf(step), key];
      if (value === null) _.unset(next, path);
      else _.setWith(next, path, value, Object);
    });
  });
  return next;
};
