/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ResourceGroupSettingModalCreateMutation } from '../../../__generated__/ResourceGroupSettingModalCreateMutation.graphql';
import {
  ResourceGroupSettingModalFragment$key,
  SessionType,
} from '../../../__generated__/ResourceGroupSettingModalFragment.graphql';
import { ResourceGroupSettingModalLinkDomainMutation } from '../../../__generated__/ResourceGroupSettingModalLinkDomainMutation.graphql';
import { ResourceGroupSettingModalSchedulingProfilesQuery } from '../../../__generated__/ResourceGroupSettingModalSchedulingProfilesQuery.graphql';
import { ResourceGroupSettingModalUpdateMutation } from '../../../__generated__/ResourceGroupSettingModalUpdateMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, FormInstance } from '../../../form-engine';
import { getSessionTypeLabel } from '../../../helper/sessionTypeLabel';
import { useCurrentDomain } from '../../../hooks';
import { Grid } from '@lablup/ui-common/Grid';
import {
  BAIModal,
  BAIModalProps,
  BAIMultiSelector,
  BAISelect,
  BAISkeleton,
  BAISwitch,
  BAITextArea,
  BAITextInput,
  omitNullAndUndefinedFields,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Suspense, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  graphql,
  useFragment,
  useLazyLoadQuery,
  useMutation,
} from 'react-relay';

type FormInputType = {
  name: string;
  description: string | null;
  allowedSessionTypes: SessionType[];
  active: boolean;
  public: boolean;
  schedulingProfileId: string | undefined;
};

interface ResourceGroupSettingModalProps extends BAIModalProps {
  resourceGroupFrgmt?: ResourceGroupSettingModalFragment$key | null | undefined;
  onRequestClose?: (success: boolean) => void;
}

const SESSION_TYPES: ReadonlyArray<SessionType> = [
  'BATCH',
  'INTERACTIVE',
  'INFERENCE',
  'SYSTEM',
];

// Mounted inside the modal body, so the profiles are read only once it opens.
const SchedulingProfileSelect: React.FC<{
  value?: string;
  onChange?: (value: string) => void;
}> = ({ value, onChange }) => {
  'use memo';
  const { t } = useTranslation();
  const { adminSchedulingProfiles } =
    useLazyLoadQuery<ResourceGroupSettingModalSchedulingProfilesQuery>(
      graphql`
        query ResourceGroupSettingModalSchedulingProfilesQuery {
          adminSchedulingProfiles(limit: 100) {
            items {
              entityId
              name
              scheduler
            }
          }
        }
      `,
      {},
      { fetchPolicy: 'store-and-network' },
    );
  return (
    <BAISelect
      aria-label={t('resourceGroup.SchedulingProfile')}
      value={value}
      onChange={(next) => onChange?.(next as string)}
      options={_.map(adminSchedulingProfiles.items, (profile) => ({
        label: `${profile.name} (${_.toUpper(profile.scheduler)})`,
        value: profile.entityId,
      }))}
    />
  );
};

