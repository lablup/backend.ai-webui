/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { UserSettingModalBulkCreateMutation } from '../../../__generated__/UserSettingModalBulkCreateMutation.graphql';
import {
  UserRole,
  UserSettingModalCreateMutation,
} from '../../../__generated__/UserSettingModalCreateMutation.graphql';
import { UserSettingModalFragment$key } from '../../../__generated__/UserSettingModalFragment.graphql';
import { UserSettingModalJoinProjectMutation } from '../../../__generated__/UserSettingModalJoinProjectMutation.graphql';
import { UserSettingModalLeaveProjectMutation } from '../../../__generated__/UserSettingModalLeaveProjectMutation.graphql';
import { UserSettingModalUpdateMutation } from '../../../__generated__/UserSettingModalUpdateMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import UserResourcePolicySelect from '../../../components/UserResourcePolicySelect';
import { Form, FormInstance } from '../../../form-engine';
import { isValidIPOrCidr } from '../../../helper';
import { roleFromV2 } from '../../../helper/userRole';
import { useCurrentDomain, useSuspendedBackendaiClient } from '../../../hooks';
import { useCurrentUserRole } from '../../../hooks/backendai';
import { useTanMutation } from '../../../hooks/reactQueryAlias';
import {
  BulkCreateUserErrorModal,
  toFailedUserCreations,
  type FailedUserCreation,
} from './BulkCreateUserFailure';
import { Text } from '@lablup/ui-common/Text';
import type { SearchSource, SearchableItem } from '@lablup/ui-common/Typeahead';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAICheckboxInput,
  BAINumberInput,
  BAISwitch,
  BAITextArea,
  BAITextInput,
  BAITokenizer,
  BAIAlert,
  BAICompactGroup,
  BAIModal,
  BAIModalProps,
  BAISelect,
  BAISkeleton,
  BAIAdminProjectSelect,
  buildUpdateInput,
  useBAILogger,
  useErrorMessageResolver,
  useMutationWithPromise,
  SIGNED_32BIT_MAX_INT,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { CircleAlert } from 'lucide-react';
