import { BAIProjectBulkEditModalFragment$key } from '../../__generated__/BAIProjectBulkEditModalFragment.graphql';
import { BAIProjectBulkEditModalProjectMutation } from '../../__generated__/BAIProjectBulkEditModalProjectMutation.graphql';
import { App } from '../../app-shim';
import { Form } from '../../form-engine';
import {
  useBAILogger,
  useErrorMessageResolver,
  useMutationWithPromise,
} from '../../hooks';
import { useBAIi18n } from '../../hooks/useBAIi18n';
import BAIFlex from '../BAIFlex';
import BAIListAlert from '../BAIListAlert';
import BAIModal, { BAIModalProps } from '../BAIModal';
import BAISelect from '../BAISelect';
import BAIProjectResourcePolicySelect from './BAIProjectResourcePolicySelect';
import * as _ from 'lodash-es';
import { Suspense, useRef } from 'react';
import { graphql, useFragment } from 'react-relay';

export interface BAIProjectBulkEditModalProps extends BAIModalProps {
  selectedProjectsFrgmt: BAIProjectBulkEditModalFragment$key;
  /** Called after `onCancel` when some projects were saved, with their `id`s. */
  onCancelAfterPartialSave?: (savedProjectIds: Array<string>) => void;
}

const BAIProjectBulkEditModal = ({
  selectedProjectsFrgmt,
  onCancelAfterPartialSave,
  ...tableProps
}: BAIProjectBulkEditModalProps) => {
  const { t } = useBAIi18n();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const { getErrorMessage } = useErrorMessageResolver();
  const [form] = Form.useForm();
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
    selectedProjectsFrgmt,
  );

  return (
    <BAIModal
      {...tableProps}
      title={t('comp:BAIProjectBulkEditModal.UpdateMultipleProjects')}
      okText={t('general.button.Save')}
      onCancel={(e) => {
        const savedProjectIds = [...savedProjectIdsRef.current];
        savedProjectIdsRef.current.clear();
        tableProps.onCancel?.(e);
        if (savedProjectIds.length > 0) {
          onCancelAfterPartialSave?.(savedProjectIds);
        }
      }}
      onOk={(e) =>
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
                failures.map(({ reason }) => getErrorMessage(reason)),
              ).forEach((reason) => message.error(reason));
              return;
            }
            savedProjectIdsRef.current.clear();
            tableProps.onOk?.(e);
          })
          .catch((error) => {
            logger.warn('Bulk project update was not submitted', error);
          })
      }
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
