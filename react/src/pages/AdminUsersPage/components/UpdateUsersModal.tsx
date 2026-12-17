/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { UpdateUsersModalBulkUpdateMutation } from '../../../__generated__/UpdateUsersModalBulkUpdateMutation.graphql';
import { UpdateUsersModalFragment$key } from '../../../__generated__/UpdateUsersModalFragment.graphql';
import { UpdateUsersModalJoinProjectMutation } from '../../../__generated__/UpdateUsersModalJoinProjectMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import UserResourcePolicySelect from '../../../components/UserResourcePolicySelect';
import { Form, FormInstance } from '../../../form-engine';
import { useCurrentDomain } from '../../../hooks';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIAdminProjectSelect,
  BAIFlex,
  BAIListAlert,
  BAIModal,
  BAIModalProps,
  BAISelect,
  useBAILogger,
  useMutationWithPromise,
  BAINumberInput,
  SIGNED_32BIT_MAX_INT,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Suspense, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

interface UpdateUsersFormValues {
  project_ids?: string[];
  status?: 'active' | 'inactive';
  resource_policy_id?: string;
  container_uid?: number;
  container_main_gid?: number;
}

export interface UpdateUsersModalProps extends Omit<BAIModalProps, 'title'> {
  usersFrgmt: UpdateUsersModalFragment$key;
}

const UpdateUsersModal = ({
  usersFrgmt,
  ...modalProps
}: UpdateUsersModalProps) => {
  'use memo';
  const { t } = useTranslation();
  const { id: currentDomainId } = useCurrentDomain();
  const { token } = useTheme();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const formRef = useRef<FormInstance<UpdateUsersFormValues>>(null);
  const [isPending, setIsPending] = useState(false);
  const users = useFragment(
    graphql`
      fragment UpdateUsersModalFragment on User @relay(plural: true) {
        id
        entityId
        email
      }
    `,
    usersFrgmt,
  );
  const [commitBulkUpdate, isInFlightBulkUpdate] =
    useMutation<UpdateUsersModalBulkUpdateMutation>(graphql`
      mutation UpdateUsersModalBulkUpdateMutation(
        $input: PartialBulkUpdateUserInput!
      ) {
        partialBulkUpdateUser(input: $input) {
          successes {
            id
            isActive
            resourcePolicyId
            container {
              uid
              mainGid
            }
            updatedAt
          }
          failed {
            id
            message
          }
        }
      }
    `);
  const commitJoinProject =
    useMutationWithPromise<UpdateUsersModalJoinProjectMutation>(graphql`
      mutation UpdateUsersModalJoinProjectMutation(
        $projectId: UUID!
        $input: JoinProjectUsersInput!
      ) {
        joinProjectUsers(id: $projectId, input: $input) {
          changedUserIds
        }
      }
    `);

  const updateUsers = async (values: UpdateUsersFormValues) => {
    const input = _.omitBy(
      {
        isActive: values.status ? values.status === 'active' : undefined,
        resourcePolicyId: values.resource_policy_id,
        containerUid: values.container_uid,
        containerMainGid: values.container_main_gid,
      },
      _.isNil,
    );
    const userIds = users.map((user) => user.entityId);
    let updatedCount = users.length;
    const failedMessages: string[] = [];

    if (!_.isEmpty(input)) {
      const res = await new Promise<
        UpdateUsersModalBulkUpdateMutation['response']
      >((resolve, reject) => {
        commitBulkUpdate({
          variables: {
            input: {
              items: userIds.map((id) => ({ id, input })),
            },
          },
          onCompleted: (response, errors) => {
            if (errors && errors.length > 0) {
              reject(new Error(errors.map((err) => err.message).join(', ')));
              return;
            }
            resolve(response);
          },
          onError: reject,
        });
      });
      const { successes, failed } = res.partialBulkUpdateUser;
      updatedCount = successes.length;
      failedMessages.push(...failed.map((f) => f.message));
    }

    // Projects are added to the users; a user already in a project keeps it.
    if (!_.isEmpty(values.project_ids)) {
      await Promise.all(
        _.map(values.project_ids, (projectId) =>
          commitJoinProject({ projectId, input: { userIds } }),
        ),
      );
    }
    return { updatedCount, failedMessages };
  };

  return (
    <BAIModal
      title={t('credential.UpdateUsers')}
      okText={t('button.Save')}
      confirmLoading={isPending || isInFlightBulkUpdate}
      {...modalProps}
      okButtonProps={{
        ...modalProps.okButtonProps,
        disabled: users.length === 0,
      }}
      onOk={(e) => {
        formRef.current
          ?.validateFields()
          .then((values) => {
            setIsPending(true);
            updateUsers(values)
              .then(({ updatedCount, failedMessages }) => {
                if (failedMessages.length > 0) {
                  message.error(failedMessages.join(', '));
                }
                if (updatedCount > 0) {
                  message.success(
                    t('credential.UpdatedUsers', {
                      count: updatedCount,
                      total: users.length,
                    }),
                  );
                  modalProps.onOk?.(e);
                }
              })
              .catch((error) => {
                message.error(error.message);
                logger.error(error);
              })
              .finally(() => setIsPending(false));
          })
          .catch((error) => {
            logger.error('Validation failed:', error);
          });
      }}
    >
      <BAIFlex direction="column" align="stretch">
        <BAIListAlert
          type="warning"
          showIcon
          title={t('credential.UpdateUsersWarningAlertTitle')}
          items={_.map(users, (user) => ({
            key: user.id,
            content: user.email,
          }))}
          style={{ marginBottom: token('--spacing-3') }}
        />
        {/* TODO: We need to create a Form.Item component that can distinguish between keeping the default value and clearing the value. */}
        <Form ref={formRef} layout="vertical" preserve={false}>
          <Suspense
            fallback={
              <BAIFormItem label={t('credential.Projects')}>
                <BAISelect loading disabled />
              </BAIFormItem>
            }
          >
            <BAIFormItem name="project_ids" label={t('credential.Projects')}>
              <BAIAdminProjectSelect
                multiple
                label={t('credential.Projects')}
                isLabelHidden
                filter={{
                  domainId: { equals: currentDomainId },
                  type: { equals: 'GENERAL' },
                }}
              />
            </BAIFormItem>
          </Suspense>
          <BAIFormItem name="status" label={t('credential.UserStatus')}>
            <BAISelect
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
          <Suspense
            fallback={
              <BAIFormItem label={t('resourcePolicy.ResourcePolicy')}>
                <BAISelect loading disabled />
              </BAIFormItem>
            }
          >
            <BAIFormItem
              name="resource_policy_id"
              label={t('resourcePolicy.ResourcePolicy')}
            >
              <UserResourcePolicySelect allowClear />
            </BAIFormItem>
          </Suspense>
          <BAIFormItem
            name="container_uid"
            label={t('credential.ContainerUID')}
            tooltip={t('credential.ContainerUIDTooltip')}
            rules={[
              {
                type: 'number',
                min: 1,
                message: t('credential.validation.PleaseEnterPositiveInteger'),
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
                message: t('credential.validation.PleaseEnterPositiveInteger'),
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
        </Form>
      </BAIFlex>
    </BAIModal>
  );
};

export default UpdateUsersModal;
