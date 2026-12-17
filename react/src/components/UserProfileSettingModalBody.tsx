/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 The account dialog's form, split from its frame (`UserProfileSettingModal`) so
 the dialog and its footer paint before this chunk arrives (#11144).
 */
import { UserProfileSettingModalBodyFragment$key } from '../__generated__/UserProfileSettingModalBodyFragment.graphql';
import { UserProfileSettingModalBodyUpdateUserMutation } from '../__generated__/UserProfileSettingModalBodyUpdateUserMutation.graphql';
import { App } from '../app-shim';
import { Form, type FormInstance } from '../form-engine';
import { isIpIncludedInList, isValidIPOrCidr } from '../helper';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIText,
  useErrorMessageResolver,
  BAISwitch,
  BAITagsInput,
  BAITextInput,
} from 'backend.ai-ui';
import React, { useEffect, useEffectEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

interface Props {
  userFrgmt: UserProfileSettingModalBodyFragment$key | null | undefined;
  currentClientIp?: string;
  onRequestClose: (success?: boolean) => void;
  onRequestRefresh: () => void;
  totpSupported?: boolean;
  /** The frame's Update button runs this, so the body can own the form. */
  submitRef: React.RefObject<(() => void) | null>;
  onReadyChange: (ready: boolean) => void;
  onSubmittingChange: (submitting: boolean) => void;
}

type UserProfileFormValues = {
  full_name: string;
  totp_activated: boolean;
  allowed_client_ip?: string[];
};

const UserProfileSettingModalBody: React.FC<Props> = ({
  onRequestClose,
  totpSupported,
  userFrgmt,
  currentClientIp,
  submitRef,
  onReadyChange,
  onSubmittingChange,
}) => {
  'use memo';

  const { t } = useTranslation();
  const formRef = useRef<FormInstance<UserProfileFormValues>>(null);
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();

  const user = useFragment(
    graphql`
      fragment UserProfileSettingModalBodyFragment on User {
        id
        email
        fullName
        allowedClientIps
        totp {
          activated
        }
      }
    `,
    userFrgmt,
  );

  const [commitUpdateUser, isInFlightUpdateUser] =
    useMutation<UserProfileSettingModalBodyUpdateUserMutation>(graphql`
      mutation UserProfileSettingModalBodyUpdateUserMutation(
        $input: UpdateMyUserInput!
      ) {
        updateMyUser(input: $input) {
          id
          fullName
          allowedClientIps
          totp {
            activated
          }
        }
      }
    `);

  const onSubmit = () => {
    formRef.current
      ?.validateFields()
      .then((values) => {
        if (!formRef.current?.isFieldsTouched()) {
          message.info(t('webui.menu.NoChangesToUpdate'));
          return;
        }

        commitUpdateUser({
          variables: {
            input: {
              fullName: values.full_name,
              // `null` clears the restriction; an empty list would be stored as is.
              allowedClientIps: values.allowed_client_ip?.length
                ? values.allowed_client_ip
                : null,
            },
          },
          onCompleted: (_res, errors) => {
            if (errors?.[0]) {
              message.error(errors[0].message || t('error.UnknownError'));
              return;
            }
            message.success(t('webui.menu.ProfileUpdated'));
            onRequestClose(true);
          },
          onError: (err) => {
            message.error(getErrorMessage(err));
          },
        });
      })
      .catch(() => {});
  };

  // The frame owns the footer, so it takes the submit and the in-flight state
  // from here (#11144). Re-registered every render so it tracks the latest
  // handler, as ImportImageModal does.
  useEffect(() => {
    submitRef.current = onSubmit;
  });
  const reportReady = useEffectEvent((ready: boolean) => {
    if (ready) {
      onReadyChange(true);
    } else {
      // The body is the only writer of the frame's footer state; relinquish it
      // on unmount so a remount never leaves Update enabled on a dead handler.
      submitRef.current = null;
      onReadyChange(false);
      onSubmittingChange(false);
    }
  });
  const reportSubmitting = useEffectEvent(() => {
    onSubmittingChange(isInFlightUpdateUser);
  });
  useEffect(() => {
    reportReady(true);
    return () => reportReady(false);
  }, []);
  useEffect(() => {
    reportSubmitting();
  }, [isInFlightUpdateUser]);

  return (
    <>
      <Form
        ref={formRef}
        layout="vertical"
        initialValues={{
          full_name: user?.fullName ?? '',
          totp_activated: user?.totp?.activated || false,
          allowed_client_ip: user?.allowedClientIps
            ? [...user.allowedClientIps]
            : [],
        }}
        preserve={false}
      >
        <Form.Item
          name="full_name"
          label={t('webui.menu.FullName')}
          rules={[
            () => ({
              validator(_, value) {
                if (!value || value.length < 65) {
                  return Promise.resolve();
                }
                return Promise.reject(
                  new Error(t('webui.menu.FullNameInvalid')),
                );
              },
            }),
          ]}
        >
          {/* `TextInputProps` has no raw-attribute passthrough, so
                `autoComplete` is dropped and the password reveal toggle is
                gone — both password fields are write-only here, so nothing
                the user cannot re-type is hidden. The labels render
                invisible on the dark dialog surface: measured live, and
                pre-existing (FR-3482's nested-Theme hazard); the fix belongs
                to the modal/theme layer. */}
          <BAITextInput aria-label={t('webui.menu.FullName')} />
        </Form.Item>
        {/* TODO(needs-backend): `UpdateMyUserInput` has no password, so the
            new password fields are gone until the API can change the caller's
            own password. */}
        <Form.Item
          name="allowed_client_ip"
          label={t('credential.AllowedClientIP')}
          extra={
            <>
              <Text color="secondary">
                {t('credential.AllowedClientIPHint')}
              </Text>
              <br />
              <BAIText
                type="secondary"
                copyable={currentClientIp ? { text: currentClientIp } : false}
              >
                {t('credential.CurrentClientIp', {
                  ip: currentClientIp,
                })}
              </BAIText>
            </>
          }
          rules={[
            {
              validator: async (_rule, value) => {
                if (!value || value.length === 0) return Promise.resolve();
                const invalidIPs = (value as string[]).filter(
                  (ip: string) => !isValidIPOrCidr(ip),
                );
                if (invalidIPs.length > 0) {
                  return Promise.reject(
                    new Error(
                      `${t('credential.InvalidIP')}: ${invalidIPs.join(', ')}`,
                    ),
                  );
                }
                if (
                  currentClientIp &&
                  !isIpIncludedInList(currentClientIp, value)
                ) {
                  return Promise.reject(
                    new Error(
                      t('credential.AllowedClientIpNotIncluded', {
                        ip: currentClientIp,
                      }),
                    ),
                  );
                }
                return Promise.resolve();
              },
            },
          ]}
          style={{ marginBottom: 0 }}
        >
          <BAITagsInput
            tokenSeparators={[',', ' ']}
            aria-label={t('credential.AllowedClientIP')}
            placeholder={t('credential.AllowedClientIPPlaceholder')}
          />
        </Form.Item>
        {!!totpSupported && (
          <Form.Item
            name="totp_activated"
            label={t('webui.menu.TotpActivated')}
            valuePropName="checked"
          >
            {/* TODO(needs-backend): v2 has no API to set up or remove the
                TOTP of the caller, so the switch only shows the state. */}
            <BAISwitch disabled aria-label={t('webui.menu.TotpActivated')} />
          </Form.Item>
        )}
      </Form>
    </>
  );
};

export default UserProfileSettingModalBody;
