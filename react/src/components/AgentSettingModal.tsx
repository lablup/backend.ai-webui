/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  AgentSettingModalFragment$data,
  AgentSettingModalFragment$key,
} from '../__generated__/AgentSettingModalFragment.graphql';
import { AgentSettingModalMutation } from '../__generated__/AgentSettingModalMutation.graphql';
import { AgentSettingModalQuery } from '../__generated__/AgentSettingModalQuery.graphql';
import { App } from '../app-shim';
import { Form, type FormInstance } from '../form-engine';
import { useSuspendedBackendaiClient } from '../hooks';
import BAIFormItem from './BAIFormItem';
import { AstryxFormSwitch } from './astryxFormControls';
import {
  BAIAdminResourceGroupSelect,
  BAIModal,
  BAIModalProps,
  BAIUnmountAfterClose,
  toLocalId,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
} from 'react-relay';

interface AgentSettingModalProps extends BAIModalProps {
  agentNodeFrgmt?: AgentSettingModalFragment$key | null;
  onRequestClose: (success?: boolean) => void;
}

const AgentSettingModal: React.FC<AgentSettingModalProps> = ({
  agentNodeFrgmt = null,
  onRequestClose,
  ...modalProps
}) => {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const baiClient = useSuspendedBackendaiClient();

  const formRef = useRef<FormInstance<AgentSettingModalFragment$data> | null>(
    null,
  );

  const queryRef = useLazyLoadQuery<AgentSettingModalQuery>(
    graphql`
      query AgentSettingModalQuery {
        ...BAIAdminResourceGroupSelect_resourceGroupsFragment
      }
    `,
    {},
    {
      fetchPolicy: baiClient?.supports('admin-resource-group-select')
        ? 'network-only'
        : 'store-only',
    },
  );

  const agent = useFragment(
    graphql`
      fragment AgentSettingModalFragment on AgentNode {
        id
        scaling_group
        schedulable
      }
    `,
    agentNodeFrgmt,
  );

  const [commitModifyAgentSetting, isInFlightCommitModifyAgentSetting] =
    useMutation<AgentSettingModalMutation>(graphql`
      mutation AgentSettingModalMutation(
        $id: String!
        $props: ModifyAgentInput!
      ) {
        modify_agent(id: $id, props: $props) {
          ok
          msg
        }
      }
    `);

  // The component stays mounted to keep its resource group query; only the form resets.
  return (
    <BAIUnmountAfterClose>
      <BAIModal
        {...modalProps}
        title={t('agent.AgentSetting')}
        onCancel={() => onRequestClose()}
        width={400}
        confirmLoading={isInFlightCommitModifyAgentSetting}
        onOk={() => {
          formRef.current
            ?.validateFields()
            .then((values) => {
              commitModifyAgentSetting({
                variables: {
                  id: toLocalId(agent?.id ?? ''),
                  props: {
                    schedulable: values.schedulable,
                    ...(baiClient?.supports('admin-resource-group-select') && {
                      scaling_group: values.scaling_group,
                    }),
                  },
                },
                updater: (store, data) => {
                  if (!data?.modify_agent?.ok) return;
                  const agentRecord = store.get(agent?.id || '');
                  if (agentRecord) {
                    agentRecord.setValue(values.schedulable, 'schedulable');
                    if (baiClient?.supports('admin-resource-group-select')) {
                      agentRecord.setValue(
                        values.scaling_group,
                        'scaling_group',
                      );
                    }
                  }
                },
                onCompleted(res, errors) {
                  if (!res?.modify_agent?.ok || errors?.length) {
                    message.error(
                      errors?.[0]?.message ||
                        res?.modify_agent?.msg ||
                        t('general.ErrorOccurred'),
                    );
                    return;
                  }
                  message.success(t('agent.AgentSettingUpdated'));
                  onRequestClose(true);
                },
                onError(err) {
                  message.error(getErrorMessage(err));
                },
              });
            })
            .catch(() => {});
        }}
      >
        <Form
          layout="vertical"
          ref={formRef}
          preserve={false}
          initialValues={{ ...agent }}
        >
          {baiClient?.supports('admin-resource-group-select') && (
            <BAIFormItem
              name="scaling_group"
              label={t('agent.ResourceGroup')}
              required={true}
            >
              <BAIAdminResourceGroupSelect
                label={t('agent.ResourceGroup')}
                isLabelHidden
                queryRef={queryRef}
              />
            </BAIFormItem>
          )}
          <BAIFormItem
            name="schedulable"
            label={t('agent.Schedulable')}
            valuePropName="checked"
            required={true}
          >
            <AstryxFormSwitch label={t('agent.Schedulable')} />
          </BAIFormItem>
        </Form>
      </BAIModal>
    </BAIUnmountAfterClose>
  );
};

export default AgentSettingModal;
