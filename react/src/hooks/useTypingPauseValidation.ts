/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { FormInstance } from '../form-engine';
import { useRef, type RefObject } from 'react';

// How long typing has to stop before the text is validated.
const TYPING_PAUSE_MS = 400;

/**
 * Validation of one form field that waits for a pause in typing, and does not
 * wait on a submit (ADR 0050, section 3). The Form engine is used as it is: it
 * clears the field's issues on every change and shows only the latest run.
 */
export const useTypingPauseValidation = <
  Values extends object,
  Name extends keyof Values & string,
>(
  formRef: RefObject<FormInstance<Values> | null>,
  name: Name,
) => {
  'use memo';
  const isSubmittingRef = useRef(false);

  return {
    /** A rule `validator` that runs `validate` once typing has paused. */
    afterTypingPause:
      (validate: (value: Values[Name]) => Promise<void>) =>
      async (_rule: unknown, value: Values[Name]) => {
        if (!isSubmittingRef.current) {
          await new Promise((resolve) => setTimeout(resolve, TYPING_PAUSE_MS));
          // The value changed during the wait: a later run validates it.
          if (formRef.current?.getFieldValue(name) !== value) return;
        }
        return validate(value);
      },
    /**
     * `validateFields()` whose rules do not wait. Rejects when the field
     * changed during the check: the engine resolves with the latest values.
     */
    validateNow: async () => {
      isSubmittingRef.current = true;
      const checked = formRef.current?.getFieldValue(name);
      try {
        const values = await formRef.current?.validateFields();
        if (formRef.current?.getFieldValue(name) !== checked) {
          throw new Error('The value changed while it was validated');
        }
        return values;
      } finally {
        isSubmittingRef.current = false;
      }
    },
  };
};
