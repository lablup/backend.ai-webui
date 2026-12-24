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
import { Suspense, useState } from 'react';
import { graphql, useFragment } from 'react-relay';

export interface BAIProjectBulkEditModalProps extends BAIModalProps {
  selectedProjectFragments: BAIProjectBulkEditModalFragment$key;
  /** Some projects were saved and others were not; the modal stays open. */
  onPartialSave?: () => void;
}

const BAIProjectBulkEditModal = ({
  selectedProjectFragments,
  onPartialSave,
  ...tableProps
}: BAIProjectBulkEditModalProps) => {
  const { t } = useBAIi18n();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const [form] = Form.useForm();
  const [isSaving, setIsSaving] = useState(false);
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
      onOk={(e) => {
        setIsSaving(true);
        form
          .validateFields()
          .then(async (values) => {
            const results = await Promise.allSettled(
              _.map(
                _.compact(_.map(selectedProjects, (project) => project.row_id)),
                async (id) => {
                  const { modify_group } = await mutateProjectWithPromise({
                    gid: id,
                    props: {
                      resource_policy: values.resource_policy,
                    },
                  });
                  if (!modify_group?.ok) {
                    throw new Error(modify_group?.msg ?? '');
                  }
                },
              ),
            );
            const failures = results.filter(
              (result) => result.status === 'rejected',
            );
            if (failures.length > 0) {
              _.uniq(
                failures.map(({ reason }) => getErrorMessage(reason)),
              ).forEach((reason) => message.error(reason));
              if (failures.length < results.length) onPartialSave?.();
              return;
            }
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
                <BAISelect loading disabled />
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
