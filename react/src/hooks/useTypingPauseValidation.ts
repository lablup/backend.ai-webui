/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { FormInstance } from '../form-engine';
import { useAnnounce } from '@lablup/ui-common/hooks';
import { useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';

// How long typing has to stop before the text is validated.
const TYPING_PAUSE_MS = 400;

/**
 * Validation of one form field that waits for a pause in typing, and does not
 * wait on a submit (ADR 0050, section 3). The Form engine is used as it is: it
 * clears the field's issues on every change and shows only the latest run.
 * Issues are announced politely when they appear and on a rejected submit, so
 * a pause in typing does not interrupt the screen reader with the same list.
 * The field is read-only while a submit is checked (`isChecking`), so every
 * run that starts meanwhile is the submit's.
 */
export const useTypingPauseValidation = <
  Values extends object,
  Name extends keyof Values & string,
>(
  formRef: RefObject<FormInstance<Values> | null>,
  name: Name,
) => {
  const { t } = useTranslation();
  const announce = useAnnounce({ hasReplace: true });
  // Submits being checked: Export and OK can overlap.
  const submitCountRef = useRef(0);
  const [isChecking, setIsChecking] = useState(false);
  const hasIssuesRef = useRef(false);

  return {
    /** A submit is being checked: make the field read-only. */
    isChecking,
    /** A rule `validator` that runs `validate` once typing has paused. */
    afterTypingPause:
      (validate: (value: Values[Name]) => Promise<void>) =>
      async (rule: { warningOnly?: boolean }, value: Values[Name]) => {
        const isSubmit = submitCountRef.current > 0;
        const isCurrent = () => formRef.current?.getFieldValue(name) === value;
        if (!isSubmit) {
          await new Promise((resolve) => setTimeout(resolve, TYPING_PAUSE_MS));
          // The value changed during the wait: a later run validates it.
          if (!isCurrent()) return;
        }
        // The engine drops the result of a run whose value changed meanwhile.
        try {
          await validate(value);
          if (isCurrent()) hasIssuesRef.current = false;
        } catch (issues) {
          if (isCurrent()) {
            // A warning-only submit asks to confirm, and that dialog says it.
            const shouldAnnounce = isSubmit
              ? !rule.warningOnly
              : !hasIssuesRef.current;
            if (shouldAnnounce) announce(t('general.ValidationIssues'));
            hasIssuesRef.current = true;
          } else if (isSubmit) {
            // The submit is turned down unheard: the next issues are announced.
            hasIssuesRef.current = false;
          }
          throw issues;
        }
      },
    /** Sets the value from code: its issues go, and the next ones are announced. */
    setValue: (value: Values[Name]) => {
      // The engine keeps the issues of a value set to itself.
      if (formRef.current?.getFieldValue(name) !== value) {
        hasIssuesRef.current = false;
      }
      const values = { [name]: value } as unknown as Parameters<
        FormInstance<Values>['setFieldsValue']
      >[0];
      formRef.current?.setFieldsValue(values);
    },
    /**
     * `validateFields()` whose rules do not wait. Rejects when the field
     * changed during the check: the engine resolves with the latest values.
     */
    validateNow: async () => {
      submitCountRef.current += 1;
      // A submit runs in Button's clickAction transition, which would hold the
      // lock back until the action ends.
      flushSync(() => setIsChecking(true));
      const checked = formRef.current?.getFieldValue(name);
      const validateUnchanged = async () => {
        const values = await formRef.current?.validateFields();
        if (formRef.current?.getFieldValue(name) !== checked) {
          throw new Error('The value changed while it was validated');
        }
        return values;
      };
      return validateUnchanged().finally(() => {
        submitCountRef.current -= 1;
        if (submitCountRef.current === 0) setIsChecking(false);
      });
    },
  };
};
