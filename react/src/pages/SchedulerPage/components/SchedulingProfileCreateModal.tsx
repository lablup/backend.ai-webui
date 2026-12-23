/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import {
  SchedulingProfileCreateModalFragment$data,
  SchedulingProfileCreateModalFragment$key,
} from '../../../__generated__/SchedulingProfileCreateModalFragment.graphql';
import {
  CreateSchedulingProfileInput,
  SchedulingProfileCreateModalMutation,
} from '../../../__generated__/SchedulingProfileCreateModalMutation.graphql';
import { SchedulingProfileCreateModalWeightsMutation } from '../../../__generated__/SchedulingProfileCreateModalWeightsMutation.graphql';
import { App } from '../../../app-shim';
import { Form, FormInstance } from '../../../form-engine';
import { useWebUINavigate } from '../../../hooks';
import {
  BAIModal,
  BAIModalProps,
  BAITextInput,
  useBAILogger,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import type { GraphQLFormattedError } from 'graphql';
import * as _ from 'lodash-es';
import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

// `Required` makes a field the create input gains a type error here.
type CopiedValues = Required<
  Omit<
    CreateSchedulingProfileInput,
    'name' | 'preemption' | 'fairShare' | 'deployment'
  >
> & {
  preemption: Required<NonNullable<CreateSchedulingProfileInput['preemption']>>;
  fairShare: Required<NonNullable<CreateSchedulingProfileInput['fairShare']>>;
  deployment: Required<NonNullable<CreateSchedulingProfileInput['deployment']>>;
};

/** The weights of the slots are not part of the create input. */
const toCopiedValues = (
  source: SchedulingProfileCreateModalFragment$data,
): CopiedValues => {
  const {
    name: _name,
    ' $fragmentType': _fragmentType,
    fairShare,
    deployment,
    ...values
  } = source;
  const { resourceWeights: _weights, ...fairShareValues } = fairShare;
  return {
    ...values,
    fairShare: fairShareValues,
    deployment,
  };
};

interface SchedulingProfileCreateModalProps extends BAIModalProps {
  /** The profile to copy. Without it the server defaults are used. */
  sourceProfileFrgmt?: SchedulingProfileCreateModalFragment$key | null;
  onRequestClose: () => void;
}

const SchedulingProfileCreateModal: React.FC<
  SchedulingProfileCreateModalProps
> = ({ sourceProfileFrgmt, onRequestClose, ...modalProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { logger } = useBAILogger();
  const { getErrorMessage, getFormFieldErrors } = useErrorMessageResolver();
  const webuiNavigate = useWebUINavigate();
  const formRef = useRef<FormInstance<{ name: string }>>(null);

  const source = useFragment(
    graphql`
      fragment SchedulingProfileCreateModalFragment on SchedulingProfile {
        name
        scheduler
        schedulerSettings
        agentSelector
        agentSelectorSettings
        pendingTimeoutSeconds
        allowFractionalResourceFragmentation
        defaultTier
        defaultPriority
        defaultIsPreemptible
        defaultAgentSelectionPolicy
        cudaShareUnitMemory
        handlerOptions
        preemption {
          enabled
          order
          mode
          minRuntimeSeconds
          victimScope
        }
        fairShare {
          halfLifeDays
          lookbackDays
          defaultWeight
          resourceWeights {
            slotName
            weight
          }
        }
        deployment {
          defaultAgentSelectionPolicy
          defaultDeployingTimeoutSeconds
          routeCleanupTargetStatuses
        }
      }
    `,
    sourceProfileFrgmt ?? null,
  );

  const [commitCreate, isInFlightCreate] =
    useMutation<SchedulingProfileCreateModalMutation>(graphql`
      mutation SchedulingProfileCreateModalMutation(
        $input: CreateSchedulingProfileInput!
      ) {
        adminCreateSchedulingProfile(input: $input) {
          id
          entityId
          name
        }
      }
    `);

  const [commitReplaceWeights, isInFlightReplaceWeights] =
    useMutation<SchedulingProfileCreateModalWeightsMutation>(graphql`
      mutation SchedulingProfileCreateModalWeightsMutation(
        $id: UUID!
        $input: ReplaceSchedulingProfileFairShareWeightsInput!
      ) {
        replaceSchedulingProfileFairShareWeights(id: $id, input: $input) {
          id
          fairShare {
            resourceWeights {
              slotName
              weight
            }
          }
        }
      }
    `);

  const openProfile = (profileId: string) => {
    onRequestClose();
    webuiNavigate(`/admin/scheduler/profiles/${profileId}`);
  };

  const handleOk = (name: string) => {
    commitCreate({
      variables: {
        input: { ...(source ? toCopiedValues(source) : {}), name },
      },
      onCompleted: (response, errors) => {
        if (errors && errors.length > 0) {
          logger.error(errors);
          message.error(_.map(errors, 'message').join('\n'));
          return;
        }
        const profileId = response.adminCreateSchedulingProfile.entityId;
        const weights = source?.fairShare.resourceWeights ?? [];
        if (weights.length === 0) {
          message.success(t('schedulingProfile.ProfileCreated'));
          openProfile(profileId);
          return;
        }
        commitReplaceWeights({
          variables: {
            id: profileId,
            input: {
              weights: _.map(weights, ({ slotName, weight }) => ({
                slotName,
                weight,
              })),
            },
          },
          // The profile exists from here on, so a failure still opens it.
          onCompleted: (_response, weightsErrors) => {
            if (weightsErrors && weightsErrors.length > 0) {
              logger.error(weightsErrors);
              message.error(
                t('schedulingProfile.CreatedButWeightsFailed', {
                  name,
                  message: weightsErrors[0].message,
                }),
              );
              openProfile(profileId);
              return;
            }
            message.success(t('schedulingProfile.ProfileCreated'));
            openProfile(profileId);
          },
          onError: (error) => {
            logger.error(error);
            message.error(
              t('schedulingProfile.CreatedButWeightsFailed', {
                name,
                message: getErrorMessage(error),
              }),
            );
            openProfile(profileId);
          },
        });
      },
      // A refused create has no data, so its errors arrive here.
      onError: (error) => {
        logger.error(error);
        const graphQLErrors = (
          error as { source?: { errors?: GraphQLFormattedError[] } }
        ).source?.errors;
        const isNameTaken = _.some(
          graphQLErrors,
          (item) =>
            item.extensions?.code === 'scheduling-profile_create_conflict',
        );
        const fieldErrors = isNameTaken
          ? [{ name: 'name', errors: [t('schedulingProfile.NameInUse')] }]
          : getFormFieldErrors(error, {
              mapPath: (path) => (path[0] === 'name' ? ['name'] : null),
            });
        if (fieldErrors.length > 0) {
          formRef.current?.setFields(
            fieldErrors as Array<{ name: 'name'; errors: string[] }>,
          );
          return;
        }
        message.error(getErrorMessage(error));
      },
    });
  };

  return (
    <BAIModal
      title={
        source
          ? t('schedulingProfile.CloneProfileTitle', { name: source.name })
          : t('schedulingProfile.CreateProfile')
      }
      okText={source ? t('button.Clone') : t('button.Create')}
      confirmLoading={isInFlightCreate || isInFlightReplaceWeights}
      onOk={() => {
        formRef.current
          ?.validateFields()
          .then(({ name }) => handleOk(name))
          .catch(() => {});
      }}
      onCancel={onRequestClose}
      {...modalProps}
    >
      <Form ref={formRef} layout="vertical">
        <Form.Item
          name="name"
          label={t('schedulingProfile.Name')}
          rules={[{ required: true }, { max: 256 }]}
        >
          <BAITextInput />
        </Form.Item>
      </Form>
    </BAIModal>
  );
};

export default SchedulingProfileCreateModal;
