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
}

const BAIProjectBulkEditModal = ({
  selectedProjectFragments,
  ...tableProps
}: BAIProjectBulkEditModalProps) => {
  const { t } = useBAIi18n();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const [form] = Form.useForm();
  const [isSaving, setIsSaving] = useState(false);
  const mutateProjectsWithPromise =
    useMutationWithPromise<BAIProjectBulkEditModalProjectMutation>(graphql`
      mutation BAIProjectBulkEditModalProjectMutation(
        $input: PartialBulkUpdateProjectInput!
      ) {
        partialBulkUpdateProject(input: $input) {
          successes {
            id
            resourcePolicyId
          }
          failed {
            id
            message
          }
        }
      }
    `);

  const selectedProjects = useFragment<BAIProjectBulkEditModalFragment$key>(
    graphql`
      fragment BAIProjectBulkEditModalFragment on Project @relay(plural: true) {
        entityId
        name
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
          .then((values) =>
            mutateProjectsWithPromise({
              input: {
                items: _.map(selectedProjects, (project) => ({
                  id: project.entityId,
                  input: { resourcePolicyId: values.resourcePolicyId },
                })),
              },
            }),
          )
          .then((response) => {
            const { failed } = response.partialBulkUpdateProject;
            if (!_.isEmpty(failed)) {
              message.error(_.uniq(_.map(failed, 'message')).join('\n'));
              return;
            }
            return tableProps.onOk?.(e);
          })
          .catch((error) => {
            // A validation error of the form has no message to show.
            if (error?.errorFields) return;
            message.error(getErrorMessage(error));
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
            key: project.entityId,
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
              name="resourcePolicyId"
              rules={[{ required: true }]}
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
