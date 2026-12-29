/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { AgentSettingModalFragment$key } from '../__generated__/AgentSettingModalFragment.graphql';
import { AgentSettingModalMutation } from '../__generated__/AgentSettingModalMutation.graphql';
import { App } from '../app-shim';
import { Form, type FormInstance } from '../form-engine';
import BAIFormItem from './BAIFormItem';
import {
  BAIModal,
  BAIModalProps,
  BAISwitch,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

interface AgentSettingFormValues {
  schedulable: boolean;
}

interface AgentSettingModalProps extends BAIModalProps {
  agentFrgmt?: AgentSettingModalFragment$key | null;
  onRequestClose: (success?: boolean) => void;
}

const AgentSettingModal: React.FC<AgentSettingModalProps> = ({
  agentFrgmt = null,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();

  const formRef = useRef<FormInstance<AgentSettingFormValues> | null>(null);

  const agent = useFragment(
    graphql`
      fragment AgentSettingModalFragment on Agent {
        entityId
        schedulable
      }
    `,
    agentFrgmt,
  );

  const [commitUpdateAgent, isInFlightCommitUpdateAgent] =
    useMutation<AgentSettingModalMutation>(graphql`
      mutation AgentSettingModalMutation(
        $id: UUID!
        $input: UpdateAgentInput!
      ) {
        updateAgent(id: $id, input: $input) {
          id
          schedulable
        }
      }
    `);

  return (
    <BAIModal
      {...modalProps}
      title={t('agent.AgentSetting')}
      onCancel={() => onRequestClose()}
      width={400}
      confirmLoading={isInFlightCommitUpdateAgent}
      onOk={() => {
        formRef.current
          ?.validateFields()
          .then((values) => {
            if (values.schedulable === agent?.schedulable) {
              onRequestClose();
              return;
            }
            commitUpdateAgent({
              variables: {
                id: agent?.entityId ?? '',
                input: { schedulable: values.schedulable },
              },
              onCompleted(_res, errors) {
                if (errors) {
                  message.error(errors[0]?.message);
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
        initialValues={{ schedulable: agent?.schedulable }}
      >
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
