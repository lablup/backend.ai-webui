/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ResourceGroupDefaultSessionOptionsModalFragment$key } from '../../../__generated__/ResourceGroupDefaultSessionOptionsModalFragment.graphql';
import { ResourceGroupDefaultSessionOptionsModalSchedulingMutation } from '../../../__generated__/ResourceGroupDefaultSessionOptionsModalSchedulingMutation.graphql';
import { ResourceGroupDefaultSessionOptionsModalSessionMutation } from '../../../__generated__/ResourceGroupDefaultSessionOptionsModalSessionMutation.graphql';
import { ResourceGroupDefaultSessionOptionsModalSharingQuery } from '../../../__generated__/ResourceGroupDefaultSessionOptionsModalSharingQuery.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, FormInstance } from '../../../form-engine';
import ResourceGroupOptionsCollapsible from './ResourceGroupOptionsCollapsible';
import {
  SessionExecutionSpecFormFields,
  SessionExecutionSpecFormValue,
  toKernelExecutionSpecInput,
  toSessionExecutionSpecFormValue,
} from './ResourceGroupSessionExecutionSpecFields';
import { Grid } from '@lablup/ui-common/Grid';
import {
  BAIAlert,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAINumberInput,
  BAISelect,
  BAISwitch,
  BAITextArea,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
} from 'react-relay';

type FormValues = {
  priority: number;
  isPreemptible: boolean;
  agentSelectionPolicy: 'STRICT' | 'PREFERRED';
  handlerOptions: string;
  clusterMode?: 'SINGLE_NODE' | 'MULTI_NODE';
  sessionExecutionSpec?: SessionExecutionSpecFormValue;
};

const SCHEDULING_KEYS = [
  'priority',
  'isPreemptible',
  'agentSelectionPolicy',
  'handlerOptions',
] as const;

export type ResourceGroupDefaultSessionOptionsSection =
  'sessionExecutionSpec' | 'schedulerOptions';

interface ResourceGroupDefaultSessionOptionsModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel'
> {
  resourceGroupFrgmt: ResourceGroupDefaultSessionOptionsModalFragment$key;
  // When set, only this section starts expanded; the others stay in the form, collapsed.
  initialOpenSection?: ResourceGroupDefaultSessionOptionsSection;
  onRequestClose: (success: boolean) => void;
}

// Counts the resource groups that share the session profile.
const SessionProfileSharedAlert: React.FC<{ sessionProfileId: string }> = ({
  sessionProfileId,
}) => {
  'use memo';
  const { t } = useTranslation();
  const { adminResourceGroups } =
    useLazyLoadQuery<ResourceGroupDefaultSessionOptionsModalSharingQuery>(
      graphql`
        query ResourceGroupDefaultSessionOptionsModalSharingQuery(
          $sessionProfileId: UUID!
        ) {
          adminResourceGroups(
            filter: { sessionProfileId: { equals: $sessionProfileId } }
          ) {
            totalCount
          }
        }
      `,
      { sessionProfileId },
      { fetchPolicy: 'network-only' },
    );
  return adminResourceGroups.totalCount > 1 ? (
    <BAIAlert
      type="warning"
      showIcon
      title={t('resourceGroup.SessionProfileSharedWarning', {
        count: adminResourceGroups.totalCount,
      })}
    />
  ) : null;
};

const isJsonObject = (text: string) => {
  try {
    const parsed = JSON.parse(text);
    return _.isPlainObject(parsed);
  } catch {
    return false;
  }
};

const ResourceGroupDefaultSessionOptionsModal: React.FC<
  ResourceGroupDefaultSessionOptionsModalProps
