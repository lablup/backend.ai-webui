import * as _ from 'lodash-es';

/**
 * A v2 update input: a field left out keeps its value, `null` clears it.
 */
export type UpdateInput<T> = { [K in keyof T]?: T[K] | null };

/**
 * Builds a v2 update input from form values: only the fields whose value
 * differs from `initialValues` are included, and a field the form cleared
 * (`undefined`) is sent as `null`. `undefined` and `null` compare equal.
 * A cleared antd `Input` gives `''`, which is sent as `''`, not `null`.
 */
export function buildUpdateInput<T extends object>(
  initialValues: Partial<T> | null | undefined,
  values: T,
): UpdateInput<T> {
  const input: UpdateInput<T> = {};
  (Object.keys(values) as Array<keyof T>).forEach((key) => {
    const value = values[key] ?? null;
    const initial = initialValues?.[key] ?? null;
    if (!_.isEqual(value, initial)) {
      input[key] = value;
    }
  });
  return input;
}
