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
import BAIFormItem from './BAIFormItem';
import {
  BAIAdminResourceGroupSelect,
  BAIModal,
  BAIModalProps,
  toLocalId,
  BAISwitch,
} from 'backend.ai-ui';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  PreloadedQuery,
  useFragment,
  useMutation,
  usePreloadedQuery,
} from 'react-relay';

export const AgentSettingQuery = graphql`
  query AgentSettingModalQuery {
    ...BAIAdminResourceGroupSelect_resourceGroupsFragment
  }
`;

interface AgentSettingModalProps extends BAIModalProps {
  queryRef: PreloadedQuery<AgentSettingModalQuery>;
  agentNodeFrgmt?: AgentSettingModalFragment$key | null;
  onRequestClose: (success?: boolean) => void;
}

const AgentSettingModal: React.FC<AgentSettingModalProps> = ({
  queryRef,
  agentNodeFrgmt = null,
  onRequestClose,
  ...modalProps
}) => {
  const { t } = useTranslation();
  const { message } = App.useApp();

  const formRef = useRef<FormInstance<AgentSettingModalFragment$data> | null>(
    null,
  );

  const resourceGroupsQuery = usePreloadedQuery<AgentSettingModalQuery>(
    AgentSettingQuery,
    queryRef,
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

  return (
    <BAIModal
      {...modalProps}
      // The component stays mounted to keep its resource group query; only the form resets.
      unmountOnClose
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
                  scaling_group: values.scaling_group,
                },
              },
              updater: (store) => {
                const agentRecord = store.get(agent?.id || '');
                if (agentRecord) {
                  agentRecord.setValue(values.schedulable, 'schedulable');
                  agentRecord.setValue(values.scaling_group, 'scaling_group');
                }
              },
              onCompleted(res, errors) {
                if (!res?.modify_agent?.ok || errors) {
                  message.error(res?.modify_agent?.msg);
                  onRequestClose();
                } else {
                  message.success(t('agent.AgentSettingUpdated'));
                  onRequestClose(true);
                }
              },
              onError(err) {
                message.error(err?.message);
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
        <BAIFormItem
          name="scaling_group"
          label={t('agent.ResourceGroup')}
          required={true}
        >
          <BAIAdminResourceGroupSelect
            label={t('agent.ResourceGroup')}
            isLabelHidden
            queryRef={resourceGroupsQuery}
          />
        </BAIFormItem>
        <BAIFormItem
          name="schedulable"
          label={t('agent.Schedulable')}
          valuePropName="checked"
          required={true}
        >
          <BAISwitch aria-label={t('agent.Schedulable')} />
        </BAIFormItem>
      </Form>
    </BAIModal>
  );
};

export default AgentSettingModal;
