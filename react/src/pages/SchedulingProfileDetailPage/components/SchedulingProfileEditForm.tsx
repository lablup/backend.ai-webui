/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 The form around the values of one category: the shared-profile notice, the save
 and cancel buttons, the server errors and the guard against losing input.
*/
import { SchedulingProfileEditFormMutation } from '../../../__generated__/SchedulingProfileEditFormMutation.graphql';
import type { UpdateSchedulingProfileInput } from '../../../__generated__/SchedulingProfileEditFormMutation.graphql';
import { SchedulingProfileEditFormWeightsMutation } from '../../../__generated__/SchedulingProfileEditFormWeightsMutation.graphql';
import { App } from '../../../app-shim';
import { Form, FormInstance, NamePath } from '../../../form-engine';
import SchedulingProfileSharedNotice from './SchedulingProfileSharedNotice';
import { Button } from '@lablup/ui-common/Button';
import {
  BAIAlert,
  BAIFlex,
  BAISkeleton,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import type { UpdateInput } from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, {
  Suspense,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useMutation } from 'react-relay';
import { useBlocker } from 'react-router-dom';

export interface SchedulingEditing {
  profileId: string;
  onClose: () => void;
}

export type SchedulingProfileInput = UpdateInput<UpdateSchedulingProfileInput>;

export type SchedulingWeights = Array<{ slotName: string; weight: string }>;

/** A server error that matches the pattern belongs to the form field. */
export type SchedulingServerErrorFields = Array<[RegExp, NamePath]>;

interface SchedulingProfileEditFormProps<V> extends SchedulingEditing {
  initialValues: V;
  /** Only the changed values; empty when nothing changed. */
  toInput: (base: V, values: V) => SchedulingProfileInput;
  /** The new slot weights, or `null` when they did not change. */
  toWeights?: (base: V, values: V) => SchedulingWeights | null;
  serverErrorFields: SchedulingServerErrorFields;
  children: React.ReactNode;
}

const SchedulingProfileEditForm = <V extends object>({
  profileId,
  onClose,
  initialValues,
  toInput,
  toWeights,
  serverErrorFields,
  children,
}: SchedulingProfileEditFormProps<V>) => {
  'use memo';
  const { t } = useTranslation();
  const { message, modal } = App.useApp();
  const { getErrorMessage, getFormFieldErrors } = useErrorMessageResolver();
  const formRef = useRef<FormInstance>(null);
  // What the server holds, so that a saved part is not sent again.
  const [base, setBase] = useState(initialValues);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  // A save that answers after the form is gone must not close another one.
  const isMountedRef = useRef(false);
  // The leave dialog on screen, and the move it holds back.
  const leaveRef = useRef<{ close: () => void; proceed: () => void } | null>(
    null,
  );
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      leaveRef.current?.close();
    };
  }, []);
  // `NumberInput` commits on blur or Enter; until then the store has the old value.
  // It also redraws the number in the locale's format on focus, so only a text
  // the user has typed into is compared.
  const focusedRef = useRef<{
    input: HTMLInputElement;
    value: string;
    isTyped: boolean;
  } | null>(null);

  const [commitProfile] = useMutation<SchedulingProfileEditFormMutation>(
    graphql`
      mutation SchedulingProfileEditFormMutation(
        $id: UUID!
        $input: UpdateSchedulingProfileInput!
      ) {
        updateSchedulingProfile(id: $id, input: $input) {
          id
          ...SchedulingOrderingSettingsFragment
          ...SchedulingPlacementSettingsFragment
          ...SchedulingSessionDefaultSettingsFragment
          ...SchedulingPreemptionSettingsFragment
          ...SchedulingFairShareSettingsFragment
          ...SchedulingDeploymentDefaultSettingsFragment
        }
      }
    `,
  );
  const [commitWeights] = useMutation<SchedulingProfileEditFormWeightsMutation>(
    graphql`
      mutation SchedulingProfileEditFormWeightsMutation(
        $id: UUID!
        $input: ReplaceSchedulingProfileFairShareWeightsInput!
      ) {
        replaceSchedulingProfileFairShareWeights(id: $id, input: $input) {
          id
          ...SchedulingFairShareSettingsFragment
        }
      }
    `,
  );

  const currentValues = () => formRef.current?.getFieldsValue(true) as V;
  const isTyping = () => {
    const focused = focusedRef.current;
    return (
      !!focused?.isTyped &&
      focused.input === document.activeElement &&
      focused.input.value !== focused.value
    );
  };
  const hasChanges = () =>
    !!formRef.current &&
    (isTyping() ||
      !_.isEmpty(toInput(base, currentValues())) ||
      !!toWeights?.(base, currentValues()));

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      (currentLocation.pathname !== nextLocation.pathname ||
        new URLSearchParams(currentLocation.search).get('tab') !==
          new URLSearchParams(nextLocation.search).get('tab')) &&
      hasChanges(),
  );
  const confirmLeave = useEffectEvent(() => {
    const dialog = modal.confirm({
      title: t('schedulingProfile.LeaveWithoutSaving'),
      content: t('schedulingProfile.LeaveWithoutSavingDesc'),
      okText: t('button.Discard'),
      okButtonProps: { danger: true },
      cancelText: t('button.Cancel'),
      onOk: () => {
        leaveRef.current = null;
        blocker.proceed?.();
      },
      onCancel: () => {
        leaveRef.current = null;
        blocker.reset?.();
      },
    });
    leaveRef.current = {
      close: dialog.destroy,
      proceed: () => blocker.proceed?.(),
    };
  });
  useEffect(() => {
    if (blocker.state === 'blocked') {
      confirmLeave();
    }
  }, [blocker.state]);
  const shouldConfirmUnload = useEffectEvent(() => hasChanges());
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (shouldConfirmUnload()) e.preventDefault();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const fieldNameOf = (text: string) =>
    _.find(serverErrorFields, ([pattern]) => pattern.test(text))?.[1];

  const handleSave = async () => {
    try {
      await formRef.current?.validateFields();
    } catch {
      return;
    }
    const values = currentValues();
    const input = toInput(base, values);
    const weights = toWeights?.(base, values) ?? null;
    setFormError(null);
    setIsSaving(true);
    let isProfileSaved = false;
    try {
      if (!_.isEmpty(input)) {
        await new Promise<void>((resolve, reject) => {
          commitProfile({
            variables: {
              id: profileId,
              input: input as UpdateSchedulingProfileInput,
            },
            onCompleted: (_response, errors) =>
              errors?.length ? reject({ source: { errors } }) : resolve(),
            onError: reject,
          });
        });
        isProfileSaved = true;
      }
      if (weights) {
        await new Promise<void>((resolve, reject) => {
          commitWeights({
            variables: { id: profileId, input: { weights } },
            onCompleted: (_response, errors) =>
              errors?.length ? reject({ source: { errors } }) : resolve(),
            onError: reject,
          });
        });
      }
      if (!_.isEmpty(input) || weights) {
        message.success(t('notification.SuccessfullyUpdated'));
      }
      if (isMountedRef.current) {
        // Nothing is left to lose, so a move the dialog held back goes on.
        if (leaveRef.current) {
          leaveRef.current.close();
          leaveRef.current.proceed();
        }
        onClose();
      }
    } catch (error) {
      // The reason goes under the field it belongs to, or else above the buttons.
      const fieldErrors = getFormFieldErrors(error, {
        mapPath: (path) => {
          const name = fieldNameOf(path.join('.'));
          return name === undefined ? null : _.castArray(name);
        },
      });
      const reason = fieldErrors[0]?.errors[0] ?? getErrorMessage(error);
      const shownReason = isProfileSaved
        ? t('schedulingProfile.ValuesSavedButWeightsFailed', {
            message: reason,
          })
        : reason;
      if (!isMountedRef.current) {
        message.error(shownReason);
        return;
      }
      const name = fieldNameOf(reason);
      if (fieldErrors.length > 0) {
        formRef.current?.setFields(fieldErrors);
      } else if (name !== undefined) {
        formRef.current?.setFields([{ name, errors: [reason] }]);
      }
      if (isProfileSaved) {
        // The values are stored; only the weights are left to send.
        setBase({ ...values, ..._.pick(base, 'resourceWeights') });
        setFormError(shownReason);
      } else if (fieldErrors.length === 0 && name === undefined) {
        setFormError(shownReason);
      }
      setIsSaving(false);
    }
  };

  return (
    <BAIFlex
      direction="column"
      align="stretch"
      gap="md"
      onFocus={(event) => {
        if (event.target instanceof HTMLInputElement) {
          focusedRef.current = {
            input: event.target,
            value: event.target.value,
            isTyped: false,
          };
        }
      }}
      onInput={(event) => {
        if (event.target === focusedRef.current?.input) {
          focusedRef.current.isTyped = true;
        }
      }}
    >
      <Suspense fallback={<BAISkeleton />}>
        <SchedulingProfileSharedNotice schedulingProfileId={profileId} />
      </Suspense>
      <Form ref={formRef} initialValues={initialValues} disabled={isSaving}>
        {children}
      </Form>
      {formError ? <BAIAlert type="error" showIcon title={formError} /> : null}
      <BAIFlex justify="end" gap="xs">
        <Button
          label={t('button.Cancel')}
          isDisabled={isSaving}
          onClick={onClose}
        />
        <Button
          variant="primary"
          label={t('button.Save')}
          isLoading={isSaving}
          onClick={handleSave}
        />
      </BAIFlex>
    </BAIFlex>
  );
};

export default SchedulingProfileEditForm;
