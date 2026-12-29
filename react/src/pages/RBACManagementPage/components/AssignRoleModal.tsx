/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AssignRoleModalBulkAssignMutation } from '../../../__generated__/AssignRoleModalBulkAssignMutation.graphql';
import { AssignRoleModalJoinProjectMutation } from '../../../__generated__/AssignRoleModalJoinProjectMutation.graphql';
import { App } from '../../../app-shim';
import { Form, type FormInstance } from '../../../form-engine';
import {
  assignUsersToRole,
  isAlreadyAssignedFailure,
} from '../helper/roleAssignment';
import {
  BAIAdminUserV2Select,
  BAIBulkErrorModal,
  BAIModal,
  BAIModalProps,
  BAISelect,
  useBAILogger,
  useMutationWithPromise,
  usePartialBulkFailures,
  type BAIColumnsType,
  type PartialBulkFailureRow,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import _ from 'lodash';
import React, { Suspense, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql } from 'react-relay';

interface AssignRoleModalProps extends BAIModalProps {
  roleId: string;
  /** The project of a project role; users outside it join it with the role. */
  projectId?: string;
  onRequestClose: (success: boolean) => void;
}

/** One refused assignment, as `RoleUserFailure` reports it, with the user's label. */
interface FailedAssignment {
  roleId: string;
  userId: string;
  userLabel: string;
  message: string;
}

const MAX_SKIPPED_NAMES = 3;

/** The most pairs one partial bulk link takes. */
const ROLE_USER_BULK_MAX_ITEMS = 100;

/**
 * Assigns users to a role via `partialBulkLinkRoleUser`. Users who
 * already hold the role are skipped with an info toast. On failure the modal
 * stays open with only the failed users selected (error border) and
 * `BAIBulkErrorModal` lists each of them.
 */
const AssignRoleModal: React.FC<AssignRoleModalProps> = ({
  roleId,
  projectId,
  onRequestClose,
  ...baiModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const formRef = useRef<FormInstance<{ userIds: string[] }>>(null);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isAssigning, setIsAssigning] = useState(false);
  // One row per user the server rejected on the last save; the error modal
  // is open while there are rows.
  const assignmentFailures = usePartialBulkFailures<FailedAssignment>(
    (failure) => failure.userId,
  );
  // Some assignments reached the backend, so the parent must refetch on
  // close even if the user then cancels.
  const [hasAssignedAny, setHasAssignedAny] = useState(false);
  // Labels of every user selected so far, for failure rows — the options
  // list only holds the current search results, so failed users may no
  // longer be in it when the failure arrives.
  const userLabelsRef = useRef(new Map<string, string>());

  const bulkAssignRole =
    useMutationWithPromise<AssignRoleModalBulkAssignMutation>(graphql`
      mutation AssignRoleModalBulkAssignMutation(
        $input: PartialBulkLinkRoleUserInput!
      ) {
        partialBulkLinkRoleUser(input: $input) {
          successes {
            id
            roleId
            userId
            grantedBy
            grantedAt
          }
          failed {
            roleId
            userId
            message
          }
        }
      }
    `);

  const joinProject =
    useMutationWithPromise<AssignRoleModalJoinProjectMutation>(graphql`
      mutation AssignRoleModalJoinProjectMutation(
        $id: UUID!
        $input: JoinProjectUsersInput!
      ) {
        joinProjectUsers(id: $id, input: $input) {
          changedUserIds
        }
      }
    `);

  const userLabelOf = (userId: string) =>
    userLabelsRef.current.get(userId) ?? userId;

  const notifySkipped = (userIds: string[]) => {
    const labels = userIds.map(userLabelOf);
    const shown = labels.slice(0, MAX_SKIPPED_NAMES).join(', ');
    const rest = labels.length - MAX_SKIPPED_NAMES;
    message.info(
      t('rbac.UsersAlreadyAssignedSkipped', {
        count: labels.length,
        names: rest > 0 ? `${shown} +${rest}` : shown,
      }),
    );
  };

  // Keep only the failed users selected so the next Assign retries them.
  const markFailures = (failures: ReadonlyArray<FailedAssignment>) => {
    const failedIds = failures.map((failure) => failure.userId);
    setSelectedUserIds(failedIds);
    formRef.current?.setFieldsValue({ userIds: failedIds });
    // Empty-string error: error status (red border) without printing a
    // message under the select — details live in the error modal. Changing
    // the selection revalidates the `required` rule and clears it.
    formRef.current?.setFields([{ name: 'userIds', errors: [''] }]);
    message.error(t('rbac.UserAssignmentsPartialFailureDescription'));
    assignmentFailures.report(failures);
  };

  const handleAssign = async () => {
    setIsAssigning(true);
    try {
      const toFailure = (
        userId: string,
        message: string,
      ): FailedAssignment => ({
        roleId,
        userId,
        userLabel: userLabelOf(userId),
        message,
      });
      // One request per chunk; a rejected chunk fails every user in it.
      const link = async (userIds: ReadonlyArray<string>) => {
        const results = await Promise.all(
          _.chunk(userIds, ROLE_USER_BULK_MAX_ITEMS).map((chunk) =>
            bulkAssignRole({
              input: { items: chunk.map((userId) => ({ roleId, userId })) },
            }).then(
              ({ partialBulkLinkRoleUser: { successes, failed } }) => ({
                assigned: successes.length,
                failed: failed.map((failure) =>
                  toFailure(failure.userId, failure.message),
                ),
              }),
              (error) => {
                logger.error('Failed to bulk assign role', error);
                return {
                  assigned: 0,
                  failed: chunk.map((userId) =>
                    toFailure(userId, getErrorMessage(error)),
                  ),
                };
              },
            ),
          ),
        );
        return {
          assigned: _.sumBy(results, 'assigned'),
          failed: results.flatMap((result) => result.failed),
        };
      };
      // A user the project does not hold joins it with the role. A user the
      // join leaves out is of another domain.
      const join = async (refused: ReadonlyArray<FailedAssignment>) => {
        const results = await Promise.all(
          _.chunk(refused, ROLE_USER_BULK_MAX_ITEMS).map((chunk) =>
            joinProject({
              id: projectId as string,
              input: { userIds: chunk.map((item) => item.userId), roleId },
            }).then(
              ({ joinProjectUsers: { changedUserIds } }) => ({
                assigned: changedUserIds.length,
                failed: chunk
                  .filter((item) => !changedUserIds.includes(item.userId))
                  .map((item) =>
                    toFailure(item.userId, t('rbac.UserNotInProjectDomain')),
                  ),
              }),
              (error) => {
                logger.error('Failed to join project users', error);
                return {
                  assigned: 0,
                  failed: chunk.map((item) =>
                    toFailure(item.userId, getErrorMessage(error)),
                  ),
                };
              },
            ),
          ),
        );
        return {
          assigned: _.sumBy(results, 'assigned'),
          failed: results.flatMap((result) => result.failed),
        };
      };
      const result = await assignUsersToRole({
        userIds: selectedUserIds,
        link,
        join: projectId ? join : undefined,
      });
      const [skipped, failed] = _.partition(
        result.failed,
        isAlreadyAssignedFailure,
      );
      const hasAssigned = result.assigned > 0;
      if (!_.isEmpty(skipped)) {
        notifySkipped(skipped.map((failure) => failure.userId));
      }
      if (_.isEmpty(failed)) {
        // Only a save where every user was skipped changed nothing.
        const changedNothing = !hasAssigned && !_.isEmpty(skipped);
        if (!changedNothing) {
          message.success(t('rbac.UsersAssigned'));
        }
        onRequestClose(!changedNothing || hasAssignedAny);
        return;
      }
      if (hasAssigned) {
        setHasAssignedAny(true);
      }
      failed.forEach((failure) =>
        logger.error('Failed to assign user', failure.message),
      );
      markFailures(failed);
    } finally {
      setIsAssigning(false);
    }
  };

  const failureColumns: BAIColumnsType<
    PartialBulkFailureRow<FailedAssignment>
  > = [
    {
      key: 'user',
      title: t('credential.UserID'),
      dataIndex: 'userLabel',
    },
    {
      key: 'message',
      title: t('rbac.ErrorMessage'),
      dataIndex: 'message',
    },
  ];

  return (
    <BAIModal
      title={t('rbac.AssignUser')}
      okText={t('rbac.Assign')}
      maskClosable={false}
      confirmLoading={isAssigning}
      onOk={() => {
        return formRef.current
          ?.validateFields()
          .then(() => handleAssign())
          .catch((e) => {
            logger.debug(e);
          });
      }}
      onCancel={() => onRequestClose(hasAssignedAny)}
      {...baiModalProps}
    >
      <Form ref={formRef} layout="vertical">
        <Suspense
          fallback={
            <Form.Item label={t('credential.Users')}>
              <BAISelect mode="multiple" disabled loading />
            </Form.Item>
          }
        >
          <Form.Item
            name="userIds"
            label={t('credential.Users')}
            rules={[{ required: true, message: t('rbac.PleaseSelectUsers') }]}
          >
            <BAIAdminUserV2Select
              multiple
              valuePropName="id"
              label={t('credential.Users')}
              isLabelHidden
              placeholder={t('rbac.SelectUsers')}
              onChange={(value, option) => {
                _.castArray(option ?? []).forEach((o) => {
                  userLabelsRef.current.set(
                    String(o.value),
                    String(o.label ?? o.value),
                  );
                });
                setSelectedUserIds(_.castArray(value ?? []));
              }}
            />
          </Form.Item>
        </Suspense>
      </Form>
      {/* Per-user errors of a failed assignment (FR-3357). The assign modal
          (and the failed selection) stays open behind it. */}
      <BAIBulkErrorModal<PartialBulkFailureRow<FailedAssignment>>
        alertDescription={t('rbac.UserAssignmentsPartialFailureDescription')}
        columns={failureColumns}
        {...assignmentFailures.bulkErrorModalProps}
      />
    </BAIModal>
  );
};

export default AssignRoleModal;
