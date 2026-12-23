/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ProjectMemberAddModalMutation } from '../../../__generated__/ProjectMemberAddModalMutation.graphql';
import { App } from '../../../app-shim';
import { Form, FormInstance } from '../../../form-engine';
import { reasonMessage } from '../../../helper/mutationError';
import {
  BAIModal,
  BAIModalProps,
  BAIScopedUserSelect,
  BAISelect,
  useBAILogger,
  useMutationWithPromise,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Suspense, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql } from 'react-relay';

// The server takes at most this many users in one join.
const MAX_USERS_PER_JOIN = 100;

interface ProjectMemberAddModalProps extends Omit<
  BAIModalProps,
  'children' | 'title' | 'onOk'
> {
  /** Local UUID of the project. */
  projectId: string;
  /** Only users of the project's domain can join it. */
  domainId: string;
  onAdded: () => void;
}

const ProjectMemberAddModal = ({
  projectId,
  domainId,
  onAdded,
  ...modalProps
}: ProjectMemberAddModalProps) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const formRef = useRef<FormInstance<{ userIds: Array<string> }>>(null);

  const commitJoin = useMutationWithPromise<ProjectMemberAddModalMutation>(
    graphql`
      mutation ProjectMemberAddModalMutation(
        $id: UUID!
        $input: JoinProjectUsersInput!
      ) {
        joinProjectUsers(id: $id, input: $input) {
          changedUserIds
        }
      }
    `,
  );

  const handleAdd = async () => {
    const values = await formRef.current?.validateFields().catch((error) => {
      // Validation errors are rendered inline on the Form.Item.
      logger.debug(error);
      return undefined;
    });
    if (!values) {
      return;
    }
    try {
      const { joinProjectUsers } = await commitJoin({
        id: projectId,
        input: { userIds: values.userIds },
      });
      const unchanged = _.difference(
        values.userIds,
        joinProjectUsers.changedUserIds,
      ).length;
      if (unchanged < values.userIds.length) {
        message.success(t('project.MembersAdded'));
      }
      if (unchanged > 0) {
        message.warning(t('project.MembersNotChanged', { count: unchanged }));
      }
      onAdded();
    } catch (error) {
      logger.error(error);
      message.error(reasonMessage(error));
    }
  };

  return (
    <BAIModal
      {...modalProps}
      title={t('project.AddMembers')}
      okText={t('general.Add')}
      onOk={handleAdd}
    >
      <Form ref={formRef} layout="vertical">
        <Suspense fallback={<BAISelect mode="multiple" loading />}>
          <Form.Item
            name="userIds"
            label={t('rbac.SelectUsers')}
            rules={[
              { required: true, message: t('rbac.PleaseSelectUsers') },
              {
                // A `type: 'array'` rule always fails in this form engine.
                validator: async (_rule, value?: Array<string>) => {
                  if (_.size(value) > MAX_USERS_PER_JOIN) {
                    throw new Error(
                      t('project.CanAddUpToUsers', { max: MAX_USERS_PER_JOIN }),
                    );
                  }
                },
              },
            ]}
          >
            <BAIScopedUserSelect
              scope={{ domainIds: [domainId] }}
              filter={{
                projects: { none: { entityId: { equals: projectId } } },
              }}
              multiple
              valuePropName="id"
              label={t('rbac.SelectUsers')}
              isLabelHidden
              placeholder={t('rbac.SelectUsers')}
            />
          </Form.Item>
        </Suspense>
      </Form>
    </BAIModal>
  );
};

export default ProjectMemberAddModal;
