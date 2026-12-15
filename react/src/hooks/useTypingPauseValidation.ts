/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { FormInstance } from '../form-engine';
import { useAnnounce } from '@lablup/ui-common/hooks';
import { useRef, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';

// How long typing has to stop before the text is validated.
const TYPING_PAUSE_MS = 400;

/**
 * Validation of one form field that waits for a pause in typing, and does not
 * wait on a submit (ADR 0050, section 3). The Form engine is used as it is: it
 * clears the field's issues on every change and shows only the latest run.
 * Issues are announced politely when they appear and on a rejected submit, so
 * a pause in typing does not interrupt the screen reader with the same list.
 */
export const useTypingPauseValidation = <
  Values extends object,
  Name extends keyof Values & string,
>(
  formRef: RefObject<FormInstance<Values> | null>,
  name: Name,
) => {
  'use memo';
  const { t } = useTranslation();
  const announce = useAnnounce({ hasReplace: true });
  // The submit that runs now, if any: the value it checks, whether it has
  // announced, and whether a typed run settled after it began.
  const submitRef = useRef<{
    value: Values[Name];
    hasAnnounced: boolean;
    isOvertaken: boolean;
  } | null>(null);
  const hasIssuesRef = useRef(false);

  return {
    /** A rule `validator` that runs `validate` once typing has paused. */
    afterTypingPause:
      (validate: (value: Values[Name]) => Promise<void>) =>
      async (rule: { warningOnly?: boolean }, value: Values[Name]) => {
        // The engine starts a submit's runs a tick after `validateFields()`, so
        // a run started by typing during the submit is told apart by its value.
        const submit =
          submitRef.current && submitRef.current.value === value
            ? submitRef.current
            : null;
        const isCurrent = () => formRef.current?.getFieldValue(name) === value;
        if (!submit) {
          await new Promise((resolve) => setTimeout(resolve, TYPING_PAUSE_MS));
          // The value changed during the wait: a later run validates it.
          if (!isCurrent()) return;
        }
        // The engine drops the result of a run whose value changed meanwhile.
        try {
          await validate(value);
          if (isCurrent()) {
            hasIssuesRef.current = false;
            if (!submit && submitRef.current) {
              submitRef.current.isOvertaken = true;
            }
          }
        } catch (issues) {
          if (isCurrent()) {
            // A warning-only submit asks to confirm, and that dialog says it.
            const shouldAnnounce = submit
              ? !rule.warningOnly && !submit.hasAnnounced
              : !hasIssuesRef.current;
            if (shouldAnnounce) announce(t('general.ValidationIssues'));
            if (submit) submit.hasAnnounced ||= shouldAnnounce;
            else if (submitRef.current) submitRef.current.isOvertaken = true;
            hasIssuesRef.current = true;
          } else if (submit && !submit.isOvertaken) {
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
      const checked: Values[Name] = formRef.current?.getFieldValue(name);
      const submit = {
        value: checked,
        hasAnnounced: false,
        isOvertaken: false,
      };
      submitRef.current = submit;
      try {
        const values = await formRef.current?.validateFields();
        if (formRef.current?.getFieldValue(name) !== checked) {
          throw new Error('The value changed while it was validated');
        }
        return values;
      } finally {
        if (submitRef.current === submit) submitRef.current = null;
      }
    },
  };
};