import React, { Suspense, useDeferredValue, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

type RoleRange = {
  [key: string]: string[];
};
const permissionRangeOfRoleChanges: RoleRange = {
  superadmin: [
    'superadmin',
    // 'admin',
    'user',
    //  'monitor'
  ],
  admin: [
    // 'admin',
    'user',
    // 'monitor'
  ],
};

type FormValues = {
  email: string;
  password?: string;
  username: string;
  full_name?: string;
  description?: string;
  role: string;
  project_ids?: string[];
  status: 'active' | 'inactive';
  allowed_client_ip?: string[];
  need_password_change: boolean;
  totp_activated?: boolean;
  resource_policy_id?: string;
  container_uid?: number;
  container_main_gid?: number;
};

type BulkFormValues = Omit<FormValues, 'email' | 'username' | 'full_name'> & {
  email_prefix: string;
  email_suffix: string;
  user_count: number;
};

// The form field each input field of a v2 validation error belongs to.
const inputFieldToFormField: Record<string, string> = {
  email: 'email',
  username: 'username',
  password: 'password',
  fullName: 'full_name',
  description: 'description',
  role: 'role',
  allowedClientIps: 'allowed_client_ip',
  resourcePolicyId: 'resource_policy_id',
  containerUid: 'container_uid',
  containerMainGid: 'container_main_gid',
};

const formatBulkEmail = (
  prefix: string,
  suffix: string,
  index: number,
  totalCount: number,
) => {
  const padLength = String(totalCount).length;
  return `${prefix}${String(index).padStart(padLength, '0')}@${suffix}`;
};

const formatBulkUsername = (
  prefix: string,
  index: number,
  totalCount: number,
) => {
  const padLength = String(totalCount).length;
  return `${prefix}${String(index).padStart(padLength, '0')}`;
};

// Free-tag entry has no options to search — the source is intentionally empty
// and `hasCreate` commits typed text as new tokens. Module-level so the
// Tokenizer never sees a fresh identity per render.
const EMPTY_TAG_SEARCH_SOURCE: SearchSource<SearchableItem> = {
  search: () => [],
  bootstrap: () => [],
};

// antd `Select mode="tags"` → Astryx Tokenizer bridge for the antd form
// engine: the form field holds `string[]`, the Tokenizer works on
// `SearchableItem[]` ({id, label}), so the shapes are translated here.
// PILOT-DECISION: antd's `tokenSeparators={[',', ' ']}` (splitting pasted
// comma/space-separated text into multiple tags) has no Tokenizer
// equivalent and is dropped — tags are committed one at a time with Enter
// (`hasCreate`). The per-tag red highlight for invalid IPs (the antd
// `tagRender`) is also dropped: `ui-common component Tokenizer` best practices
// explicitly discourage custom per-token colors, and the field's own
// `rules` validator (kept unchanged below) already surfaces every invalid
// IP in the BAIFormItem's error text under the control, so the same
// information still reaches the user without per-chip coloring.
const AllowedClientIpInput: React.FC<{
  value?: string[];
  onChange?: (next: string[]) => void;
  label: string;
  placeholder?: string;
}> = ({ value, onChange, label, placeholder }) => {
  'use memo';
  return (
    <BAITokenizer
      aria-label={label}
      value={(value ?? []).map((ip) => ({ id: ip, label: ip }))}
      onChange={(items) =>
        onChange?.(
          Array.from(new Set(items.map((item) => item.label))).filter(Boolean),
        )
      }
      searchSource={EMPTY_TAG_SEARCH_SOURCE}
      hasCreate
      placeholder={placeholder}
      width="100%"
    />
  );
};

interface UserSettingModalProps extends BAIModalProps {
  userSettingFrgmt?: UserSettingModalFragment$key | null;
  bulkCreate?: boolean;
  onRequestClose: (success: boolean) => void;
}

const UserSettingModal: React.FC<UserSettingModalProps> = ({
  userSettingFrgmt = null,
  bulkCreate = false,
  onRequestClose,
  ...baiModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { token } = useTheme();
  const { modal, message } = App.useApp();
  const formRef = useRef<FormInstance<FormValues>>(null);
  const { logger } = useBAILogger();
  const { getErrorMessage, getFormFieldErrors } = useErrorMessageResolver();

  const currentUserRole = useCurrentUserRole();
  const { id: currentDomainId } = useCurrentDomain();
  const baiClient = useSuspendedBackendaiClient();
  const deferredOpen = useDeferredValue(baiModalProps.open);

  // Users the server refused to create, reported in a standalone modal over
  // this form.
  const [failedUsers, setFailedUsers] = useState<FailedUserCreation[]>([]);
  // The server's own created count for the LAST submit — the mutation may
  // reject users the form considered valid, so this is not derived from the
  // requested count. Per-attempt on purpose: it labels that attempt's failure
  // report ("Success: n, Failed: m"), so a retry must overwrite it.
  const [createdCount, setCreatedCount] = useState(0);
  // Whether any user reached the backend during this modal session. Separate
  // from `createdCount` because that one is per-attempt: retrying a partially
  // successful bulk create can succeed 0 times, which would otherwise reset
  // the count to 0 and make the close below report "nothing created" even
  // though the first attempt did create users. Monotonic, and never cleared —
  // the modal is unmounted on close (BAIUnmountAfterClose), so the next
  // session starts from false. Mirrors `AssignRoleModal`'s `hasAssignedAny`.
  const [hasCreatedAny, setHasCreatedAny] = useState(false);
  // Whether the 2FA of the user was removed here; the list behind this modal
  // still shows it until it reloads.
  const [hasRemovedTotp, setHasRemovedTotp] = useState(false);

  const user = useFragment(
    graphql`
      fragment UserSettingModalFragment on User {
        id
        entityId
        email
        username
        fullName
        description
        role
        isActive
        password {
          changeRequired
        }
        allowedClientIps
        totp {
          activated
        }
        domainId
        resourcePolicyId
        container {
          uid
          mainGid
        }
        # The membership is changed by joining and leaving single projects,
        # so the form must start from every project, not the default page.
        projects(limit: 100) {
          items {
            id
            entityId
            name
            type
          }
        }
      }
    `,
    userSettingFrgmt ?? null,
  );

  // The personal project and the model-store project follow the user and are
  // not part of the editable membership.
  const projectMembershipIds = _.compact(
    _.map(
      _.filter(user?.projects.items, (project) => project.type === 'GENERAL'),
      'entityId',
    ),
  );

  const [commitUpdateUser, isInFlightUpdateUser] =
    useMutation<UserSettingModalUpdateMutation>(graphql`
      mutation UserSettingModalUpdateMutation(
        $id: UUID!
        $input: UpdateUserInput!
      ) {
        updateUser(id: $id, input: $input) {
          id
          email
          username
          fullName
          description
          role
          isActive
          state
          allowedClientIps
          password {
            changeRequired
          }
          resourcePolicyId
          container {
            uid
            mainGid
          }
          updatedAt
        }
      }
    `);
  const commitJoinProject =
    useMutationWithPromise<UserSettingModalJoinProjectMutation>(graphql`
      mutation UserSettingModalJoinProjectMutation(
        $projectId: UUID!
        $input: JoinProjectUsersInput!
      ) {
        joinProjectUsers(id: $projectId, input: $input) {
          changedUserIds
        }
      }
    `);
  const commitLeaveProject =
    useMutationWithPromise<UserSettingModalLeaveProjectMutation>(graphql`
      mutation UserSettingModalLeaveProjectMutation(
        $projectId: UUID!
        $input: LeaveProjectUsersInput!
      ) {
        leaveProjectUsers(id: $projectId, input: $input) {
          changedUserIds
        }
      }
    `);

  const [commitCreateUser, isInFlightCommitCreateUser] =
    useMutation<UserSettingModalCreateMutation>(graphql`
      mutation UserSettingModalCreateMutation($input: CreateUserInput!) {
        createUser(input: $input) {
          id
          email
          username
          fullName
          description
          role
          isActive
          state
          allowedClientIps
          resourcePolicyId
          container {
            uid
            mainGid
          }
          createdAt
        }
      }
    `);

  const [commitBulkCreateUsers, isInFlightBulkCreateUsers] =
    useMutation<UserSettingModalBulkCreateMutation>(graphql`
      mutation UserSettingModalBulkCreateMutation(
        $input: PartialBulkCreateUserInput!
      ) {
        partialBulkCreateUser(input: $input) {
          successes {
            id
            email
          }
          failed {
            index
            message
          }
        }
      }
    `);

  const mutationToRemoveTotp = useTanMutation({
    mutationFn: (email: string) => {
      return baiClient.remove_totp(email);
    },
  });

  const isInFlight =
    isInFlightUpdateUser ||
    isInFlightCommitCreateUser ||
    isInFlightBulkCreateUsers;

  // A v2 validation error names the broken input fields; the form shows them
  // under the matching field. Anything else goes to a toast.
  const showMutationError = (err: unknown) => {
    const fieldErrors = getFormFieldErrors(err, {
      mapPath: (path) => {
        const field = inputFieldToFormField[String(path[path.length - 1])];
        return field ? [field] : null;
      },
    });
    if (fieldErrors.length > 0) {
      formRef.current?.setFields(fieldErrors);
      return;
    }
    message.error(getErrorMessage(err, t('dialog.ErrorOccurred')));
    logger.error(err);
  };

  // Joins and leaves the projects the form changed.
  const changeProjectMembership = async (
    userId: string,
    projectIds: string[] | undefined,
  ) => {
    if (!projectIds) return;
    const added = _.difference(projectIds, projectMembershipIds);
    const removed = _.difference(projectMembershipIds, projectIds);
    await Promise.all([
      ..._.map(added, (projectId) =>
        commitJoinProject({ projectId, input: { userIds: [userId] } }),
      ),
      ..._.map(removed, (projectId) =>
        commitLeaveProject({ projectId, input: { userIds: [userId] } }),
      ),
    ]);
  };

  const handleFinish = (values: FormValues) => {
    // Enter in a text input submits too; the OK button's lock does not cover it.
    if (isInFlight) return;
    if (bulkCreate) {
      const bulkValues = values as unknown as BulkFormValues;
      const items = _.range(1, bulkValues.user_count + 1).map((i) => ({
        email: formatBulkEmail(
          bulkValues.email_prefix,
          bulkValues.email_suffix,
          i,
          bulkValues.user_count,
        ),
        username: formatBulkUsername(
          bulkValues.email_prefix,
          i,
          bulkValues.user_count,
        ),
        password: bulkValues.password as string,
        domainId: currentDomainId,
        needPasswordChange: bulkValues.need_password_change || false,
        isActive: bulkValues.status !== 'inactive',
        role: _.toUpper(bulkValues.role || 'user') as UserRole,
        description: bulkValues.description || null,
        projectIds: bulkValues.project_ids || null,
        allowedClientIps: _.isEmpty(bulkValues.allowed_client_ip)
          ? null
          : bulkValues.allowed_client_ip,
        resourcePolicyId: bulkValues.resource_policy_id || null,
      }));

      commitBulkCreateUsers({
        variables: {
          input: { items },
        },
        onCompleted: (res, errors) => {
          if (errors?.[0]) {
            message.error(errors[0].message || t('error.UnknownError'));
            logger.error(errors);
            return;
          }

          const { successes, failed } = res.partialBulkCreateUser;
          const succeededCount = successes.length;
          setCreatedCount(succeededCount);
          if (succeededCount > 0) {
            setHasCreatedAny(true);
          }

          if (failed.length > 0) {
            // Immediate failure notice as a toast on top of the detail
            // modal (matches FR-3357's AssignRoleModal) — the modal
            // carries the per-user table, the message the at-a-glance cue.
            message.error(
              t('credential.BulkCreateUserPartialFailure', {
                successCount: succeededCount,
                failCount: failed.length,
              }),
            );
            // The per-user reasons only reach the admin through the error
            // modal, which shows over this form, so nothing closes here.
            setFailedUsers(toFailedUserCreations(failed, items));
            return;
          }

          message.success(
            t('credential.BulkCreateUserSuccess', {
              count: succeededCount,
            }),
          );
          onRequestClose(true);
        },
        onError: showMutationError,
      });
      return;
    }

    if (user) {
      const initialValues = {
        username: user.username,
        fullName: user.fullName,
        description: user.description,
        isActive: user.isActive,
        role: user.role,
        allowedClientIps: user.allowedClientIps,
        needPasswordChange: user.password?.changeRequired ?? false,
        resourcePolicyId: user.resourcePolicyId,
        containerUid: user.container.uid,
        containerMainGid: user.container.mainGid,
      };
      const input = buildUpdateInput(initialValues, {
        username: values.username,
        // Left empty, the password stays as it is.
        ...(values.password ? { password: values.password } : {}),
        fullName: values.full_name,
        description: values.description,
        isActive: values.status === 'active',
        role: values.role
          ? (_.toUpper(values.role) as typeof initialValues.role)
          : initialValues.role,
        allowedClientIps: _.isEmpty(values.allowed_client_ip)
          ? undefined
          : values.allowed_client_ip,
        needPasswordChange: values.need_password_change || false,
        resourcePolicyId: values.resource_policy_id,
        containerUid: values.container_uid,
        containerMainGid: values.container_main_gid,
      } as Parameters<typeof buildUpdateInput>[1]);

      const updateUser = _.isEmpty(input)
        ? Promise.resolve()
        : new Promise<void>((resolve, reject) => {
            commitUpdateUser({
              variables: { id: user.entityId, input },
              onCompleted: (_res, errors) => {
                if (errors?.[0]) {
                  reject(new Error(errors[0].message));
                  return;
                }
                resolve();
              },
              onError: reject,
            });
          });
      updateUser
        .then(() => changeProjectMembership(user.entityId, values.project_ids))
        .then(() => {
          message.success(t('environment.SuccessfullyModified'));
          onRequestClose(true);
        })
        .catch(showMutationError);
    } else {
      commitCreateUser({
        variables: {
          input: {
            email: values.email,
            username: values.username,
            password: values.password as string,
            domainId: currentDomainId,
            needPasswordChange: values.need_password_change || false,
            isActive: values.status !== 'inactive',
            role: _.toUpper(values.role || 'user') as UserRole,
            fullName: values.full_name || null,
            description: values.description || null,
            projectIds: values.project_ids || null,
            allowedClientIps: _.isEmpty(values.allowed_client_ip)
              ? null
              : values.allowed_client_ip,
            resourcePolicyId: values.resource_policy_id || null,
            containerUid: values.container_uid ?? null,
            containerMainGid: values.container_main_gid ?? null,
          },
        },
        onCompleted: (_res, errors) => {
          if (errors?.[0]) {
            showMutationError(errors);
            return;
          }
          onRequestClose(true);
        },
        onError: showMutationError,
      });
    }
  };

  return (
    <BAIModal
      centered
      title={
        user
          ? t('credential.ModifyUserDetail')
          : bulkCreate
            ? t('credential.BulkCreateUser')
            : t('credential.CreateUser')
      }
      okText={user ? t('button.Save') : t('button.Create')}
      onOk={() => formRef.current?.submit()}
      confirmLoading={isInFlight}
      // A bulk create that partially failed leaves this form open, so its
      // Cancel still has to report the users that *were* created — otherwise
      // the list behind it never refetches. Uses the session-wide
      // `hasCreatedAny` rather than the per-attempt `createdCount`, so a retry
      // that creates nothing cannot erase an earlier attempt's success. Stays
      // false on the single-create and edit paths, which keeps their behaviour
      // unchanged.
      onCancel={() => onRequestClose(hasCreatedAny || hasRemovedTotp)}
      loading={deferredOpen !== baiModalProps.open}
      {...baiModalProps}
    >
      <Suspense fallback={<BAISkeleton />}>
        <Form
          ref={formRef}
          preserve={false}
          onFinish={handleFinish}
          scrollToFirstError
          validateTrigger={['onChange', 'onBlur']}
          initialValues={
            user
              ? {
                  email: user.email,
                  username: user.username,
                  full_name: user.fullName ?? undefined,
                  description: user.description ?? undefined,
                  need_password_change: user.password?.changeRequired ?? false,
                  status: user.isActive ? 'active' : 'inactive',
                  role: roleFromV2[user.role],
                  resource_policy_id: user.resourcePolicyId,
                  totp_activated: user.totp.activated,
                  allowed_client_ip: user.allowedClientIps
                    ? [...user.allowedClientIps]
                    : undefined,
                  container_uid: user.container.uid ?? undefined,
                  container_main_gid: user.container.mainGid ?? undefined,
                  project_ids: projectMembershipIds,
                }
              : ({
                  need_password_change: bulkCreate ? true : false,
                  user_count: 1,
                  status: 'active',
                  role: 'user',
                } as Partial<FormValues>)
          }
          layout="vertical"
        >
          {bulkCreate ? (
            <>
              <BAIAlert
                type="info"
                ghostInfoBg={false}
                showIcon
                description={t('credential.BulkCreateUserDescription')}
                style={{ marginBottom: token('--spacing-5') }}
              />
              {/* QA-FINDINGS Q-32 — "email prefix 와 email suffix 사이의
                  input margin 이 없음". The gapless `HStack` this replaces put
                  the two BORDERED boxes edge to edge at x=800 with each still
                  carrying `border-radius: 8px`, so they collided instead of
                  reading as one control. antd welded them with
                  `<Space.Compact>`; `BAICompactGroup` is that weld — the
                  members overlap by one `var(--border-width)` so the doubled
                  border collapses to a single stroke, the inner corners are
                  squared, and the focused field's edge is raised above its
                  neighbour's. The prefix and suffix are two halves of ONE
                  address, so a gap would have been the wrong control. */}
              <BAICompactGroup>
                <BAIFormItem
                  name="email_prefix"
                  label={t('credential.EmailPrefix')}
                  style={{ flex: 1 }}
                  rules={[
                    { required: true },
                    {
                      pattern: /^[a-zA-Z0-9._-]+$/,
                      message: t('credential.WrongEmail'),
                    },
                    { max: 30 },
                  ]}
                >
                  <BAITextInput
                    aria-label={t('credential.EmailPrefix')}
                    placeholder={t('maxLength.30chars')}
                  />
                </BAIFormItem>
                <BAIFormItem
                  name="email_suffix"
                  label={t('credential.EmailSuffix')}
                  style={{ flex: 1 }}
                  rules={[
                    { required: true },
                    {
                      pattern:
                        /^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/,
                      message: t('credential.WrongEmail'),
                    },
                    { max: 30 },
                  ]}
                >
                  {/* PILOT-DECISION: antd `Input prefix="@"` rendered a static
                      "@" glyph inline before the text; Astryx TextInput only
                      supports an icon `startIcon`, not arbitrary prefix text
                      (no equivalent), so the "@" adornment is dropped. */}
                  <BAITextInput
                    aria-label={t('credential.EmailSuffix')}
                    placeholder={t('maxLength.30chars')}
                  />
                </BAIFormItem>
              </BAICompactGroup>
              <BAIFormItem
                name="user_count"
                label={t('credential.UserCount')}
                rules={[
                  { required: true },
                  {
                    type: 'number',
                    max: 100,
                    message: t('credential.validation.MaxUserCount', {
                      count: 100,
                    }),
                  },
                ]}
                extra={
                  <BAIFormItem
                    noStyle
                    dependencies={[
                      'email_prefix',
                      'email_suffix',
                      'user_count',
                    ]}
                  >
                    {(form) => {
                      // BAIFormItem render-prop children receive `unknown`
                      // (antd typed this as FormInstance); narrow it back.
                      const { getFieldValue } =
                        form as FormInstance<BulkFormValues>;
                      const prefix = getFieldValue('email_prefix');
                      const suffix = getFieldValue('email_suffix');
                      const count = getFieldValue('user_count');
                      if (!prefix || !suffix || !count) return null;
                      const previewCount = Math.min(count, 100);
                      const previewEmails: string[] = [];
                      if (previewCount <= 4) {
                        for (let i = 1; i <= previewCount; i++) {
                          previewEmails.push(
                            formatBulkEmail(prefix, suffix, i, previewCount),
                          );
                        }
                      } else {
                        previewEmails.push(
                          formatBulkEmail(prefix, suffix, 1, previewCount),
                          formatBulkEmail(prefix, suffix, 2, previewCount),
                        );
                      }
                      const lastEmail =
                        previewCount > 4
                          ? formatBulkEmail(
                              prefix,
                              suffix,
                              previewCount,
                              previewCount,
                            )
                          : undefined;
                      return (
                        <Text color="secondary">
                          {previewEmails.join(', ')}
                          {lastEmail && ` … ${lastEmail}`}
                        </Text>
                      );
                    }}
                  </BAIFormItem>
                }
              >
                <BAINumberInput
                  width="100%"
                  aria-label={t('credential.UserCount')}
                  min={1}
                />
              </BAIFormItem>
            </>
          ) : (
            <>
              <BAIFormItem
                name="email"
                label={t('general.E-Mail')}
                rules={[{ required: !user }, { type: 'email' }]}
              >
                <BAITextInput
                  aria-label={t('general.E-Mail')}
                  type="email"
                  disabled={!!user}
                />
              </BAIFormItem>
              <BAIFormItem
                name="username"
                label={t('credential.UserName')}
                rules={[
                  {
                    max: 64,
                  },
                  {
                    required: true,
                  },
                ]}
              >
                <BAITextInput
                  aria-label={t('credential.UserName')}
                  placeholder={t('maxLength.64chars')}
                />
              </BAIFormItem>
              <BAIFormItem
                name="full_name"
                label={t('credential.FullName')}
                rules={[
                  {
                    max: 64,
                  },
                ]}
              >
                <BAITextInput
                  aria-label={t('credential.FullName')}
                  placeholder={t('maxLength.64chars')}
                />
              </BAIFormItem>
            </>
          )}
          <BAIFormItem
            name="password"
            label={user ? t('general.NewPassword') : t('general.Password')}
            rules={[
              {
                required: !user || bulkCreate,
              },
              {
                pattern: /^(?=.*\d)(?=.*[a-zA-Z])(?=.*[_\W]).{8,}$/,
                message: t('webui.menu.InvalidPasswordMessage'),
              },
            ]}
          >
            <BAITextInput
              aria-label={
                user ? t('general.NewPassword') : t('general.Password')
              }
              type="password"
            />
          </BAIFormItem>
          <BAIFormItem
            name="password_confirm"
            dependencies={['password']}
            label={
              user
                ? t('webui.menu.NewPasswordAgain')
                : t('general.ConfirmPassword')
            }
            rules={[
              {
                required: !user || bulkCreate,
                message: '',
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value && !!getFieldValue('password')) {
                    return Promise.reject(
                      new Error(t('webui.menu.PleaseConfirmYourPassword')),
                    );
                  }
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(t('environment.PasswordsDoNotMatch')),
                  );
                },
              }),
            ]}
          >
            <BAITextInput
              aria-label={
                user
                  ? t('webui.menu.NewPasswordAgain')
                  : t('general.ConfirmPassword')
              }
              type="password"
            />
          </BAIFormItem>
          <BAIFormItem
            name="need_password_change"
            label={t('credential.DescRequirePasswordChange')}
            valuePropName="checked"
            tooltip={t('credential.TooltipForRequirePasswordChange')}
          >
            <BAICheckboxInput>{t('general.Enable')}</BAICheckboxInput>
          </BAIFormItem>
          <BAIFormItem
            name="description"
            label={t('credential.Description')}
            rules={[{ max: 500 }]}
          >
            <BAITextArea
              aria-label={t('credential.Description')}
              placeholder={t('maxLength.500chars')}
            />
          </BAIFormItem>
          <BAIFormItem name="status" label={t('credential.UserStatus')}>
            <BAISelect
              showSearch={false}
              aria-label={t('credential.UserStatus')}
              options={[
                {
                  value: 'active',
                  label: t('general.Active'),
                },
                {
                  value: 'inactive',
                  label: t('general.Inactive'),
                },
              ]}
            />
          </BAIFormItem>
          {!!currentUserRole &&
            currentUserRole in permissionRangeOfRoleChanges && (
              <BAIFormItem name="role" label={t('credential.Role')}>
                <BAISelect
                  showSearch={false}
                  aria-label={t('credential.Role')}
                  options={_.map(
                    permissionRangeOfRoleChanges[currentUserRole],
                    (item) => {
                      return {
                        value: item,
                        label: item,
                      };
                    },
                  )}
                />
              </BAIFormItem>
            )}
          {!!user && (
            <BAIFormItem
              name="totp_activated"
              label={t('webui.menu.TotpActivated')}
              valuePropName="checked"
              extra={
                <Text type="supporting">
                  {t('credential.AdminCanOnlyRemoveTotp')}
                </Text>
              }
            >
              {/* An administrator can only turn the 2FA of a user off; the user
                  turns it on in the own settings. */}
              <BAISwitch
                aria-label={t('webui.menu.TotpActivated')}
                isLoading={mutationToRemoveTotp.isPending}
                disabled={!user.totp.activated || hasRemovedTotp}
                onChange={(checked: boolean) => {
                  if (checked) return;
                  formRef.current?.setFieldValue('totp_activated', true);
                  modal.confirm({
                    title: t('totp.TurnOffTotp'),
                    icon: <CircleAlert size="1em" />,
                    content: t('totp.ConfirmTotpRemovalBody'),
                    okText: t('button.Yes'),
                    okType: 'danger',
                    cancelText: t('button.No'),
                    onOk() {
                      mutationToRemoveTotp.mutate(user.email, {
                        onSuccess: () => {
                          message.success(t('totp.RemoveTotpSetupCompleted'));
                          setHasRemovedTotp(true);
                          formRef.current?.setFieldValue(
                            'totp_activated',
                            false,
                          );
                        },
                        onError: (err) => {
                          logger.error(err);
                        },
                      });
                    },
                  });
                }}
              />
            </BAIFormItem>
          )}
          <BAIFormItem
            name="resource_policy_id"
            label={t('resourcePolicy.ResourcePolicy')}
          >
            <UserResourcePolicySelect />
          </BAIFormItem>
          <Suspense
            fallback={
              <BAIFormItem label={t('credential.Projects')}>
                <BAISelect loading disabled style={{ width: '100%' }} />
              </BAIFormItem>
            }
          >
            <BAIFormItem
              name="project_ids"
              label={t('credential.Projects')}
              getValueFromEvent={(value) => value}
              getValueProps={(value) => ({
                value: _.isArray(value) ? value : projectMembershipIds,
              })}
            >
              <BAIAdminProjectSelect
                multiple
                label={t('credential.Projects')}
                isLabelHidden
                filter={{
                  domainId: { equals: user?.domainId ?? currentDomainId },
                  type: { equals: 'GENERAL' },
                }}
              />
            </BAIFormItem>
          </Suspense>
          <BAIFormItem
            name="allowed_client_ip"
            label={t('credential.AllowedClientIP')}
            extra={t('credential.AllowedClientIPHint')}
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
                  return Promise.resolve();
                },
              },
            ]}
          >
            <AllowedClientIpInput
              label={t('credential.AllowedClientIP')}
              placeholder={t('credential.AllowedClientIPPlaceholder')}
            />
          </BAIFormItem>

          {!bulkCreate && (
            <>
              <BAIFormItem
                name="container_uid"
                label={t('credential.ContainerUID')}
                tooltip={t('credential.ContainerUIDTooltip')}
                rules={[
                  {
                    type: 'number',
                    min: 1,
                    message: t(
                      'credential.validation.PleaseEnterPositiveInteger',
                    ),
                  },
                ]}
              >
                <BAINumberInput
                  width="100%"
                  aria-label={t('credential.ContainerUID')}
                  max={SIGNED_32BIT_MAX_INT}
                  min={1}
                />
              </BAIFormItem>
              <BAIFormItem
                name="container_main_gid"
                label={t('credential.ContainerGID')}
                tooltip={t('credential.ContainerGIDTooltip')}
                rules={[
                  {
                    type: 'number',
                    min: 1,
                    message: t(
                      'credential.validation.PleaseEnterPositiveInteger',
                    ),
                  },
                ]}
              >
                <BAINumberInput
                  width="100%"
                  aria-label={t('credential.ContainerGID')}
                  max={SIGNED_32BIT_MAX_INT}
                  min={1}
                />
              </BAIFormItem>
            </>
          )}
        </Form>
        {/* The failure report of a bulk create, over the still-open form. */}
        <BulkCreateUserErrorModal
          open={!_.isEmpty(failedUsers)}
          failedUsers={failedUsers}
          createdCount={createdCount}
          onRequestClose={() => setFailedUsers([])}
        />
      </Suspense>
    </BAIModal>
  );
};

export default UserSettingModal;
