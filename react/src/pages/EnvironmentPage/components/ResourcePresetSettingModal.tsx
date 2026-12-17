/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ResourcePresetSettingModalAdminCreateMutation } from '../../../__generated__/ResourcePresetSettingModalAdminCreateMutation.graphql';
import { ResourcePresetSettingModalCreateMutation } from '../../../__generated__/ResourcePresetSettingModalCreateMutation.graphql';
import { ResourcePresetSettingModalFragment$key } from '../../../__generated__/ResourcePresetSettingModalFragment.graphql';
import { ResourcePresetSettingModalModifyMutation } from '../../../__generated__/ResourcePresetSettingModalModifyMutation.graphql';
import { App } from '../../../app-shim';
import BAIFormItem from '../../../components/BAIFormItem';
import { Form, type FormInstance } from '../../../form-engine';
import { convertToBinaryUnit } from '../../../helper';
import { reasonMessage } from '../../../helper/mutationError';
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
  const { message } = App.useApp();
  const formRef = useRef<FormInstance>(null);

  const [resourceSlots] = useResourceSlots();
  const { mergedResourceSlots } = useResourceSlotsDetails();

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

  const handleOk = () => {
    return formRef.current
      ?.validateFields()
      .then((values) => {
        const slots = _.pickBy(
          _.mapValues(values?.resource_slots, (value, key) => {
            if (value && _.includes(key, 'mem')) {
              return convertToBinaryUnit(value, '', 0)?.numberFixed;
            }
            return value;
          }),
          _.negate(_.isNil),
        );
        const resourceSlotsInput = _.map(slots, (quantity, slotName) => ({
          slotName,
          quantity: _.toString(quantity),
        }));
        const sharedMemory = values?.shared_memory
          ? _.toNumber(
              convertToBinaryUnit(values?.shared_memory, '', 0)?.numberFixed,
            )
          : null;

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
          message.error(err?.message);
        };

        if (resourcePreset?.entityId) {
          // The name and the resource group of a preset do not change.
          commitModifyResourcePreset({
            variables: {
              id: resourcePreset.entityId,
              input: { resourceSlots: resourceSlotsInput, sharedMemory },
            },
            onCompleted: handleCompleted(t('resourcePreset.Updated')),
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
        isInFlightCommitModifyResourcePreset
      }
      okText={resourcePreset ? t('button.Save') : t('button.Create')}
    >
      <Form
        ref={formRef}
        layout="vertical"
        preserve={false}
        initialValues={
          resourcePreset
            ? {
                name: resourcePreset.name,
                resource_group_id: resourcePreset.resourceGroupId,
                resource_slots: _.fromPairs(
                  _.map(resourcePreset.resourceSlots, (entry) => [
                    entry.slotName,
                    _.includes(entry.slotName, 'mem')
                      ? convertToBinaryUnit(
                          entry.quantity,
                          entry.quantity === '0' ? 'g' : 'auto',
                        )?.value
                      : _.toString(_.toNumber(entry.quantity)),
                  ]),
                ),
                shared_memory: resourcePreset.sharedMemory
                  ? convertToBinaryUnit(
                      _.toString(resourcePreset.sharedMemory),
                      'auto',
                    )?.value
                  : null,
              }
            : {
                resource_slots: {
                  mem: null,
                },
                shared_memory: null,
              }
        }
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
          <BAITextInput
            aria-label={t('resourcePreset.PresetName')}
            disabled={!!resourcePreset}
          />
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
              "global" preset, so the field stays clearable. The resource
              group of an existing preset does not change. */}
          <BAIFormItem
            label={t('general.ResourceGroup')}
            name="resource_group_id"
          >
            <ResourceGroupSelect
              allowClear
              disabled={!!resourcePreset}
              popupMatchSelectWidth={false}
            />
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
                          if (
                            value &&
                            _.includes(resourceSlotKey, 'mem') &&
                            // @ts-ignore
                            convertToBinaryUnit(value, 'p').number >
                              // @ts-ignore
                              convertToBinaryUnit('300p', 'p').number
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
                    {_.includes(resourceSlotKey, 'mem') ? (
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
                          _.get(mergedResourceSlots, resourceSlotKey)
                            ?.display_unit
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
                  if (
                    value &&
                    getFieldValue('resource_slots')?.mem &&
                    (convertToBinaryUnit(
                      getFieldValue('resource_slots')?.mem,
                      '',
                    )?.number ?? 0) <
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
