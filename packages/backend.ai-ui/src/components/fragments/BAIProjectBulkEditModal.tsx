import { BAIProjectBulkEditModalFragment$key } from '../../__generated__/BAIProjectBulkEditModalFragment.graphql';
import { BAIProjectBulkEditModalProjectMutation } from '../../__generated__/BAIProjectBulkEditModalProjectMutation.graphql';
import { App } from '../../app-shim';
import { Form } from '../../form-engine';
import { useErrorMessageResolver, useMutationWithPromise } from '../../hooks';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAIFlex from '../BAIFlex';
import BAIListAlert from '../BAIListAlert';
import BAIModal, { BAIModalProps } from '../BAIModal';
import BAISelect from '../BAISelect';
import BAIProjectResourcePolicySelect from './BAIProjectResourcePolicySelect';
import * as _ from 'lodash-es';
import { Suspense, useRef, useState } from 'react';
import { graphql, useFragment } from 'react-relay';

export interface BAIProjectBulkEditModalProps extends BAIModalProps {
  selectedProjectFragments: BAIProjectBulkEditModalFragment$key;
  /** Called after `onCancel` when some projects were saved, with their `id`s. */
  onCancelAfterPartialSave?: (savedProjectIds: Array<string>) => void;
}

const BAIProjectBulkEditModal = ({
  selectedProjectFragments,
  onCancelAfterPartialSave,
  ...tableProps
}: BAIProjectBulkEditModalProps) => {
  const { t } = useBAIi18n();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const [form] = Form.useForm();
  const [isSaving, setIsSaving] = useState(false);
  const savedProjectIdsRef = useRef(new Set<string>());
  const mutateProjectWithPromise =
    useMutationWithPromise<BAIProjectBulkEditModalProjectMutation>(graphql`
      mutation BAIProjectBulkEditModalProjectMutation(
        $gid: UUID!
        $props: ModifyGroupInput!
      ) {
        modify_group(gid: $gid, props: $props) {
          ok
          msg
        }
      }
    `);

  const selectedProjects = useFragment<BAIProjectBulkEditModalFragment$key>(
    graphql`
      fragment BAIProjectBulkEditModalFragment on GroupNode
      @relay(plural: true) {
        id
        name
        row_id
      }
    `,
    selectedProjectFragments,
  );

  return (
    <BAIModal
      {...tableProps}
      confirmLoading={isSaving}
      title={t('comp:BAIProjectBulkEditModal.UpdateMultipleProjects')}
      okText={t('general.button.Save')}
      // Closing during a save would lose track of the projects saved after it.
      cancelButtonProps={{ disabled: isSaving }}
      closable={!isSaving}
      maskClosable={!isSaving}
      keyboard={!isSaving}
      onCancel={(e) => {
        const savedProjectIds = [...savedProjectIdsRef.current];
        savedProjectIdsRef.current.clear();
        tableProps.onCancel?.(e);
        if (savedProjectIds.length > 0) {
          onCancelAfterPartialSave?.(savedProjectIds);
        }
      }}
      onOk={(e) => {
        setIsSaving(true);
        form
          .validateFields()
          .then(async (values) => {
            const results = await Promise.allSettled(
              _.map(
                _.filter(selectedProjects, (project) => !!project.row_id),
                async ({ id, row_id }) => {
                  const { modify_group } = await mutateProjectWithPromise({
                    gid: row_id ?? '',
                    props: {
                      resource_policy: values.resource_policy,
                    },
                  });
                  if (!modify_group?.ok) {
                    throw new Error(modify_group?.msg ?? '');
                  }
                  savedProjectIdsRef.current.add(id);
                },
              ),
            );
            const failures = results.filter(
              (result) => result.status === 'rejected',
            );
            if (failures.length > 0) {
              _.uniq(
                // GraphQL errors arrive as an array.
                failures.flatMap(({ reason }) =>
                  _.castArray(reason).map((error) => getErrorMessage(error)),
                ),
              ).forEach((reason) => message.error(reason));
              return;
            }
            savedProjectIdsRef.current.clear();
            tableProps.onOk?.(e);
          })
          .finally(() => setIsSaving(false));
      }}
    >
      <BAIFlex direction="column" align="stretch" gap="md">
        <BAIListAlert
          type="info"
          showIcon
          ghostInfoBg={false}
          title={t(
            'comp:BAIProjectBulkEditModal.FollowingProjectsWillBeUpdated',
          )}
          items={_.map(selectedProjects, (project) => ({
            key: project.row_id,
            content: project.name,
          }))}
        />
        <Form form={form}>
          <Suspense
            fallback={
              <Form.Item
                label={t('comp:BAIProjectBulkEditModal.ProjectResourcePolicy')}
              >
                <BAISelect loading />
              </Form.Item>
            }
          >
            <Form.Item
              label={t('comp:BAIProjectBulkEditModal.ProjectResourcePolicy')}
              name="resource_policy"
            >
              <BAIProjectResourcePolicySelect />
            </Form.Item>
          </Suspense>
        </Form>
      </BAIFlex>
    </BAIModal>
  );
};

export default BAIProjectBulkEditModal;