> = ({
  resourceGroupFrgmt,
  initialOpenSection,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const isInitiallyOpen = (
    section: ResourceGroupDefaultSessionOptionsSection,
  ) => !initialOpenSection || initialOpenSection === section;
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance<FormValues>>(null);
  const [isSaving, setIsSaving] = useState(false);

  const resourceGroup = useFragment(
    graphql`
      fragment ResourceGroupDefaultSessionOptionsModalFragment on ResourceGroup {
        name
        schedulingProfile {
          entityId
          defaultPriority
          defaultIsPreemptible
          defaultAgentSelectionPolicy
          handlerOptions
          resourceGroups {
            totalCount
          }
        }
        sessionProfile {
          entityId
          clusterMode
          kernel {
            imageId
            sharedMemory
            resources {
              slotName
              quantity
            }
            startupCommand
            bootstrapScript
            batchTimeoutSeconds
          }
        }
      }
    `,
    resourceGroupFrgmt,
  );
  const schedulingProfile = resourceGroup.schedulingProfile;
  const sessionProfile = resourceGroup.sessionProfile;
  const sharingCount = schedulingProfile?.resourceGroups.totalCount ?? 0;

  const [commitScheduling] =
    useMutation<ResourceGroupDefaultSessionOptionsModalSchedulingMutation>(
      graphql`
        mutation ResourceGroupDefaultSessionOptionsModalSchedulingMutation(
          $id: UUID!
          $input: UpdateSchedulingProfileInput!
        ) {
          updateSchedulingProfile(id: $id, input: $input) {
            id
            defaultPriority
            defaultIsPreemptible
            defaultAgentSelectionPolicy
            handlerOptions
          }
        }
      `,
    );
  const [commitSession] =
    useMutation<ResourceGroupDefaultSessionOptionsModalSessionMutation>(graphql`
      mutation ResourceGroupDefaultSessionOptionsModalSessionMutation(
        $id: UUID!
        $input: UpdateSessionProfileInput!
      ) {
        updateSessionProfile(id: $id, input: $input) {
          id
          clusterMode
          kernel {
            imageId
            sharedMemory
            resources {
              slotName
              quantity
            }
            startupCommand
            bootstrapScript
            batchTimeoutSeconds
            image {
              ...BAIImageNodeSimpleTagV2Fragment
            }
          }
        }
      }
    `);

  const initialValues: FormValues = {
    priority: schedulingProfile?.defaultPriority ?? 0,
    isPreemptible: schedulingProfile?.defaultIsPreemptible ?? false,
    agentSelectionPolicy:
      schedulingProfile?.defaultAgentSelectionPolicy === 'STRICT'
        ? 'STRICT'
        : 'PREFERRED',
    handlerOptions: JSON.stringify(
      schedulingProfile?.handlerOptions ?? {},
      null,
      2,
    ),
    clusterMode:
      sessionProfile?.clusterMode === 'MULTI_NODE'
        ? 'MULTI_NODE'
        : 'SINGLE_NODE',
    sessionExecutionSpec: toSessionExecutionSpecFormValue(
      sessionProfile?.kernel,
    ),
  };

  const rejectOnErrors = (
    errors: ReadonlyArray<{ message: string }> | null,
    reject: (reason: Error) => void,
  ) => {
    if (errors && errors.length > 0) {
      reject(new Error(_.map(errors, 'message').join('\n')));
      return true;
    }
    return false;
  };

  const handleOk = () =>
    formRef.current
      ?.validateFields()
      .then(async (values) => {
        const merged = { ...initialValues, ...values };
        const isSchedulingChanged = !_.isEqual(
          _.pick(merged, SCHEDULING_KEYS),
          _.pick(initialValues, SCHEDULING_KEYS),
        );
        // Compare the kernel as it would be sent, so a field that is not
        // rendered (the batch box of a non-batch profile) is no change.
        const isSessionChanged =
          merged.clusterMode !== initialValues.clusterMode ||
          !_.isEqual(
            toKernelExecutionSpecInput(merged.sessionExecutionSpec),
            toKernelExecutionSpecInput(initialValues.sessionExecutionSpec),
          );
        setIsSaving(true);
        let isSchedulingSaved = false;
        try {
          // Two profiles, two mutations: scheduling first, so a failure there
          // leaves the session profile untouched.
          if (schedulingProfile && isSchedulingChanged) {
            await new Promise<void>((resolve, reject) => {
              commitScheduling({
                variables: {
                  id: schedulingProfile.entityId,
                  input: {
                    defaultPriority: values.priority,
                    defaultIsPreemptible: values.isPreemptible,
                    defaultAgentSelectionPolicy: values.agentSelectionPolicy,
                    handlerOptions: JSON.parse(values.handlerOptions),
                  },
                },
                onCompleted: (_res, errors) => {
                  if (!rejectOnErrors(errors, reject)) resolve();
                },
                onError: reject,
              });
            });
          }
          isSchedulingSaved = !!schedulingProfile && isSchedulingChanged;
          if (sessionProfile && isSessionChanged) {
            await new Promise<void>((resolve, reject) => {
              commitSession({
                variables: {
                  id: sessionProfile.entityId,
                  input: {
                    clusterMode: values.clusterMode,
                    kernel: toKernelExecutionSpecInput(
                      values.sessionExecutionSpec,
                    ),
                  },
                },
                onCompleted: (_res, errors) => {
                  if (!rejectOnErrors(errors, reject)) resolve();
                },
                onError: reject,
              });
            });
          }
          message.success(t('resourceGroup.DefaultOptionsSaved'));
          onRequestClose(true);
        } catch (error) {
          message.error(getErrorMessage(error));
          if (isSchedulingSaved) {
            message.warning(t('resourceGroup.SchedulingProfileAlreadySaved'));
          }
        } finally {
          setIsSaving(false);
        }
      })
      .catch(() => {});

  return (
    <BAIModal
      title={t('resourceGroup.EditDefaultSessionOptions')}
      okText={t('button.Save')}
      onOk={handleOk}
      onCancel={() => onRequestClose(false)}
      okButtonProps={{ loading: isSaving }}
      width={720}
      {...modalProps}
    >
      <BAIFlex direction="column" align="stretch" gap="md">
        <BAIAlert
          type="info"
          showIcon
          title={t('resourceGroup.DefaultOptionsReplaceNotice')}
        />
        {sharingCount > 1 && initialOpenSection === 'schedulerOptions' ? (
          <BAIAlert
            type="warning"
            showIcon
            title={t('resourceGroup.ProfileSharedWarning', {
              count: sharingCount,
            })}
          />
        ) : null}
        {sessionProfile && initialOpenSection === 'sessionExecutionSpec' ? (
          <Suspense fallback={null}>
            <SessionProfileSharedAlert
              sessionProfileId={sessionProfile.entityId}
            />
          </Suspense>
        ) : null}
        <Form ref={formRef} initialValues={initialValues} layout="vertical">
          <BAIFlex direction="column" align="stretch" gap="sm">
            {sessionProfile ? (
              <SessionExecutionSpecFormFields
                name="sessionExecutionSpec"
                clusterModeName="clusterMode"
                resourceGroupName={resourceGroup.name}
                defaultIsOpen={isInitiallyOpen('sessionExecutionSpec')}
              />
            ) : null}
            {schedulingProfile ? (
              <ResourceGroupOptionsCollapsible
                title={t('resourceGroup.SchedulerOptions')}
                defaultIsOpen={isInitiallyOpen('schedulerOptions')}
              >
                <Grid columns={2} columnGap={3}>
                  <BAIFormItem
                    label={t('session.Priority')}
                    name="priority"
                    rules={[{ required: true }]}
                  >
                    <BAINumberInput
                      width="100%"
                      aria-label={t('session.Priority')}
                      isIntegerOnly
                      hasClear={false}
                    />
                  </BAIFormItem>
                  <BAIFormItem
                    label={t('resourceGroup.Preemptible')}
                    name="isPreemptible"
                    tooltip={t('resourceGroup.PreemptibleDesc')}
                  >
                    <BAISwitch aria-label={t('resourceGroup.Preemptible')} />
                  </BAIFormItem>
                  <BAIFormItem
                    label={t('resourceGroup.AgentSelectionPolicy')}
                    name="agentSelectionPolicy"
                    tooltip={
                      <span style={{ whiteSpace: 'pre-line' }}>
                        {t('resourceGroup.AgentSelectionPolicyDesc')}
                      </span>
                    }
                    rules={[{ required: true }]}
                    style={{ marginBottom: 0 }}
                  >
                    <BAISelect
                      showSearch={false}
                      aria-label={t('resourceGroup.AgentSelectionPolicy')}
                      options={[
                        {
                          label: t('resourceGroup.AgentSelectionStrict'),
                          value: 'STRICT',
                        },
                        {
                          label: t('resourceGroup.AgentSelectionPreferred'),
                          value: 'PREFERRED',
                        },
                      ]}
                    />
                  </BAIFormItem>
                </Grid>
                <BAIFormItem
                  label={t('resourceGroup.HandlerOptions')}
                  name="handlerOptions"
                  rules={[
                    {
                      validator: (_rule, value: string) =>
                        isJsonObject(value)
                          ? Promise.resolve()
                          : Promise.reject(
                              new Error(t('general.InvalidJSONFormat')),
                            ),
                    },
                  ]}
                  style={{ marginBottom: 0 }}
                >
                  <BAITextArea
                    aria-label={t('resourceGroup.HandlerOptions')}
                    rows={6}
                  />
                </BAIFormItem>
              </ResourceGroupOptionsCollapsible>
            ) : null}
          </BAIFlex>
        </Form>
      </BAIFlex>
    </BAIModal>
  );
};

export default ResourceGroupDefaultSessionOptionsModal;