const ResourceGroupSettingModal: React.FC<ResourceGroupSettingModalProps> = ({
  resourceGroupFrgmt,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { id: currentDomainId } = useCurrentDomain();
  const formRef = useRef<FormInstance>(null);

  const resourceGroup = useFragment(
    graphql`
      fragment ResourceGroupSettingModalFragment on ResourceGroup {
        entityId
        name
        description
        isActive
        isPublic
        allowedSessionTypes
        schedulingProfileId
      }
    `,
    resourceGroupFrgmt,
  );

  const [commitUpdateResourceGroup, isInFlightCommitUpdateResourceGroup] =
    useMutation<ResourceGroupSettingModalUpdateMutation>(graphql`
      mutation ResourceGroupSettingModalUpdateMutation(
        $id: UUID!
        $input: UpdateResourceGroupInput!
      ) {
        updateResourceGroup(id: $id, input: $input) {
          id
          description
          isActive
          isPublic
          allowedSessionTypes
          schedulingProfileId
          schedulingProfile {
            entityId
            name
            scheduler
            pendingTimeoutSeconds
          }
        }
      }
    `);
  const [commitCreateResourceGroup, isInFlightCommitCreateResourceGroup] =
    useMutation<ResourceGroupSettingModalCreateMutation>(graphql`
      mutation ResourceGroupSettingModalCreateMutation(
        $input: CreateResourceGroupInput!
      ) {
        adminCreateResourceGroup(input: $input) {
          id
          entityId
          name
          schedulingProfileId
        }
      }
    `);
  const [commitLinkDomain, isInFlightCommitLinkDomain] =
    useMutation<ResourceGroupSettingModalLinkDomainMutation>(graphql`
      mutation ResourceGroupSettingModalLinkDomainMutation(
        $input: DomainResourceGroupPairInput!
      ) {
        linkDomainResourceGroup(input: $input) {
          domainId
          resourceGroupId
        }
      }
    `);

  const INITIAL_FORM_VALUES = omitNullAndUndefinedFields({
    name: resourceGroup?.name,
    description: resourceGroup?.description,
    allowedSessionTypes: resourceGroup?.allowedSessionTypes ?? [
      'BATCH',
      'INTERACTIVE',
    ],
    active: resourceGroup?.isActive ?? true,
    public: resourceGroup?.isPublic ?? true,
    schedulingProfileId: resourceGroup?.schedulingProfileId,
  });

  return (
    <BAIModal
      title={
        resourceGroup
          ? t('resourceGroup.ModifyResourceGroup')
          : t('resourceGroup.CreateResourceGroup')
      }
      onCancel={() => {
        onRequestClose?.(false);
      }}
      okText={resourceGroup ? t('button.Save') : t('button.Create')}
      okButtonProps={{
        loading:
          isInFlightCommitCreateResourceGroup ||
          isInFlightCommitLinkDomain ||
          isInFlightCommitUpdateResourceGroup,
      }}
      onOk={() => {
        formRef.current
          ?.validateFields()
          .then((values: FormInputType) => {
            if (resourceGroup) {
              commitUpdateResourceGroup({
                variables: {
                  id: resourceGroup.entityId,
                  input: {
                    description: values.description ?? null,
                    isActive: values.active,
                    isPublic: values.public,
                    allowedSessionTypes: values.allowedSessionTypes,
                    schedulingProfileId: values.schedulingProfileId,
                  },
                },
                onCompleted: (_res, errors) => {
                  if (errors && errors.length > 0) {
                    _.forEach(errors, (error) => message.error(error.message));
                    return;
                  }
                  message.success(t('resourceGroup.ResourceGroupModified'));
                  onRequestClose?.(true);
                },
                onError: (err) => {
                  message.error(getErrorMessage(err));
                },
              });
              return;
            }

            commitCreateResourceGroup({
              variables: {
                input: {
                  name: values.name,
                  description: values.description ?? null,
                  isActive: values.active,
                  isPublic: values.public,
                  allowedSessionTypes: values.allowedSessionTypes,
                  schedulingProfileId: values.schedulingProfileId,
                },
              },
              onCompleted: (res, errors) => {
                if (errors && errors.length > 0) {
                  _.forEach(errors, (error) => message.error(error.message));
                  return;
                }
                commitLinkDomain({
                  variables: {
                    input: {
                      domainId: currentDomainId,
                      resourceGroupId: res.adminCreateResourceGroup.entityId,
                    },
                  },
                  onCompleted: (_res, linkErrors) => {
                    if (linkErrors && linkErrors.length > 0) {
                      _.forEach(linkErrors, (error) =>
                        message.error(error.message),
                      );
                      return;
                    }
                    message.success(t('resourceGroup.ResourceGroupCreated'));
                    onRequestClose?.(true);
                  },
                  onError: (err) => {
                    message.error(getErrorMessage(err));
                  },
                });
              },
              onError: (err) => {
                message.error(getErrorMessage(err));
              },
            });
          })
          .catch(() => {});
      }}
      {...modalProps}
    >
      <Suspense fallback={<BAISkeleton rows={6} />}>
        <Form
          ref={formRef}
          initialValues={INITIAL_FORM_VALUES}
          layout="vertical"
        >
          <BAIFormItem
            label={t('resourceGroup.Name')}
            name="name"
            rules={[
              {
                required: true,
                message: t('general.ValueRequired', {
                  name: t('resourceGroup.Name'),
                }),
              },
            ]}
          >
            <BAITextInput
              aria-label={t('resourceGroup.Name')}
              disabled={!!resourceGroup}
            />
          </BAIFormItem>
          <BAIFormItem
            label={t('resourceGroup.Description')}
            name="description"
          >
            <BAITextArea aria-label={t('resourceGroup.Description')} />
          </BAIFormItem>
          <BAIFormItem
            label={t('resourceGroup.AllowedSessionTypes')}
            name="allowedSessionTypes"
            rules={[
              {
                required: true,
                message: t('general.ValueRequired', {
                  name: t('resourceGroup.AllowedSessionTypes'),
                }),
              },
            ]}
          >
            <BAIMultiSelector
              aria-label={t('resourceGroup.AllowedSessionTypes')}
              options={_.map(SESSION_TYPES, (value) => ({
                label: getSessionTypeLabel(t, value),
                value,
              }))}
            />
          </BAIFormItem>
          <Grid columns={2}>
            <BAIFormItem
              layout="horizontal"
              label={t('resourceGroup.Active')}
              name="active"
            >
              <BAISwitch aria-label={t('resourceGroup.Active')} />
            </BAIFormItem>
            <BAIFormItem
              layout="horizontal"
              label={t('resourceGroup.Public')}
              name="public"
              tooltip={t('resourceGroup.PublicDesc')}
            >
              <BAISwitch aria-label={t('resourceGroup.Public')} />
            </BAIFormItem>
          </Grid>
          <BAIFormItem
            label={t('resourceGroup.SchedulingProfile')}
            name="schedulingProfileId"
            tooltip={t('resourceGroup.SchedulingProfileDesc')}
          >
            <SchedulingProfileSelect />
          </BAIFormItem>
        </Form>
      </Suspense>
    </BAIModal>
  );
};

export default ResourceGroupSettingModal;
