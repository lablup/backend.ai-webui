/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { ManageImageResourceLimitModalMutation } from '../__generated__/ManageImageResourceLimitModalMutation.graphql';
import { ManageImageResourceLimitModal_image$key } from '../__generated__/ManageImageResourceLimitModal_image.graphql';
import { App } from '../app-shim';
import { Form, type FormInstance } from '../form-engine';
import {
  applyLabelOverrides,
  mergeImageResourceLimits,
} from '../helper/imageResourceLimits';
import {
  toResourceSlotFormValue,
  toResourceSlotQuantityInput,
} from '../helper/resourceSlotFormValues';
import { useResourceSlotsDetails } from '../hooks/backendai';
import BAIFormItem from './BAIFormItem';
import { Banner } from '@lablup/ui-common/Banner';
import { EmptyState } from '@lablup/ui-common/EmptyState';
import { Grid } from '@lablup/ui-common/Grid';
import {
  BAIFlex,
  BAIModal,
  BAIModalProps,
  BAIDynamicUnitInputNumber,
  BAINumberInput,
  useErrorMessageResolver,
  compareNumberWithUnits,
  resourceSlotUnit,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useRef, Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

const DEFAULT_MIN_MEMORY = '1g'; // Default minimum memory value for resource limits
const DEFAULT_MIN_CPU = 1; // Default minimum CPU value for resource limits
const DEFAULT_MIN_OTHER = 0; // Default minimum value for other resource limits (e.g., Accelerators like GPUs)
interface ManageImageResourceLimitModalProps extends BAIModalProps {
  imageFrgmt: ManageImageResourceLimitModal_image$key | null;
  open: boolean;
  onRequestClose: (success: boolean) => void;
}

const ManageImageResourceLimitModal: React.FC<
  ManageImageResourceLimitModalProps
> = ({ imageFrgmt, open, onRequestClose, ...BAIModalProps }) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const formRef = useRef<FormInstance>(null);
  const { mergedResourceSlots, isLoading: isLoadingResourceSlots } =
    useResourceSlotsDetails();

  const image = useFragment(
    graphql`
      fragment ManageImageResourceLimitModal_image on Image {
        entityId
        labels {
          key
          value
        }
        labelOverrides {
          key
          value
        }
        resourceLimits {
          slotName
          min
          max
        }
      }
    `,
    imageFrgmt,
  );
  // The slots of the image: the label minimums with the administrator's
  // limits on top.
  const limits = image
    ? mergeImageResourceLimits(
        applyLabelOverrides(image.labels, image.labelOverrides),
        image.resourceLimits,
      )
    : [];
  const hasNoLimits = !!image && _.isEmpty(limits);

  const [commitModifyImageInput, isInFlightModifyImageInput] =
    useMutation<ManageImageResourceLimitModalMutation>(graphql`
      mutation ManageImageResourceLimitModalMutation(
        $id: UUID!
        $input: UpdateImageInput!
      ) {
        updateImage(id: $id, input: $input) {
          id
          resourceLimits {
            slotName
            min
            max
          }
        }
      }
    `);

  const handleOnClick = async () => {
    const isValid = await formRef.current?.validateFields().catch(() => false);
    if (!isValid) {
      return;
    }
    if (!image) {
      message.error(t('dialog.ErrorOccurred'));
      return;
    }
    const fieldsValue = await formRef.current?.getFieldsValue();
    // The list replaces the old one, so every slot keeps its maximum; a slot
    // with an empty minimum is left out.
    const resourceLimits = _.compact(
      Object.entries(fieldsValue).map(([slotName, value]) => {
        const input = toResourceSlotQuantityInput(
          slotName,
          value,
          mergedResourceSlots,
        );
        return (
          input && {
            slotName,
            min: input.quantity,
            max: limits.find((item) => item.slotName === slotName)?.max ?? null,
          }
        );
      }),
    );

    // Image resource limits are pure DB metadata read by the scheduler at
    // session-enqueue time, so a modification applies to newly created
    // sessions immediately without any image reinstall.
    commitModifyImageInput({
      variables: {
        id: image.entityId,
        input: { resourceLimits },
      },
      onCompleted: (_res, errors) => {
        if (errors?.length) {
          _.forEach(errors, (error) => message.error(error.message));
        } else {
          message.success(t('environment.DescImageResourceModified'));
          onRequestClose(true);
        }
      },
      onError: (error) => {
        message.error(getErrorMessage(error, t('dialog.ErrorOccurred')));
      },
    });
  };

  return (
    <BAIModal
      open={open}
      maskClosable={false}
      onOk={handleOnClick}
      onCancel={() => onRequestClose(false)}
      confirmLoading={isInFlightModifyImageInput}
      // The form takes its initial values once, in the units of the slots.
      loading={isLoadingResourceSlots}
      centered
      // 520px default overflows the 2-column NumberInput grid (min-content
      // ~513px) and forces a horizontal scrollbar (FR-3887).
      width={640}
      title={t('environment.ModifyMinimumImageResourceLimit')}
      okText={t('button.Save')}
      // With nothing to edit there is nothing to save.
      cancelText={hasNoLimits ? t('button.Close') : undefined}
      footer={
        hasNoLimits
          ? (_origin, { CancelBtn }) => (
              <BAIFlex justify="end">
                <CancelBtn />
              </BAIFlex>
            )
          : undefined
      }
      {...BAIModalProps}
    >
      {hasNoLimits ? (
        <EmptyState
          title={t('environment.NoImageResourceLimitToModify')}
          isCompact
        />
      ) : (
        <BAIFlex direction="column" align="stretch" gap="md">
          <Banner
            role="status"
            status="info"
            title={t('environment.ResourceLimitAppliesToNewSessionsOnly')}
          />
          <Form
            ref={formRef}
            layout="vertical"
            initialValues={_.fromPairs(
              _.map(limits, (item) => [
                item.slotName,
                toResourceSlotFormValue(
                  { slotName: item.slotName, quantity: item.min },
                  mergedResourceSlots,
                ),
              ]),
            )}
          >
            {/* ADR 0020 R2: a fixed two-column split. */}
            <Grid columns={2} columnGap={6} rowGap={4} align="start">
              {_.map(_.chunk(limits, 2), (resourceLimitChunk, index) => (
                <Fragment key={index}>
                  {_.map(resourceLimitChunk, (resourceLimit) => {
                    const key = resourceLimit.slotName;

                    if (!key) {
                      return null;
                    }

                    return (
                      <BAIFormItem
                        key={key}
                        label={
                          _.get(mergedResourceSlots, key)?.description ||
                          _.upperCase(key)
                        }
                        name={key}
                        rules={[
                          // Minimum resource values are assumed as 1 CPU core and 1 GiB memory.
                          // Accelerators (e.g., GPUs) have no minimum requirement and can be set arbitrarily.
                          // To preserve the key, the UI marks this field as required to prevent users from submitting an empty value.
                          {
                            required: true,
                          },
                          {
                            validator: (_, value) => {
                              if (
                                key === 'mem' &&
                                value &&
                                compareNumberWithUnits(
                                  value,
                                  DEFAULT_MIN_MEMORY,
                                ) < 0
                              ) {
                                return Promise.reject(
                                  new Error(
                                    t('environment.ErrorMinimumValue', {
                                      value: DEFAULT_MIN_MEMORY,
                                      key: mergedResourceSlots?.[key]
                                        ?.description,
                                    }),
                                  ),
                                );
                              }
                              return Promise.resolve();
                            },
                          },
                        ]}
                      >
                        {key === 'mem' ? (
                          <BAIDynamicUnitInputNumber
                            defaultUnit="g"
                            min={DEFAULT_MIN_MEMORY}
                            style={{ width: '100%' }}
                          />
                        ) : (
                          // antd InputNumber `suffix` -> Astryx NumberInput
                          // `units` (MAPPING.md §3.17), via the Form adapter.
                          <BAINumberInput
                            width="100%"
                            aria-label={
                              _.get(mergedResourceSlots, key)?.description ||
                              _.upperCase(key)
                            }
                            min={
                              key === 'cpu'
                                ? DEFAULT_MIN_CPU
                                : DEFAULT_MIN_OTHER
                            }
                            step={_.includes(key, '.shares') ? 0.1 : 1}
                            units={resourceSlotUnit(key, mergedResourceSlots)}
                          />
                        )}
                      </BAIFormItem>
                    );
                  })}
                </Fragment>
              ))}
            </Grid>
          </Form>
        </BAIFlex>
      )}
    </BAIModal>
  );
};

export default ManageImageResourceLimitModal;
