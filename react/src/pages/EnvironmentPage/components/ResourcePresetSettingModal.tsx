/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ResourcePresetSettingModalAdminCreateMutation } from '../../../__generated__/ResourcePresetSettingModalAdminCreateMutation.graphql';
import { ResourcePresetSettingModalCreateMutation } from '../../../__generated__/ResourcePresetSettingModalCreateMutation.graphql';
import { ResourcePresetSettingModalFragment$key } from '../../../__generated__/ResourcePresetSettingModalFragment.graphql';
import {
  ResourcePresetSettingModalModifyMutation,
  UpdateResourcePresetInput,
} from '../../../__generated__/ResourcePresetSettingModalModifyMutation.graphql';
import { ResourcePresetSettingModalResourceGroupMutation } from '../../../__generated__/ResourcePresetSettingModalResourceGroupMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, type FormInstance } from '../../../form-engine';
import { reasonMessage } from '../../../helper/mutationError';
import {
  toResourceSlotFormValue,
  toResourceSlotQuantityInput,
  toSharedMemoryBytes,
  toSharedMemoryFormValue,
} from '../../../helper/resourceSlotFormValues';
import {
  useResourceSlots,
  useResourceSlotsDetails,
} from '../../../hooks/backendai';
import {
  BAIDynamicUnitInputNumber,
  BAIModal,
  BAIModalProps,
  BAIResourceGroupSelect,
  BAIResourceGroupSelectProps,
  BAISelect,
  BAINumberInput,
  BAITextInput,
  buildUpdateInput,
  convertToBinaryUnit,
  isBytesResourceSlot,
  resourceSlotUnit,
  useErrorMessageResolver,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { Fragment, Suspense, useRef } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

/**
 * Resource groups a preset may be bound to, listed at ADMIN scope — no project
 * involved. A resource preset has no project dimension: its only relation is
 * to one resource group (`resourceGroupId`), and a null `resourceGroupId`
 * means the preset is global, so the options must not be narrowed by any
 * project.
 * `BAIResourceGroupSelect` lists `adminResourceGroups` unfiltered, which is
 * exactly that list. Spreading `props` keeps the value/onChange pair
 * `BAIFormItem` injects into its direct child from being swallowed by the
 * Suspense boundary.
 */
const ResourceGroupSelect: React.FC<BAIResourceGroupSelectProps> = (props) => {
  'use memo';
  return (
    // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
    <Suspense fallback={<BAISelect {...props} loading disabled />}>
      <BAIResourceGroupSelect {...props} />
    </Suspense>
  );
};

interface ResourcePresetSettingModalProps extends BAIModalProps {
  resourcePresetFrgmt?: ResourcePresetSettingModalFragment$key | null;
  onRequestClose: (success: boolean) => void;
}

const ResourcePresetSettingModal: React.FC<ResourcePresetSettingModalProps> = ({
  resourcePresetFrgmt,
  onRequestClose,
  ...baiModalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { getErrorMessage } = useErrorMessageResolver();
  const { message } = App.useApp();
  const formRef = useRef<FormInstance>(null);

  const [resourceSlots] = useResourceSlots();
  // The slot formats decide which values are bytes, so the form waits for them.
  const { mergedResourceSlots, isLoading: isLoadingSlotFormats } =
    useResourceSlotsDetails();

  const resourcePreset = useFragment(
    graphql`
      fragment ResourcePresetSettingModalFragment on ResourcePreset {
        id
        entityId
        name
        resourceSlots {
          slotName
          quantity
        }
        sharedMemory
        resourceGroupId
      }
    `,
    resourcePresetFrgmt,
  );

  // A preset of a resource group.
  const [commitCreateResourcePreset, isInFlightCommitCreateResourcePreset] =
    useMutation<ResourcePresetSettingModalCreateMutation>(graphql`
      mutation ResourcePresetSettingModalCreateMutation(
        $input: CreateResourcePresetInput!
      ) {
        createResourcePreset(input: $input) {
          id
        }
      }
    `);

  // A global preset, which has no resource group.
  const [
    commitAdminCreateResourcePreset,
    isInFlightCommitAdminCreateResourcePreset,
  ] = useMutation<ResourcePresetSettingModalAdminCreateMutation>(graphql`
    mutation ResourcePresetSettingModalAdminCreateMutation(
      $input: AdminCreateResourcePresetInput!
    ) {
      adminCreateResourcePreset(input: $input) {
        id
      }
    }
  `);

  const [commitModifyResourcePreset, isInFlightCommitModifyResourcePreset] =
    useMutation<ResourcePresetSettingModalModifyMutation>(graphql`
      mutation ResourcePresetSettingModalModifyMutation(
        $id: UUID!
        $input: UpdateResourcePresetInput!
      ) {
        updateResourcePreset(id: $id, input: $input) {
          id
          name
          resourceSlots {
            slotName
            quantity
          }
          sharedMemory
        }
      }
    `);

  // The resource group of a preset is not part of `UpdateResourcePresetInput`;
  // `null` makes the preset global.
  const [commitUpdateResourceGroup, isInFlightCommitUpdateResourceGroup] =
    useMutation<ResourcePresetSettingModalResourceGroupMutation>(graphql`
      mutation ResourcePresetSettingModalResourceGroupMutation(
        $id: UUID!
        $input: UpdateResourcePresetResourceGroupInput!
      ) {
        updateResourcePresetResourceGroup(id: $id, input: $input) {
          id
          resourceGroupId
          resourceGroup {
            id
            name
          }
        }
      }
    `);

  const initialValues = resourcePreset
    ? {
        name: resourcePreset.name,
        resource_group_id: resourcePreset.resourceGroupId,
        resource_slots: _.fromPairs(
          _.map(resourcePreset.resourceSlots, (entry) => [
            entry.slotName,
            toResourceSlotFormValue(entry, mergedResourceSlots),
          ]),
        ),
        shared_memory: toSharedMemoryFormValue(resourcePreset.sharedMemory),
      }
    : {
        resource_slots: {
          mem: null,
        },
        shared_memory: null,
      };

  const handleOk = () => {
    return formRef.current
      ?.validateFields()
      .then((values) => {
        // An empty slot is left out; the rules reject text with no number.
        const resourceSlotsInput = _.compact(
          _.map(values?.resource_slots, (value, slotName) =>
            toResourceSlotQuantityInput(slotName, value, mergedResourceSlots),
          ),
        );
        const sharedMemory = toSharedMemoryBytes(values?.shared_memory);

        const handleCompleted =
          (successMessage: string) =>
          (
            _res: unknown,
            errors: ReadonlyArray<{ message: string }> | null,
          ) => {
            if (errors && errors.length > 0) {
              message.error(reasonMessage(errors));
            } else {
              message.success(successMessage);
              onRequestClose(true);
            }
          };
        const handleError = (err: Error) => {
          message.error(getErrorMessage(err));
        };

        if (resourcePreset?.entityId) {
          const presetId = resourcePreset.entityId;
          const normalizeSlots = (slots: Record<string, unknown> | undefined) =>
            _.pickBy(slots, (value) => !_.isNil(value) && value !== '');
          // Only the fields the form changed go to the server.
          const changed = buildUpdateInput(
            {
              name: initialValues.name,
              resource_slots: normalizeSlots(initialValues.resource_slots),
              shared_memory: initialValues.shared_memory,
            },
            {
              name: values?.name,
              resource_slots: normalizeSlots(values?.resource_slots),
              shared_memory: values?.shared_memory,
            },
          );
          const input: UpdateResourcePresetInput = {};
          if (_.has(changed, 'name')) {
            input.name = values?.name;
          }
          if (_.has(changed, 'resource_slots')) {
            // A slot the form does not show keeps the amount the preset has.
            const keptSlots = _.filter(
              resourcePreset.resourceSlots,
              (entry) => !_.has(resourceSlots, entry.slotName),
            ).map((entry) => ({
              slotName: entry.slotName,
              quantity: entry.quantity,
            }));
            input.resourceSlots = [...resourceSlotsInput, ...keptSlots];
          }
          if (_.has(changed, 'shared_memory')) {
            input.sharedMemory = sharedMemory;
          }
          const nextResourceGroupId = values?.resource_group_id ?? null;
          const isResourceGroupChanged =
            nextResourceGroupId !== (resourcePreset.resourceGroupId ?? null);

          const commitResourceGroup = () => {
            if (!isResourceGroupChanged) {
              message.success(t('resourcePreset.Updated'));
              onRequestClose(true);
              return;
            }
            commitUpdateResourceGroup({
              variables: {
                id: presetId,
                input: { resourceGroupId: nextResourceGroupId },
              },
              onCompleted: handleCompleted(t('resourcePreset.Updated')),
              onError: handleError,
            });
          };
          if (_.isEmpty(input)) {
            if (isResourceGroupChanged) {
              commitResourceGroup();
            } else {
              onRequestClose(false);
            }
            return;
          }
          commitModifyResourcePreset({
            variables: { id: presetId, input },
            onCompleted: (_res, errors) => {
              if (errors && errors.length > 0) {
                message.error(reasonMessage(errors));
              } else {
                commitResourceGroup();
              }
            },
            onError: handleError,
          });
        } else if (values?.resource_group_id) {
          commitCreateResourcePreset({
            variables: {
              input: {
                resourceGroupId: values.resource_group_id,
                name: values?.name,
                resourceSlots: resourceSlotsInput,
                sharedMemory,
              },
            },
            onCompleted: handleCompleted(t('resourcePreset.Created')),
            onError: handleError,
          });
        } else {
          commitAdminCreateResourcePreset({
            variables: {
              input: {
                name: values?.name,
                resourceSlots: resourceSlotsInput,
                sharedMemory,
              },
            },
            onCompleted: handleCompleted(t('resourcePreset.Created')),
            onError: handleError,
          });
        }
      })
      .catch(() => {});
  };

  return (
    <BAIModal
      {...baiModalProps}
      title={
        resourcePreset
          ? t('resourcePreset.ModifyResourcePreset')
          : t('resourcePreset.CreateResourcePreset')
      }
      onOk={handleOk}
      onCancel={() => onRequestClose(false)}
      confirmLoading={
        isInFlightCommitCreateResourcePreset ||
        isInFlightCommitAdminCreateResourcePreset ||
        isInFlightCommitModifyResourcePreset ||
        isInFlightCommitUpdateResourceGroup
      }
      okText={resourcePreset ? t('button.Save') : t('button.Create')}
      loading={isLoadingSlotFormats}
    >
      <Form
        ref={formRef}
        layout="vertical"
        preserve={false}
        initialValues={initialValues}
      >
        <BAIFormItem
          label={t('resourcePreset.PresetName')}
          name="name"
          rules={[
            { required: true, message: t('resourcePreset.NoPresetName') },
            {
              pattern: /^[a-zA-Z0-9._-]*$/,
              message: t('data.AllowsLettersNumbersAnd-_Dot'),
            },
          ]}
        >
          <BAITextInput aria-label={t('resourcePreset.PresetName')} />
        </BAIFormItem>
        <ErrorBoundary
          fallbackRender={() => (
            <BAIFormItem
              label={t('general.ResourceGroup')}
              name="resource_group_id"
            >
              <BAISelect disabled />
            </BAIFormItem>
          )}
        >
          {/* Optional by design: a preset with no resource group is a
              "global" preset, so the field stays clearable. Changing it on
              an existing preset is a separate mutation. */}
          <BAIFormItem
            label={t('general.ResourceGroup')}
            name="resource_group_id"
          >
            <ResourceGroupSelect allowClear popupMatchSelectWidth={false} />
          </BAIFormItem>
        </ErrorBoundary>
        <BAIFormItem
          label={t('resourcePreset.ResourcePreset')}
          required
          layout="vertical"
        >
          {_.map(
            _.chunk(_.keys(resourceSlots), 2),
            (resourceSlotKeys, index) => (
              <Fragment key={index}>
                {_.map(resourceSlotKeys, (resourceSlotKey) => (
                  <BAIFormItem
                    label={
                      _.get(mergedResourceSlots, resourceSlotKey)
                        ?.description || resourceSlotKey
                    }
                    name={['resource_slots', resourceSlotKey]}
                    rules={[
                      // No `{}` placeholder: the form engine types an empty
                      // rule as `string`, which rejects NumberInput's number.
                      ...(_.includes(['cpu', 'mem'], resourceSlotKey)
                        ? [
                            {
                              required: true,
                              message: t('data.explorer.ValueRequired'),
                            },
                          ]
                        : []),
                      {
                        validator(__, value) {
                          if (_.isNil(value) || value === '') {
                            return Promise.resolve();
                          }
                          const input = toResourceSlotQuantityInput(
                            resourceSlotKey,
                            value,
                            mergedResourceSlots,
                          );
                          // Without a number the slot would not be saved.
                          if (!input) {
                            return Promise.reject(
                              new Error(t('error.AllowsPositiveNumberOnly')),
                            );
                          }
                          if (
                            isBytesResourceSlot(
                              resourceSlotKey,
                              mergedResourceSlots,
                            ) &&
                            Number(input.quantity) >
                              convertToBinaryUnit('300p', '')!.number
                          ) {
                            return Promise.reject(
                              new Error(
                                'Memory size should be less than 300 PiB',
                              ),
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    {resourceSlotKey === 'mem' ? (
                      <BAIDynamicUnitInputNumber
                        style={{ width: '100%' }}
                        defaultUnit="g"
                      />
                    ) : (
                      // PILOT-DECISION: antd InputNumber `stringMode`
                      // (big-number safety) has no NumberInput equivalent
                      // (MAPPING.md §3.17) and is dropped — slot counts stay
                      // well inside float precision. `suffix` -> `units`.
                      <BAINumberInput
                        width="100%"
                        aria-label={
                          _.get(mergedResourceSlots, resourceSlotKey)
                            ?.description || resourceSlotKey
                        }
                        min={resourceSlotKey === 'cpu' ? 1 : 0}
                        step={_.includes(resourceSlotKey, '.shares') ? 0.1 : 1}
                        units={
                          resourceSlotUnit(
                            resourceSlotKey,
                            mergedResourceSlots,
                          ) || undefined
                        }
                      />
                    )}
                  </BAIFormItem>
                ))}
              </Fragment>
            ),
          )}
          <BAIFormItem
            label={t('resourcePreset.SharedMemory')}
            name="shared_memory"
            dependencies={[['resource_slots', 'mem']]}
            rules={[
              ({ getFieldValue }) => ({
                validator(__, value) {
                  const mem = getFieldValue('resource_slots')?.mem;
                  if (
                    value &&
                    mem &&
                    (convertToBinaryUnit(mem, '')?.number ?? 0) <
                      (convertToBinaryUnit(value, '')?.number ?? 0)
                  ) {
                    return Promise.reject(
                      t('resourcePreset.MemoryShouldBeLargerThanSHMEM'),
                    );
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <BAIDynamicUnitInputNumber
              max="7.999p"
              style={{ width: '100%' }}
              defaultUnit="g"
            />
          </BAIFormItem>
        </BAIFormItem>
      </Form>
    </BAIModal>
  );
};

export default ResourcePresetSettingModal;
