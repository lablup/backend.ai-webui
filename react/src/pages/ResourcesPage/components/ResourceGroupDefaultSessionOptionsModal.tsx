/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ResourceGroupDefaultSessionOptionsModalFragment$key } from '../../../__generated__/ResourceGroupDefaultSessionOptionsModalFragment.graphql';
import { ResourceGroupDefaultSessionOptionsModalSessionMutation } from '../../../__generated__/ResourceGroupDefaultSessionOptionsModalSessionMutation.graphql';
import { ResourceGroupDefaultSessionOptionsModalSharingQuery } from '../../../__generated__/ResourceGroupDefaultSessionOptionsModalSharingQuery.graphql';
import { App } from '../../../app-shim';
import { Form, FormInstance } from '../../../form-engine';
import { useResourceSlotsDetails } from '../../../hooks/backendai';
import {
  SessionExecutionSpecFormFields,
  SessionExecutionSpecFormValue,
  toKernelExecutionSpecInput,
  toSessionExecutionSpecFormValue,
} from './ResourceGroupSessionExecutionSpecFields';
import {
  BAIAlert,
  BAIFlex,
  BAIModal,
  BAIModalProps,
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
  clusterMode?: 'SINGLE_NODE' | 'MULTI_NODE';
  sessionExecutionSpec?: SessionExecutionSpecFormValue;
};

interface ResourceGroupDefaultSessionOptionsModalProps extends Omit<
  BAIModalProps,
  'onOk' | 'onCancel'
> {
  resourceGroupFrgmt: ResourceGroupDefaultSessionOptionsModalFragment$key;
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

const ResourceGroupDefaultSessionOptionsModal: React.FC<
  ResourceGroupDefaultSessionOptionsModalProps
> = ({ resourceGroupFrgmt, onRequestClose, ...modalProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance<FormValues>>(null);

  const resourceGroup = useFragment(
    graphql`
      fragment ResourceGroupDefaultSessionOptionsModalFragment on ResourceGroup {
        name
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
  const sessionProfile = resourceGroup.sessionProfile;
  const { mergedResourceSlots, isLoading } = useResourceSlotsDetails(
    resourceGroup.name,
  );
  // Kept once the request settles, failed or not: the form reads and writes in
  // the same units, and a retry by its fields does not unmount it.
  const [formSlots, setFormSlots] = useState<typeof mergedResourceSlots>();
  if (!formSlots && !isLoading) setFormSlots(mergedResourceSlots);
  const isLoadingSlots = !!sessionProfile && !formSlots;

  const [commitSession, isSaving] =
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
    clusterMode:
      sessionProfile?.clusterMode === 'MULTI_NODE'
        ? 'MULTI_NODE'
        : 'SINGLE_NODE',
    sessionExecutionSpec: toSessionExecutionSpecFormValue(
      sessionProfile?.kernel,
      formSlots,
    ),
  };

  const handleOk = () =>
    formRef.current
      ?.validateFields()
      .then((values) => {
        const merged = { ...initialValues, ...values };
        // Compare the kernel as it would be sent, so a field that is not
        // rendered (the batch box of a non-batch profile) is no change.
        const isSessionChanged =
          merged.clusterMode !== initialValues.clusterMode ||
          !_.isEqual(
            toKernelExecutionSpecInput(merged.sessionExecutionSpec, formSlots),
            toKernelExecutionSpecInput(
              initialValues.sessionExecutionSpec,
              formSlots,
            ),
          );
        if (!sessionProfile || !isSessionChanged) {
          message.success(t('resourceGroup.DefaultOptionsSaved'));
          onRequestClose(true);
          return;
        }
        commitSession({
          variables: {
            id: sessionProfile.entityId,
            input: {
              clusterMode: values.clusterMode,
              kernel: toKernelExecutionSpecInput(
                values.sessionExecutionSpec,
                formSlots,
              ),
            },
          },
          onCompleted: (_res, errors) => {
            if (errors && errors.length > 0) {
              message.error(_.map(errors, 'message').join('\n'));
              return;
            }
            message.success(t('resourceGroup.DefaultOptionsSaved'));
            onRequestClose(true);
          },
          onError: (error) => {
            message.error(getErrorMessage(error));
          },
        });
      })
      .catch(() => {});

  return (
    <BAIModal
      title={t('resourceGroup.EditDefaultSessionOptions')}
      okText={t('button.Save')}
      onOk={handleOk}
      onCancel={() => onRequestClose(false)}
      loading={isLoadingSlots}
      okButtonProps={{ loading: isSaving, disabled: isLoadingSlots }}
      width={720}
      {...modalProps}
    >
      <BAIFlex direction="column" align="stretch" gap="md">
        <BAIAlert
          type="info"
          showIcon
          title={t('resourceGroup.DefaultOptionsReplaceNotice')}
        />
        {sessionProfile ? (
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
                slots={formSlots}
              />
            ) : null}
          </BAIFlex>
        </Form>
      </BAIFlex>
    </BAIModal>
  );
};

export default ResourceGroupDefaultSessionOptionsModal;
