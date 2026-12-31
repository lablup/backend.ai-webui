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
  useEntitySharePermissionLabels,
  useErrorMessageResolver,
  useMutationWithPromise,
} from 'backend.ai-ui';
import { compact } from 'lodash-es';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql } from 'react-relay';

/** UPDATE is what opens the app; no access is sent as an empty list, which is every permission. */
const ACCESS_PERMISSIONS = {
  update: ['READ', 'UPDATE'],
  read: ['READ'],
} satisfies Record<string, Array<PermissionBit>>;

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
            ) : (
              <BAIFormItem
                name="user"
                label={t('general.E-Mail')}
                // The field holds the option, which carries the user's ID.
                getValueFromEvent={(_value, option) => option}
                getValueProps={(option?: BAIScopedUserSelectOption) => ({
                  value: option?.value ?? null,
                })}
                rules={[
                  { required: true, message: t('data.InvalidEmail') },
                  {
                    validator: (_rule, option?: BAIScopedUserSelectOption) =>
                      option?.value.toLowerCase() ===
                      currentUser.email?.toLowerCase()
                        ? Promise.reject(
                            new Error(t('appAddress.CannotShareWithSelf')),
                          )
                        : Promise.resolve(),
                  },
                ]}
              >
                <BAIScopedUserSelect
                  scope={{
                    projectIds: accessibleProjects.map(({ id }) => id),
                  }}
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
