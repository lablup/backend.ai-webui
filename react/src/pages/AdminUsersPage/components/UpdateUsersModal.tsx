/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { UpdateUsersModalBulkUpdateMutation } from '../../../__generated__/UpdateUsersModalBulkUpdateMutation.graphql';
import { UpdateUsersModalFragment$key } from '../../../__generated__/UpdateUsersModalFragment.graphql';
import { UpdateUsersModalJoinProjectMutation } from '../../../__generated__/UpdateUsersModalJoinProjectMutation.graphql';
import { UpdateUsersModalLeaveProjectMutation } from '../../../__generated__/UpdateUsersModalLeaveProjectMutation.graphql';
import { UpdateUsersModalProjectNamesQuery } from '../../../__generated__/UpdateUsersModalProjectNamesQuery.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import UserResourcePolicySelect from '../../../components/UserResourcePolicySelect';
import { Form, FormInstance } from '../../../form-engine';
import { useCurrentDomain } from '../../../hooks';
import { useIsSuperAdmin } from '../../../hooks/useIsDomainAdmin';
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
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Suspense, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchQuery,
  graphql,
  useFragment,
  useMutation,
  useRelayEnvironment,
} from 'react-relay';

interface UpdateUsersFormValues {
  project_ids?: string[];
  status?: 'active' | 'inactive' | 'before-verification';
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
  const { getErrorMessage } = useErrorMessageResolver();
  const { id: currentDomainId } = useCurrentDomain();
  // The resource policy list and the admin project search are superadmin reads.
  const isSuperAdmin = useIsSuperAdmin();
  const { token } = useTheme();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const formRef = useRef<FormInstance<UpdateUsersFormValues>>(null);
  const [isPending, setIsPending] = useState(false);
  const relayEnvironment = useRelayEnvironment();
  const users = useFragment(
    graphql`
      fragment UpdateUsersModalFragment on User @relay(plural: true) {
        id
        entityId
        email
        generalProjects: projects(
          filter: { type: { equals: GENERAL } }
          limit: 100
        ) {
          items {
            entityId
            type
          }
        }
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
  const commitLeaveProject =
    useMutationWithPromise<UpdateUsersModalLeaveProjectMutation>(graphql`
      mutation UpdateUsersModalLeaveProjectMutation(
        $projectId: UUID!
        $input: LeaveProjectUsersInput!
      ) {
        leaveProjectUsers(id: $projectId, input: $input) {
          changedUserIds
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

  // Names of the projects, for the failure message; an id stays as it is when
  // the lookup fails.
  const fetchProjectNames = async (projectIds: string[]) => {
    try {
      const res = await fetchQuery<UpdateUsersModalProjectNamesQuery>(
        relayEnvironment,
        graphql`
          query UpdateUsersModalProjectNamesQuery(
            $ids: [UUID!]!
            $isSuperAdmin: Boolean!
            $scope: ProjectScope!
          ) {
            adminProjects(filter: { entityId: { in: $ids } }, limit: 100)
              @include(if: $isSuperAdmin) {
              items {
                entityId
                name
              }
            }
            scopedProjects(
              scope: $scope
              filter: { entityId: { in: $ids } }
              limit: 100
            ) @skip(if: $isSuperAdmin) {
              items {
                entityId
                name
              }
            }
          }
        `,
        {
          ids: projectIds,
          isSuperAdmin,
          scope: { domainIds: [currentDomainId] },
        },
      ).toPromise();
      const projects = res?.adminProjects ?? res?.scopedProjects;
      return _.fromPairs(_.map(projects?.items, (p) => [p.entityId, p.name]));
    } catch (error) {
      logger.error(error);
      return {};
    }
  };

  const updateUsers = async (values: UpdateUsersFormValues) => {
    const input = _.omitBy(
      {
        isActive: values.status ? values.status === 'active' : undefined,
        emailVerified: values.status
          ? values.status !== 'before-verification'
          : undefined,
        resourcePolicyId: values.resource_policy_id,
        containerUid: values.container_uid,
        containerMainGid: values.container_main_gid,
      },
      _.isNil,
    );
    const userIds = users.map((user) => user.entityId);
    let updatedCount = 0;
    let projectChanged = false;
    const failedProjectIds: string[] = [];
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
      failedMessages.push(
        ...failed.map(
          (f) =>
            `${users.find((user) => user.entityId === f.id)?.email ?? f.id}: ${f.message}`,
        ),
      );
    }

    // The selection replaces the project membership of every user: the
    // projects of a user outside the selection are left, and the selected ones
    // are joined. The personal and model store projects follow the user and
    // stay. An empty selection leaves the membership as it is.
    const selectedProjectIds = values.project_ids ?? [];
    if (!_.isEmpty(selectedProjectIds)) {
      const leaves = new Map<string, string[]>();
      for (const user of users) {
        for (const project of user.generalProjects.items) {
          if (
            project.type === 'GENERAL' &&
            !selectedProjectIds.includes(project.entityId)
          ) {
            leaves.set(project.entityId, [
              ...(leaves.get(project.entityId) ?? []),
              user.entityId,
            ]);
          }
        }
      }
      const requests = [
        ...[...leaves].map(([projectId, leavingUserIds]) => ({
          projectId,
          send: () =>
            commitLeaveProject({
              projectId,
              input: { userIds: leavingUserIds },
            }),
        })),
        ...selectedProjectIds.map((projectId) => ({
          projectId,
          send: () => commitJoinProject({ projectId, input: { userIds } }),
        })),
      ];
      const results = await Promise.allSettled(
        requests.map((request) => request.send()),
      );
      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          projectChanged = true;
        } else {
          failedProjectIds.push(requests[index].projectId);
        }
      });
      if (failedProjectIds.length > 0) {
        const names = await fetchProjectNames(failedProjectIds);
        failedMessages.push(
          t('credential.UpdateUsersProjectsFailed', {
            projects: failedProjectIds.map((id) => names[id] ?? id).join(', '),
          }),
        );
      }
    }
    // With no user field to change, the users count as updated by the
    // project requests that went through.
    if (_.isEmpty(input)) {
      updatedCount = projectChanged ? users.length : 0;
    }
    return { updatedCount, failedMessages, projectChanged };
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
              .then(({ updatedCount, failedMessages, projectChanged }) => {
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
                }
                if (updatedCount > 0 || projectChanged) {
                  modalProps.onOk?.(e);
                }
              })
              .catch((error) => {
                message.error(getErrorMessage(error));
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
                scopeDomainId={isSuperAdmin ? undefined : currentDomainId}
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
                {
                  value: 'before-verification',
                  label: t('credential.BeforeVerification'),
                },
              ]}
            />
          </BAIFormItem>
          {isSuperAdmin && (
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
          )}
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
