/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type {
  AppAddressShareFormMutation,
  PermissionBit,
} from '../../../__generated__/AppAddressShareFormMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, type FormInstance } from '../../../form-engine';
import { useCurrentUserInfo } from '../../../hooks/backendai';
import { useAccessibleProjects } from '../../../hooks/useAccessibleProjects';
import {
  BAIAlert,
  BAIButton,
  BAIFlex,
  BAIScopedUserSelect,
  type BAIScopedUserSelectOption,
  BAISegmentedControl,
  BAISegmentedControlItem,
  BAISelect,
  BAITextInput,
  useEntitySharePermissionLabels,
  useErrorMessageResolver,
  useMutationWithPromise,
} from 'backend.ai-ui';
import { compact, uniq } from 'lodash-es';
import { useRef, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import { graphql } from 'react-relay';

/** UPDATE is what opens the app; no access is sent as an empty list, which is every permission. */
const ACCESS_PERMISSIONS = {
  update: ['READ', 'UPDATE'],
  read: ['READ'],
} satisfies Record<string, Array<PermissionBit>>;

/** The server takes 1 to 100 projects in `UserScope.projectIds`. */
const MAX_SCOPE_PROJECTS = 100;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormValues {
  kind: 'user' | 'project';
  user?: BAIScopedUserSelectOption;
  projectId?: string;
  access: keyof typeof ACCESS_PERMISSIONS;
}

interface AppAddressShareFormProps {
  ingressId: string;
  /** The app's own project, which cannot be a recipient. */
  projectId?: string;
  onShared: () => void;
}

const AppAddressShareForm: React.FC<AppAddressShareFormProps> = ({
  ingressId,
  projectId,
  onShared,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { bitLabel } = useEntitySharePermissionLabels();
  const [currentUser] = useCurrentUserInfo();
  const { accessibleProjects } = useAccessibleProjects();
  const formRef = useRef<FormInstance<FormValues>>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const createShare = useMutationWithPromise<AppAddressShareFormMutation>(
    graphql`
      mutation AppAddressShareFormMutation($input: CreateEntityShareInput!) {
        createEntityShare(input: $input) {
          id
          status
          permissions
          createdAt
          updatedAt
        }
      }
    `,
  );

  const invite = async () => {
    const values = await formRef.current?.validateFields().catch(() => null);
    if (!values) return;
    const { kind, user, access } = values;
    const recipient =
      kind === 'project'
        ? { projectId: values.projectId }
        : user?.userId
          ? { userId: user.userId }
          : { email: user?.value };
    setFailure(null);
    try {
      const { createEntityShare } = await createShare({
        input: {
          targetEntityType: 'ingress',
          targetEntityId: ingressId,
          recipient,
          permissions: ACCESS_PERMISSIONS[access],
        },
      });
      // The server restates a standing share instead of adding one.
      message.success(
        createEntityShare.createdAt === createEntityShare.updatedAt
          ? t('data.invitation.Invited')
          : t('appAddress.SharePermissionChanged', {
              permissions: ACCESS_PERMISSIONS[access].map(bitLabel).join(', '),
            }),
      );
      formRef.current?.resetFields(['user', 'projectId']);
      onShared();
    } catch (error) {
      setFailure(getErrorMessage(error));
    }
  };

  const scopeProjectIds = uniq(
    compact([projectId, ...accessibleProjects.map(({ id }) => id)]),
  ).slice(0, MAX_SCOPE_PROJECTS);
  // The field holds the picked or typed option, which carries the user's ID.
  const userRules = [
    { required: true, message: t('data.InvalidEmail') },
    {
      validator: (_rule: unknown, option?: BAIScopedUserSelectOption) => {
        if (!option) return Promise.resolve();
        if (!EMAIL_PATTERN.test(option.value))
          return Promise.reject(new Error(t('data.InvalidEmail')));
        return option.value.toLowerCase() === currentUser.email?.toLowerCase()
          ? Promise.reject(new Error(t('appAddress.CannotShareWithSelf')))
          : Promise.resolve();
      },
    },
  ];
  // Without a search of the users, the address is typed.
  const emailField = (extra?: string) => (
    <BAIFormItem
      name="user"
      label={t('general.E-Mail')}
      extra={extra}
      getValueFromEvent={(typed: string) =>
        typed ? { value: typed.trim(), label: typed.trim() } : undefined
      }
      getValueProps={(option?: BAIScopedUserSelectOption) => ({
        value: option?.value ?? '',
      })}
      rules={userRules}
    >
      <BAITextInput aria-label={t('general.E-Mail')} />
    </BAIFormItem>
  );

  return (
    <BAIFlex direction="column" align="stretch" gap="sm">
      {failure ? <BAIAlert type="error" showIcon title={failure} /> : null}
      <Form
        ref={formRef}
        layout="vertical"
        initialValues={{ kind: 'user', access: 'update' }}
        preserve={false}
      >
        <BAIFormItem name="kind">
          <BAISegmentedControl aria-label={t('data.folders.RecipientKind')}>
            <BAISegmentedControlItem
              value="user"
              label={t('data.folders.ShareWithUser')}
            />
            <BAISegmentedControlItem
              value="project"
              label={t('data.folders.ShareWithProject')}
            />
          </BAISegmentedControl>
        </BAIFormItem>
        <Form.Item noStyle dependencies={['kind']}>
          {({ getFieldValue }) =>
            getFieldValue('kind') === 'project' ? (
              <BAIFormItem
                name="projectId"
                label={t('general.Project')}
                extra={t('appAddress.ShareProjectNotice')}
                rules={[
                  {
                    required: true,
                    message: t('data.folders.SelectProjectToShare'),
                  },
                ]}
              >
                <BAISelect
                  showSearch={false}
                  aria-label={t('general.Project')}
                  placeholder={t('data.folders.SelectProjectToShare')}
                  options={compact(
                    accessibleProjects.map((project) =>
                      project.type === 'GENERAL' && project.id !== projectId
                        ? { value: project.id, label: project.name }
                        : null,
                    ),
                  )}
                />
              </BAIFormItem>
            ) : scopeProjectIds.length === 0 ? (
              emailField()
            ) : (
              // A failed search leaves the rest of the dialog, and typing.
              <ErrorBoundary
                fallbackRender={() =>
                  emailField(t('appAddress.UserSearchFailed'))
                }
              >
                <BAIFormItem
                  name="user"
                  label={t('general.E-Mail')}
                  getValueFromEvent={(_value, option) => option}
                  getValueProps={(option?: BAIScopedUserSelectOption) => ({
                    value: option?.value ?? null,
                  })}
                  rules={userRules}
                >
                  <BAIScopedUserSelect
                    scope={{ projectIds: scopeProjectIds }}
                    allowCustomSelect
                    allowClear
                    filter={
                      currentUser.email
                        ? { email: { notEquals: currentUser.email } }
                        : undefined
                    }
                    label={t('general.E-Mail')}
                    isLabelHidden
                    placeholder={t('data.folders.SearchUser')}
                  />
                </BAIFormItem>
              </ErrorBoundary>
            )
          }
        </Form.Item>
        <BAIFormItem
          name="access"
          label={t('data.folders.SharePermission')}
          extra={t('appAddress.ShareAccessHelp')}
          required
        >
          <BAISelect
            showSearch={false}
            aria-label={t('data.folders.SharePermission')}
            options={Object.entries(ACCESS_PERMISSIONS).map(
              ([value, permissions]) => ({
                value,
                label: permissions.map(bitLabel).join(', '),
              }),
            )}
          />
        </BAIFormItem>
      </Form>
      <BAIFlex>
        <BAIButton type="primary" action={invite}>
          {t('data.folders.Invite')}
        </BAIButton>
      </BAIFlex>
    </BAIFlex>
  );
};

export default AppAddressShareForm;
